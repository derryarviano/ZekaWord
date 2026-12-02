import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:http/http.dart' as http;
import 'package:audioplayers/audioplayers.dart';
import 'domain.dart';
import 'progress.dart';

class FamilyApi {
  static const origin = 'https://woph.zeka.co.id';
  final _secure = const FlutterSecureStorage();
  String? _cookie;
  bool get hasSession => _cookie != null && _cookie!.isNotEmpty;
  Future<void> initialize() async {
    if (!kIsWeb) _cookie = await _secure.read(key: 'woph-session');
  }

  Future<Json> call(String path, [Json? body]) async {
    final response =
        await (body == null
                ? http.get(
                    Uri.parse('$origin/api/$path'),
                    headers: {'Cookie': ?_cookie},
                  )
                : http.post(
                    Uri.parse('$origin/api/$path'),
                    headers: {
                      'Content-Type': 'application/json',
                      'Cookie': ?_cookie,
                    },
                    body: jsonEncode(body),
                  ))
            .timeout(const Duration(seconds: 20));
    final value = jsonDecode(response.body);
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw ApiException(
        value is Map
            ? value['error'] ?? 'Please try again.'
            : 'Please try again.',
        response.statusCode,
      );
    }
    final cookie = response.headers['set-cookie'];
    if (cookie != null && !kIsWeb) {
      _cookie = cookie.split(';').first;
      await _secure.write(key: 'woph-session', value: _cookie);
    }
    return Map<String, dynamic>.from(value);
  }

  Future<void> logout() async {
    await call('logout', {});
    await clearSession();
  }

  Future<void> clearSession() async {
    _cookie = null;
    if (!kIsWeb) await _secure.delete(key: 'woph-session');
  }
}

class ApiException implements Exception {
  final String message;
  final int status;
  ApiException(this.message, this.status);
  @override
  String toString() => message;
}

class WophAudio {
  final _voice = AudioPlayer(), _music = AudioPlayer(), _sfx = AudioPlayer();
  final Json clips = {};
  int _speechSerial = 0;
  int get speechSerial => _speechSerial;
  bool enabled = true, home = false;
  double volume = .3;
  Future<void> initialize() async {
    for (final name in [
      'piper-preview-manifest',
      'manifest',
      'guide-manifest',
      'expanded-manifest',
      // Letter names filled in by scripts/build-azure-letters.py.
      'letters-manifest',
    ]) {
      clips.addAll(
        jsonDecode(
          await rootBundle.loadString('assets/art/audio/narrator/$name.json'),
        ),
      );
    }
    await _music.setReleaseMode(ReleaseMode.loop);
    _voice.onPlayerComplete.listen((_) {
      if (home && enabled) _music.setVolume(volume);
    });
  }

  Future<bool> speak(String text, String language) async {
    final ticket = ++_speechSerial;
    await _voice.stop();
    if (!kIsWeb) {
      try {
        await const MethodChannel('woph/audio').invokeMethod<void>('stop');
      } on PlatformException {
        /* MP3 remains available. */
      }
    }
    await _music.setVolume(0);
    final file =
        clips['$language|${text.trim()}'] ??
        clips['$language|${text.trim().toLowerCase().replaceAll(RegExp(r'[.,!?]$'), '')}'];
    if (file is! String) {
      if (home && enabled) await _music.setVolume(volume);
      if (!kIsWeb && !text.startsWith('@')) {
        try {
          final spoken =
              await const MethodChannel('woph/audio').invokeMethod<bool>(
                'speak',
                {'text': text, 'language': language},
              ) ??
              false;
          return spoken && ticket == _speechSerial;
        } on PlatformException {
          return false;
        }
      }
      return false;
    }
    final ended = _voice.onPlayerComplete.first
        .timeout(const Duration(seconds: 25))
        .then((_) => true, onError: (_) => false);
    try {
      await _voice.play(AssetSource('art/audio/narrator/$file'));
      final completed = await ended;
      return completed && ticket == _speechSerial;
    } catch (_) {
      return false;
    }
  }

  Future<void> setHome(bool value) async {
    home = value;
    await stopNarration();
    if (!home || !enabled) {
      await _music.pause();
      return;
    }
    await _music.setVolume(volume);
    await _music.play(AssetSource('art/audio/woph-home-bgm-v2.mp3'));
  }

