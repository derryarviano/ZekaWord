import 'domain.dart';
import 'services.dart';

/// Learning-path progress, stickers and speaking statistics.
///
/// Everything is derived from the practice sessions the app already stores
/// and backs up, so no new personal data or storage format is introduced.
/// Speaking statistics use only the recorded tier per word — never a
/// transcript or audio.
abstract final class Progress {
  static const lessonsPerSticker = 5;

  /// Approved 3D word art used as collectable stickers, in reward order.
  static const stickers = [
    'cat',
    'sun',
    'rabbit',
    'apple',
    'bus',
    'butterfly',
    'elephant',
    'fish',
    'moon',
    'teddy',
    'tiger',
    'zebra',
    'banana',
    'ball',
    'dog',
    'hen',
    'snake',
    'puppy',
    'carrot',
    'cloud',
    'leaf',
    'lemon',
    'car',
    'hat',
  ];

  /// Skill areas as grouped on home, used for the parent skill map.
  static const areas = <String, List<String>>{
    'sounds': [
      'uppercase',
      'lowercase',
      'twins',
      'sound-hunt',
      'blending',
      'syllables',
    ],
    'words': [
      'syllable-read',
      'spelling',
      'reader',
      'transform',
      'sentences',
      'comprehension',
      'my-book',
      'read-picture',
      'story-first',
    ],
    'hands': [
      'word-board',
      'tracing',
      'speech',
      'shapes',
      'digits',
      'listen-point',
      'word-endings',
    ],
  };

  /// Average stars of the last three finished lessons per activity, in the
  /// current language (a world mission counts as its activity).
  static Map<String, double> recentStars(FamilyStore s) {
    final rows = _completed(s).toList()
      ..sort(
        (a, b) => ((b['completedAt'] ?? 0) as num).compareTo(
          (a['completedAt'] ?? 0) as num,
        ),
      );
    final picked = <String, List<int>>{};
    for (final r in rows) {
      final list = picked.putIfAbsent('${r['activityId']}', () => []);
      if (list.length < 3) list.add(sessionStars(r));
    }
    return {
      for (final e in picked.entries)
        e.key: e.value.reduce((a, b) => a + b) / e.value.length,
    };
  }

  /// Activities worth revisiting, weakest first: recent average under 2.5
  /// stars means the child needed tries or hints.
  static List<String> needsPractice(FamilyStore s) {
    final weak = recentStars(s).entries.where((e) => e.value < 2.5).toList()
      ..sort((a, b) => a.value.compareTo(b.value));
    return [for (final e in weak) e.key];
  }

  /// How far the child has explored an area and how well it went.
  static ({int played, int total, double stars}) area(
    FamilyStore s,
    String area,
  ) {
    final ids = areas[area] ?? const [];
    final recent = recentStars(s);
    final played = ids.where(recent.containsKey).toList();
    final stars = played.isEmpty
        ? 0.0
        : played.map((id) => recent[id]!).reduce((a, b) => a + b) /
              played.length;
    return (played: played.length, total: ids.length, stars: stars);
  }

  static Iterable<Json> _completed(FamilyStore s, {bool anyLanguage = false}) =>
      s.sessions.where(
        (r) =>
            r['profileId'] == s.profileId &&
            (anyLanguage || r['language'] == s.language) &&
            r['status'] == 'completed',
      );

  /// Stars for one finished lesson: the rounded average of its rounds.
  static int sessionStars(Json session) {
    final answers = (session['answers'] as List? ?? const []);
    if (answers.isEmpty) return 3;
    final total = answers.fold<int>(
      0,
      (n, a) => n + (((a as Map)['stars'] as num?)?.toInt() ?? 3),
    );
    return (total / answers.length).round().clamp(1, 3);
  }

  /// Best stars earned for [mission] inside [world]; 0 when not yet played.
  static int best(FamilyStore s, String world, String mission) {
    var stars = 0;
    for (final r in _completed(s)) {
      if (r['worldId'] == world && r['activityId'] == mission) {
        final v = sessionStars(r);
        if (v > stars) stars = v;
      }
    }
    return stars;
  }

  static List<int> worldStars(FamilyStore s, Json world) => [
    for (final m in (world['missions'] as List).cast<String>())
      best(s, world['id'] as String, m),
  ];

  /// Index of the next node to play: the first one without stars.
  static int currentIndex(List<int> stars) {
    final i = stars.indexWhere((v) => v == 0);
    return i < 0 ? stars.length : i;
  }

  /// A small, achievable daily goal for 2–5 year olds.
  static const dailyGoal = 3;

