import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'package:flutter_test/flutter_test.dart';
import 'package:woph/domain.dart';

void main() {
  test('all A-Z curves accept ordered tracing and reject endpoint jumps', () {
    final data = jsonDecode(File('assets/content.json').readAsStringSync());
    for (final kind in ['uppercase', 'lowercase']) {
      final lessons = data['alphabetCourses']['en'][kind] as List;
      expect(lessons.length, 26);
      for (final lesson in lessons) {
        for (final raw in lesson['strokes']) {
          final stroke = TraceStroke(
            (raw as List).map((p) => List<num>.from(p)).toList(),
          );
          expect(stroke.start(stroke.points.first), true);
          if (stroke.points.first.distanceTo(stroke.points.last) >
              stroke.tolerance * 2.4) {
            expect(stroke.move(stroke.points.last), false);
          }
          for (final p in stroke.points) {
            stroke.move(p);
          }
          expect(stroke.done, true, reason: '${lesson['symbol']}');
        }
      }
    }
  });
  test(
    'question planning uses unseen IDs and never mutates source choices',
    () {
      final bank = List.generate(
        15,
        (i) => <String, dynamic>{
          'id': 'q$i',
          'answer': 'yes',
          'choices': [
            {'value': 'yes'},
            {'value': 'no'},
            {'value': 'maybe'},
          ],
        },
      );
      final seen = {for (var i = 0; i < 12; i++) 'q$i': 100};
      final result = planRounds(bank, seen, random: Random(3));
      expect(result.map((r) => r['id']).toSet(), {'q12', 'q13', 'q14'});
      expect(bank.first['choices'][0]['value'], 'yes');
      final positions = <int>{};
      for (var seed = 0; seed < 30; seed++) {
        final q = planRounds(bank, {}, random: Random(seed)).first;
        positions.add(
          (q['choices'] as List).indexWhere((c) => c['value'] == 'yes'),
        );
      }
      expect(positions, {0, 1, 2});
    },
  );
  test('story sequence remains intact', () {
    final rows = List.generate(4, (i) => <String, dynamic>{'id': 'p$i'});
    expect(planRounds(rows, {'p0': 100}, linked: true).map((q) => q['id']), [
      'p0',
      'p1',
      'p2',
      'p3',
    ]);
  });
  test('pet cannot eat without coins, while asleep, or when full', () {
    final pet = PetState();
    expect(pet.feed(), false);
    pet.coins = 2;
    expect(pet.feed(), true);
    expect(pet.coins, 0);
    pet.coins = 10;
    pet.sleeping = true;
    expect(pet.feed(), false);
    pet.sleeping = false;
    pet.fullness = 100;
    expect(pet.feed(), false);
  });
  test(
    'premium, ownership, multi-pass dirt and mutually-exclusive clothes',
    () {
      final p = PetState(coins: 20, dirt: [6, 6, 6]);
      final shirt = <String, dynamic>{
        'id': 'blue-shirt',
        'slot': 'top',
        'coins': 5,
      };
      expect(p.buy(shirt, false), false);
      expect(p.buy(shirt, true), true);
      expect(p.coins, 15);
      expect(p.buy(shirt, true), false);
      expect(p.brush(0, false), false);
      for (var i = 0; i < 5; i++) {
        p.brush(0, true);
      }
      expect(p.dirt[0], 1);
      p.brush(0, true);
      expect(p.dirt[0], 0);
      p.owned.add('dress');
      p.wear({'id': 'dress', 'slot': 'outfit'}, true);
      p.wear(shirt, true);
      expect(p.equipped.containsKey('outfit'), false);
    },
  );
  test('all exported twin boards can be solved using original paths', () {
    final data = jsonDecode(File('assets/content.json').readAsStringSync());
    for (final q in data['twins']) {
      final b = TwinBoard(Map<String, dynamic>.from(q));
      for (final route in q['solutions']) {
        expect(b.start(route[0]), true);
        for (final n in (route as List).skip(1)) {
          expect(b.move(n), true);
        }
        b.finish();
      }
      expect(b.complete, true);
    }
  });
  test('access policy preserves three free modules in every main group', () {
    final data = jsonDecode(File('assets/content.json').readAsStringSync());
    final policy = AccessPolicy(data['access']);
    for (final group in (data['access']['freeGroups'] as Map).values) {
      expect((group as List).length, 3);
      for (final id in group) {
        expect(policy.activity(id, false), true);
      }
    }
    expect(policy.activity('blending', false), false);
    expect(policy.activity('blending', true), true);
    expect(policy.world('school', false), true);
    expect(policy.world('clinic', false), false);
  });
}