  Future<void> toggle() async {
    enabled = !enabled;
    await setHome(home);
  }

  Future<void> drum() async {
    await _voice.play(AssetSource('art/audio/sfx/drum-dung-v1.mp3'));
  }

  /// Short feedback sounds on their own player so narration is not cut off.
  /// Names: correct-chime, try-again, star-pop, mic-on, celebrate.
  Future<void> sfx(String name) async {
    try {
      await _sfx.stop();
      await _sfx.setVolume(.7);
      await _sfx.play(AssetSource('art/audio/sfx/$name-v1.mp3'));
    } catch (_) {
      /* Feedback sounds are decorative. */
    }
  }

  Future<void> stopNarration() async {
    _speechSerial++;
    await _voice.stop();
    if (!kIsWeb) {
      try {
        await const MethodChannel('woph/audio').invokeMethod<void>('stop');
      } on PlatformException {
        /* Device speech is optional. */
      }
    }
  }

  Future<void> dispose() async {
    await _voice.dispose();
    await _music.dispose();
    await _sfx.dispose();
  }
}

class FamilyStore extends ChangeNotifier {
  final Json data;
  final SharedPreferences preferences;
  final FamilyApi api;
  final WophAudio audio;
  late final AccessPolicy access = AccessPolicy(data['access']);
  Json? account, profile, pendingPreferences;
  String language = 'en';
  final Map<String, int> seen = {};
  final List<Json> sessions = [];
  final Map<String, PetState> _pets = {};
  int playMilliseconds = 0;
  bool reportingEnabled = false;
  int? serverContentVersion;
  String? _servicesAccount;
  Future<void> refreshServices() async {
    final id = account?['id']?.toString();
    if (id == null || _servicesAccount == id) return;
    try {
      final values = await Future.wait([
        api.call('content'),
        api.call('question-reports/status'),
      ]);
      if (account?['id']?.toString() != id) return;
      serverContentVersion = values[0]['version'];
      reportingEnabled =
          values[1]['enabled'] == true &&
          (values[1]['requiresTestingBuild'] != true || kDebugMode);
      _servicesAccount = id;
    } catch (_) {
      reportingEnabled = false;
    }
  }

  FamilyStore(this.data, this.preferences, this.api, this.audio) {
    // First launch follows the device language; Indonesia is the home market.
    language =
        preferences.getString('language') ??
        (PlatformDispatcher.instance.locale.languageCode == 'id' ? 'id' : 'en');
    final saved =
        jsonDecode(preferences.getString('family-progress-v1') ?? '{}') as Map;
    saved.forEach((id, value) {
      _pets[id] = PetState.fromJson(Map<String, dynamic>.from(value));
    });
    seen.addAll(
      Map<String, int>.from(
        jsonDecode(preferences.getString('question-seen-v1') ?? '{}'),
      ),
    );
    sessions.addAll(
      (jsonDecode(preferences.getString('practice-v1') ?? '[]') as List)
          .cast<Json>(),
    );
  }
  String get profileId => profile?['id']?.toString() ?? 'local-preview';
  String get nickname => profile?['nickname'] ?? 'Little reader';
  bool get premium => account?['premium'] == true;
  PetState get pet => _pets.putIfAbsent(profileId, () => PetState());
  PetState petFor(String id) => _pets.putIfAbsent(id, () => PetState());
  void replacePet(String id, PetState value) {
    _pets[id] = value;
  }

  Future<void> removeLocalProfiles(Set<String> ids) async {
    sessions.removeWhere((row) => ids.contains(row['profileId']));
    _pets.removeWhere((id, _) => ids.contains(id));
    seen.removeWhere((key, _) => ids.any((id) => key.startsWith('$id:')));
    final wallets =
        jsonDecode(preferences.getString('legacy-wallets-v1') ?? '{}') as Json;
    wallets.removeWhere((id, _) => ids.contains(id));
    final books =
        jsonDecode(preferences.getString('created-books-v1') ?? '[]') as List;
    books.removeWhere((b) => ids.any((id) => b['profileId'] == 'profile:$id'));
    for (final id in ids) {
      await preferences.remove('screen-time:$id');
    }
    final pending = preferences.getString('legacy-import-pending-v1');
    if (pending != null) {
      final snapshot = jsonDecode(pending) as Json;
      (snapshot['profiles'] as List).removeWhere((p) => ids.contains(p['id']));
      if ((snapshot['profiles'] as List).isEmpty) {
        await preferences.remove('legacy-import-pending-v1');
      } else {
        await preferences.setString(
          'legacy-import-pending-v1',
          jsonEncode(snapshot),
        );
      }
    }
    await preferences.setString('legacy-wallets-v1', jsonEncode(wallets));
    await preferences.setString('created-books-v1', jsonEncode(books));
    await save();
  }

