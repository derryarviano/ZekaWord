import 'dart:convert';
import 'domain.dart';
import 'services.dart';

/// Accepts the existing web backup schema; validates ownership before mutation.
class FamilyBackup {
  final FamilyStore store;
  FamilyBackup(this.store);
  List<Json> get profiles =>
      (store.account?['profiles'] as List? ?? []).cast<Json>();
  Json export() {
    final original =
        jsonDecode(store.preferences.getString('legacy-wallets-v1') ?? '{}')
            as Json;
    return {
      'schema': 1,
      'profiles': profiles.map((p) {
        final id = p['id'].toString(),
            pet = store.petFor(id),
            old = original[id] as Json? ?? {};
        final rows = store.sessions
            .where((r) => r['profileId'] == id)
            .map(
              (r) => {
                'id': r['id'],
                'profileId': 'profile:$id',
                'language': r['language'],
                'activityId': r['activityId'],
                'startedAt': r['startedAt'] ?? 0,
                'activeMs': r['durationMs'] ?? 0,
                'status': r['status'],
                'answers': (r['answers'] as List? ?? [])
                    .map(
                      (a) => {
                        'questionId': a['questionId'],
                        'correct': a['correct'] ?? true,
                        'helped': a['helped'] ?? false,
                        'at': a['at'] ?? 0,
                      },
                    )
                    .toList(),
              },
            )
            .toList();
        return {
          'id': p['id'],
          'practice': rows,
          'wardrobe': {
            ...old,
            'id': 'profile:$id',
            'balance': pet.coins,
            'owned': pet.owned.toList(),
            'equipped': pet.equipped,
            'claimed': old['claimed'] ?? [],
            'pet': {
              ...old['pet'] as Json? ?? {},
              'name': pet.name,
              'stamina': pet.stamina,
              'fullness': pet.fullness,
              'sleepStartedAt': pet.sleeping
                  ? DateTime.now().millisecondsSinceEpoch
                  : null,
              'lastBrushedAt': pet.lastBrushedAt,
            },
          },
          'books':
              (jsonDecode(
                        store.preferences.getString('created-books-v1') ?? '[]',
                      )
                      as List)
                  .where((b) => b['profileId'] == 'profile:$id')
                  .toList(),
        };
      }).toList(),
    };
  }

  Future<void> restore(Json snapshot) async {
    final known = profiles.map((p) => p['id']).toSet(), seen = <dynamic>{};
    if (snapshot['schema'] != 1 ||
        snapshot['profiles'] is! List ||
        (snapshot['profiles'] as List).length > 3) {
      throw const FormatException('Unsupported backup');
    }
    final replacements = <Json>[];
    for (final raw in snapshot['profiles']) {
      final row = raw as Json, id = row['id'];
      if (!known.contains(id) ||
          !seen.add(id) ||
          row['practice'] is! List ||
          row['books'] is! List) {
        throw const FormatException('Backup ownership mismatch');
      }
      if ((row['practice'] as List).any(
            (r) => r['profileId'] != 'profile:$id',
          ) ||
          (row['books'] as List).any((r) => r['profileId'] != 'profile:$id') ||
          (row['wardrobe'] != null && row['wardrobe']['id'] != 'profile:$id')) {
        throw const FormatException('Backup ownership mismatch');
      }
      replacements.add(row);
    }
    // Durable rollback journal survives a process kill during multi-key writes.
    final keys = [
      'family-progress-v1',
      'question-seen-v1',
      'practice-v1',
      'legacy-wallets-v1',
      'created-books-v1',
    ];
    final before = {for (final k in keys) k: store.preferences.getString(k)};
    await store.preferences.setString('restore-journal-v1', jsonEncode(before));
    try {
      final wallets =
          jsonDecode(store.preferences.getString('legacy-wallets-v1') ?? '{}')
              as Json;
      final books =
          jsonDecode(store.preferences.getString('created-books-v1') ?? '[]')
              as List;
      for (final row in replacements) {
        final id = row['id'].toString();
        store.sessions.removeWhere((r) => r['profileId'] == id);
        for (final r in row['practice']) {
          store.sessions.add({
            ...r as Json,
            'profileId': id,
            'durationMs': r['activeMs'] ?? 0,
          });
          for (final a in (r['answers'] as List? ?? [])) {
            store.seen['$id:${r['language']}:${a['questionId']}'] =
                a['at'] ?? r['startedAt'] ?? 0;
          }
        }
        final w = row['wardrobe'] as Json?;
        if (w != null) {
          wallets[id] = w;
          store.replacePet(
            id,
            PetState.fromJson({
              ...w['pet'] as Json? ?? {},
              'sleeping': w['pet']?['sleepStartedAt'] != null,
              'coins': w['balance'],
              'owned': w['owned'],
              'equipped': w['equipped'],
            }),
          );
        }
        books.removeWhere((b) => b['profileId'] == 'profile:$id');
        books.addAll(row['books']);
      }
      await store.preferences.setString(
        'legacy-wallets-v1',
        jsonEncode(wallets),
      );
      await store.preferences.setString('created-books-v1', jsonEncode(books));
      await store.save();
      await store.preferences.remove('restore-journal-v1');
    } catch (_) {
      await recover(store.preferences);
      rethrow;
    }
  }

  static Future<void> recover(dynamic prefs) async {
    final raw = prefs.getString('restore-journal-v1');
    if (raw == null) return;
    final before = jsonDecode(raw) as Json;
    const allowed = {
      'family-progress-v1',
      'question-seen-v1',
      'practice-v1',
      'legacy-wallets-v1',
      'created-books-v1',
    };
    if (before.keys.toSet().difference(allowed).isNotEmpty ||
        before.length != allowed.length) {
      throw const FormatException('Invalid restore journal');
    }
    for (final entry in before.entries) {
      if (entry.value == null) {
        await prefs.remove(entry.key);
      } else {
        await prefs.setString(entry.key, entry.value as String);
      }
    }
    await prefs.remove('restore-journal-v1');
  }
}
