import 'dart:convert';
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/domain.dart';
import 'package:woph/services.dart';
import 'package:woph/backup.dart';
import 'package:woph/legacy_migration.dart';

class NoAudio implements WophAudio {
  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  Future<FamilyStore> create() async {
    SharedPreferences.setMockInitialValues({});
    final s = FamilyStore(
      data,
      await SharedPreferences.getInstance(),
      FamilyApi(),
      NoAudio(),
    );
    s.account = {
      'id': 'synthetic-family',
      'profiles': [
        {'id': 'kid-one', 'nickname': 'Demo'},
        {'id': 'kid-two', 'nickname': 'Demo ID'},
      ],
    };
    s.profile = {
      'id': 'kid-one',
      'nickname': 'Demo',
      'settings': {'language': 'en'},
    };
    return s;
  }

  test('web-compatible backup round trip retains pet and practice', () async {
    final s = await create();
    s.pet.coins = 25;
    s.pet.name = 'Pip';
    s.pet.owned.add('blue-shirt');
    s.pet.equipped['top'] = 'blue-shirt';
    s.sessions.add({
      'id': 'synthetic-session-1',
      'profileId': 'kid-one',
      'activityId': 'spelling',
      'language': 'en',
      'startedAt': 1000,
      'durationMs': 12000,
      'status': 'completed',
      'answers': [
        {'questionId': 'spelling:en:cat', 'correct': true, 'at': 2000},
      ],
    });
    final snapshot = FamilyBackup(s).export();
    Directory('qa').createSync(recursive: true);
    File('qa/backup-roundtrip.json').writeAsStringSync(jsonEncode(snapshot));
    s.sessions.clear();
    s.pet.coins = 0;
    await FamilyBackup(s).restore(snapshot);
    expect(s.pet.coins, 25);
    expect(s.pet.name, 'Pip');
    expect(s.pet.equipped['top'], 'blue-shirt');
    expect(s.sessions.single['durationMs'], 12000);
    expect(s.preferences.containsKey('restore-journal-v1'), false);
  });
  test('foreign backup is rejected before any local mutation', () async {
    final s = await create();
    s.pet.coins = 9;
    await expectLater(
      FamilyBackup(s).restore({
        'schema': 1,
        'profiles': [
          {'id': 'foreign', 'practice': [], 'books': [], 'wardrobe': null},
        ],
      }),
      throwsFormatException,
    );
    expect(s.pet.coins, 9);
    expect(s.preferences.containsKey('restore-journal-v1'), false);
  });
  test(
    'interrupted local restore recovers the previous durable keys',
    () async {
      final s = await create(), p = s.preferences;
      final before = {
        'family-progress-v1': '{}',
        'question-seen-v1': '{}',
        'practice-v1': '[]',
        'legacy-wallets-v1': '{}',
        'created-books-v1': '[]',
      };
      await p.setString('restore-journal-v1', jsonEncode(before));
      await p.setString('practice-v1', 'broken');
      await FamilyBackup.recover(p);
      expect(p.getString('practice-v1'), '[]');
      expect(p.containsKey('restore-journal-v1'), false);
    },
  );
  test('legacy import extracts only profiles owned by this parent', () {
    final snapshot = LegacyMigration.convert(
      {
        'woph-practice-v1': jsonEncode([
          {'profileId': 'profile:kid-one', 'id': 'allowed'},
          {'profileId': 'profile:someone-else', 'id': 'private-other-account'},
        ]),
        'woph-wardrobe-v1': jsonEncode({
          'profiles': [
            {'id': 'profile:kid-one', 'balance': 15},
            {'id': 'profile:someone-else', 'balance': 99},
          ],
        }),
        'woph-created-books-v1': '[]',
      },
      [
        {'id': 'kid-one'},
      ],
    );
    expect(snapshot['profiles'].length, 1);
    expect(snapshot['profiles'][0]['practice'].length, 1);
    expect(snapshot['profiles'][0]['wardrobe']['balance'], 15);
    expect(jsonEncode(snapshot).contains('private-other-account'), false);
  });
}