  String t(String en, String id) => language == 'id' ? id : en;
  String nextActivity({DateTime? now}) {
    final familiar = profile?['settings']?['letterFamiliarity'];
    final order = familiar == null || familiar == 'not-yet'
        ? [
            'speech',
            'shapes',
            'tracing',
            'uppercase',
            'lowercase',
            'twins',
            'syllable-read',
            'spelling',
            'reader',
            'word-board',
          ]
        : [
            'uppercase',
            'lowercase',
            'twins',
            'syllable-read',
            'spelling',
            'reader',
            'tracing',
            'speech',
            'shapes',
            'word-board',
          ];
    final recent = <String, int>{};
    for (final row in sessions.where(
      (r) =>
          r['profileId'] == profileId &&
          r['language'] == language &&
          r['status'] == 'completed',
    )) {
      recent[row['activityId']] =
          (row['completedAt'] ?? row['startedAt'] ?? 0) as int;
    }
    order.addAll([
      'sound-hunt',
      'blending',
      'syllables',
      'transform',
      'sentences',
      'comprehension',
      'my-book',
      'read-picture',
      'story-first',
      'listen-point',
      'word-endings',
      'digits',
    ]);
    final available = order
        .where((id) => access.activity(id, premium))
        .toList();
    // Every third lesson of the day revisits something the child found hard,
    // so practice mixes new material with review.
    final today = Progress.lessonsToday(this, now ?? DateTime.now());
    if (today % 3 == 2) {
      final review = Progress.needsPractice(
        this,
      ).where(available.contains).firstOrNull;
      if (review != null) return review;
    }
    available.sort((a, b) {
      final compared = (recent[a] ?? 0).compareTo(recent[b] ?? 0);
      return compared != 0
          ? compared
          : order.indexOf(a).compareTo(order.indexOf(b));
    });
    return available.first;
  }

  Future<void> select(Json value) async {
    profile = value;
    language = value['settings']?['language'] ?? language;
    await preferences.setString('language', language);
    notifyListeners();
  }

  Future<void> save() async {
    await preferences.setString(
      'family-progress-v1',
      jsonEncode(_pets.map((id, p) => MapEntry(id, p.toJson()))),
    );
    await preferences.setString('question-seen-v1', jsonEncode(seen));
    await preferences.setString(
      'practice-v1',
      jsonEncode(
        sessions.length > 500
            ? sessions.sublist(sessions.length - 500)
            : sessions,
      ),
    );
    notifyListeners();
  }

  Future<void> record(
    String engine,
    List<Json> answers,
    int milliseconds, {
    bool completed = true,
    String? world,
    int? startedAt,
  }) async {
    final id = '${DateTime.now().microsecondsSinceEpoch}:$profileId';
    for (final answer in answers) {
      seen['$profileId:$language:${answer['questionId']}'] =
          DateTime.now().millisecondsSinceEpoch;
    }
    sessions.add({
      'id': id,
      'startedAt':
          startedAt ?? DateTime.now().millisecondsSinceEpoch - milliseconds,
      'completedAt': DateTime.now().millisecondsSinceEpoch,
      'profileId': profileId,
      'activityId': engine,
      'language': language,
      'durationMs': milliseconds,
      'answers': answers,
      'status': completed ? 'completed' : 'stopped',
      'worldId': ?world,
    });
    if (completed) pet.coins += 5;
    await save();
  }

  Map<String, int> get history => {
    for (final entry in seen.entries.where(
      (e) => e.key.startsWith('$profileId:$language:'),
    ))
      entry.key.substring('$profileId:$language:'.length): entry.value,
  };
}
