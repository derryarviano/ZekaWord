import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'backup.dart';
import 'domain.dart';
import 'services.dart';

class LegacyMigration {
  final FamilyStore store;
  LegacyMigration(this.store);
  Future<bool> run() async {
    final accountId = store.account?['id'];
    if (kIsWeb || accountId == null) return false;
    final key = 'legacy-imported:$accountId';
    if (store.preferences.getBool(key) == true) return false;
    final raw = await const MethodChannel(
      'woph/migration',
    ).invokeMethod<String>('readLegacyStorage');
    if (raw == null || raw == 'null') return false;
    final once = jsonDecode(raw),
        source = once is String ? jsonDecode(once) : once;
    final snapshot = convert(
      Map<String, dynamic>.from(source),
      (store.account!['profiles'] as List).cast<Json>(),
    );
    final music = jsonDecode(source['woph-music-v1'] ?? '{}') as Map,
        limit = jsonDecode(source['woph-limit-settings-v1'] ?? '{}') as Map;
    if (music['enabled'] is bool) {
      store.audio.enabled = music['enabled'];
      await store.preferences.setBool('music-enabled', music['enabled']);
    }
    if (music['level'] is num) {
      store.audio.volume = (music['level'] as num).toDouble().clamp(0.0, 1.0);
      await store.preferences.setDouble('music-volume', store.audio.volume);
    }
    if (limit['enabled'] is bool) {
      await store.preferences.setBool('screen-time-enabled', limit['enabled']);
    }
    if (limit['elapsed'] is num) {
      for (final p in store.account!['profiles']) {
        await store.preferences.setString(
          'screen-time:${p['id']}',
          jsonEncode({
            'day': DateTime.now().toIso8601String().substring(0, 10),
            'used': (limit['elapsed'] as num).toInt().clamp(0, 1800000),
          }),
        );
      }
    }
    if ((snapshot['profiles'] as List).every(
      (p) =>
          (p['practice'] as List).isEmpty &&
          p['wardrobe'] == null &&
          (p['books'] as List).isEmpty,
    )) {
      await store.preferences.setBool(key, true);
      return false;
    }
    final ids = (snapshot['profiles'] as List).map((p) => p['id']).toSet();
    if (store.sessions.any((r) => ids.contains(r['profileId']))) {
      await store.preferences.setString(
        'legacy-import-pending-v1',
        jsonEncode(snapshot),
      );
      throw StateError(
        store.t(
          'Existing progress was found. It was kept separately for parent review; current progress was not overwritten.',
          'Progres lama ditemukan dan disimpan terpisah untuk ditinjau orang tua; progres saat ini tidak ditimpa.',
        ),
      );
    }
    await FamilyBackup(store).restore(snapshot);
    await store.preferences.setBool(key, true);
    return true;
  }

  static Json convert(Json source, List<Json> profiles) {
    const allowed = {
      'woph-practice-v1',
      'woph-wardrobe-v1',
      'woph-created-books-v1',
      'woph-music-v1',
      'woph-limit-settings-v1',
    };
    if (source.keys.toSet().difference(allowed).isNotEmpty) {
      throw const FormatException('Unexpected legacy key');
    }
    final rows = jsonDecode(source['woph-practice-v1'] ?? '[]') as List,
        wallet =
            jsonDecode(source['woph-wardrobe-v1'] ?? '{"profiles":[]}') as Json,
        books = jsonDecode(source['woph-created-books-v1'] ?? '[]') as List;
    return {
      'schema': 1,
      'profiles': profiles.map((p) {
        final id = p['id'], local = 'profile:$id';
        return {
          'id': id,
          'practice': rows.where((r) => r['profileId'] == local).toList(),
          'wardrobe': (wallet['profiles'] as List)
              .where((w) => w['id'] == local)
              .firstOrNull,
          'books': books.where((b) => b['profileId'] == local).toList(),
        };
      }).toList(),
    };
  }
}