  /// Lessons finished today (local calendar day of [now]).
  static int lessonsToday(FamilyStore s, DateTime now) {
    final start = DateTime(now.year, now.month, now.day).millisecondsSinceEpoch;
    final end = DateTime(
      now.year,
      now.month,
      now.day + 1,
    ).millisecondsSinceEpoch;
    return _completed(s, anyLanguage: true).where((r) {
      final t = ((r['completedAt'] ?? 0) as num).toInt();
      return t >= start && t < end;
    }).length;
  }

  /// The parent-requested weekly email body: aggregate counts only (no
  /// answers, transcripts or audio), matching backend/parent_summary.py.
  static Json weeklySummary(FamilyStore s, DateTime now) {
    final since = now.subtract(const Duration(days: 7)).millisecondsSinceEpoch;
    final week = s.sessions.where(
      (r) =>
          r['profileId'] == s.profileId &&
          ((r['completedAt'] ?? r['startedAt'] ?? 0) as num) >= since,
    );
    final lessons = week.where((r) => r['status'] == 'completed').length;
    final minutes =
        week.fold<int>(
          0,
          (n, r) => n + ((r['durationMs'] as num?) ?? 0).toInt(),
        ) ~/
        60000;
    String name(String id) {
      for (final e in s.data['catalog']['engines'] as List) {
        if (e['id'] == id) return '${e['name'][s.language]}';
      }
      return id;
    }

    return {
      'schema': 1,
      'language': s.language,
      'children': [
        {
          'nickname': s.nickname,
          'lessons': lessons.clamp(0, 500),
          'minutes': minutes.clamp(0, 7 * 24 * 60),
          'areas': {
            for (final a in areas.keys)
              a: double.parse(area(s, a).stars.toStringAsFixed(1)),
          },
          'fluentWords': fluentWords(s).length.clamp(0, 500),
          'replay': [
            for (final id in needsPractice(s).take(4))
              name(id).length > 40 ? name(id).substring(0, 40) : name(id),
          ],
        },
      ],
    };
  }

  static int lessonsDone(FamilyStore s) =>
      _completed(s, anyLanguage: true).length;
  static int stickersEarned(FamilyStore s) =>
      (lessonsDone(s) ~/ lessonsPerSticker).clamp(0, stickers.length);
  static int lessonsToNextSticker(FamilyStore s) =>
      lessonsPerSticker - lessonsDone(s) % lessonsPerSticker;

  /// The world to continue: the one played most recently while it still has
  /// open nodes, otherwise the first open world the child can access.
  static Json? continueWorld(FamilyStore s) {
    final worlds = (s.data['catalog']['worlds'] as List).cast<Json>();
    final open = worlds
        .where((w) => s.access.world(w['id'] as String, s.premium))
        .toList();
    if (open.isEmpty) return null;
    bool unfinished(Json w) =>
        currentIndex(worldStars(s, w)) < (w['missions'] as List).length;
    Json? recent;
    var at = -1;
    for (final r in s.sessions) {
      if (r['profileId'] != s.profileId || r['worldId'] == null) continue;
      final t = ((r['completedAt'] ?? r['startedAt'] ?? 0) as num).toInt();
      if (t > at) {
        final w = open.where((w) => w['id'] == r['worldId']).firstOrNull;
        if (w != null) {
          at = t;
          recent = w;
        }
      }
    }
    if (recent != null && unfinished(recent)) return recent;
    return open.where(unfinished).firstOrNull ?? recent ?? open.first;
  }

  /// Speaking tiers per word id, in the current language.
  static Map<String, Map<String, int>> speechTiers(FamilyStore s) {
    final out = <String, Map<String, int>>{};
    for (final r in _completed(s)) {
      for (final a in (r['answers'] as List? ?? const [])) {
        final speech = (a as Map)['speech'];
        if (speech is! Map || speech['tier'] == null) continue;
        final id = '${a['questionId']}';
        final tiers = out.putIfAbsent(id, () => {});
        final tier = '${speech['tier']}';
        tiers[tier] = (tiers[tier] ?? 0) + 1;
      }
    }
    return out;
  }

  /// Words said clearly (great or good) at least once, newest data first.
  static List<String> fluentWords(FamilyStore s) => [
    for (final e in speechTiers(s).entries)
      if ((e.value['great'] ?? 0) + (e.value['good'] ?? 0) > 0) e.key,
  ];

  /// Display word for a speaking question id in the current language.
  static String speechWord(FamilyStore s, String id) {
    final rows = s.data['speech'];
    final list = rows is List
        ? rows
        : (rows is Map ? rows[s.language] ?? [] : []);
    final row = (list as List)
        .cast<Map>()
        .where((r) => r['id'] == id)
        .firstOrNull;
    return '${row?[s.language == 'id' ? 'idWord' : 'enWord'] ?? id}';
  }
}
