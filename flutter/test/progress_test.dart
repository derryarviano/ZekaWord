import 'dart:convert';
import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/domain.dart';
import 'package:woph/progress.dart';
import 'package:woph/services.dart';

class _SilentAudio implements WophAudio {
  @override
  dynamic noSuchMethod(Invocation invocation) => null;
}

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  late FamilyStore s;
  late Json world;

  Json session(
    String activity, {
    String? worldId,
    List<int> stars = const [3, 3, 3],
    bool completed = true,
    int at = 1,
    List<Json>? answers,
  }) => {
    'profileId': s.profileId,
    'language': s.language,
    'activityId': activity,
    'status': completed ? 'completed' : 'stopped',
    'completedAt': at,
    'worldId': ?worldId,
    'answers':
        answers ??
        [
          for (final v in stars) <String, dynamic>{'stars': v},
        ],
  };

  setUp(() async {
    SharedPreferences.setMockInitialValues({});
    s = FamilyStore(
      data,
      await SharedPreferences.getInstance(),
      FamilyApi(),
      _SilentAudio(),
    );
    s.profile = {'id': 'kid', 'nickname': 'Kid', 'settings': {}};
    world = (data['catalog']['worlds'] as List).cast<Json>().firstWhere(
      (w) => s.access.world(w['id'] as String, false),
    );
  });

  test('lesson stars are the rounded average of its rounds', () {
    expect(Progress.sessionStars(session('x', stars: [3, 3, 2])), 3);
    expect(Progress.sessionStars(session('x', stars: [2, 1, 1])), 1);
    expect(Progress.sessionStars(session('x', stars: [])), 3);
  });

  test('a path node keeps its best stars and the next node is current', () {
    final missions = (world['missions'] as List).cast<String>();
    s.sessions.addAll([
      session(missions[0], worldId: world['id'], stars: [1, 1, 2]),
      session(missions[0], worldId: world['id'], stars: [3, 3, 3]),
      session(missions[1], worldId: world['id'], completed: false),
      // The same activity outside the world does not fill the node.
      session(missions[1]),
    ]);
    final stars = Progress.worldStars(s, world);
    expect(stars.first, 3);
    expect(stars[1], 0);
    expect(Progress.currentIndex(stars), 1);
  });

  test('a sticker every five finished lessons', () {
    for (var i = 0; i < 11; i++) {
      s.sessions.add(session('speech', at: i));
    }
    s.sessions.add(session('speech', completed: false));
    expect(Progress.stickersEarned(s), 2);
    expect(Progress.lessonsToNextSticker(s), 4);
  });

  test('weak activities are found from the last three lessons', () {
    s.sessions.addAll([
      session('spelling', stars: [1, 2, 1], at: 3),
      session('spelling', stars: [2, 2, 2], at: 1),
      session('tracing', stars: [3, 3, 3], at: 2),
      session('twins', stars: [2, 2, 2], at: 4),
      session('lowercase', stars: [1, 1, 1], at: 5),
    ]);
    expect(Progress.recentStars(s)['spelling'], 1.5);
    expect(Progress.needsPractice(s), ['lowercase', 'spelling', 'twins']);
    final sounds = Progress.area(s, 'sounds');
    expect(sounds.played, 2);
    expect(sounds.total, Progress.areas['sounds']!.length);
  });

  test('every third lesson of the day is a review of a weak activity', () {
    final now = DateTime(2026, 11, 29, 15);
    final today = DateTime(2026, 11, 29, 9).millisecondsSinceEpoch;
    s.sessions.addAll([
      session('spelling', stars: [1, 1, 1], at: today),
      session('tracing', at: today + 1),
    ]);
    expect(s.nextActivity(now: now), 'spelling');
    s.sessions.add(session('shapes', at: today + 2));
    expect(s.nextActivity(now: now), isNot('spelling'));
  });

  test('weekly summary carries aggregate fields only', () {
    final now = DateTime(2026, 11, 30, 12);
    final day = DateTime(2026, 11, 28, 9).millisecondsSinceEpoch;
    s.sessions.addAll([
      {
        ...session('spelling', stars: [1, 1, 2], at: day),
        'durationMs': 180000,
      },
      {...session('speech', at: day + 1), 'durationMs': 120000},
      // Older than a week: not counted.
      session('tracing', at: DateTime(2026, 11, 1).millisecondsSinceEpoch),
    ]);
    final summary = Progress.weeklySummary(s, now);
    expect(summary.keys.toSet(), {'schema', 'language', 'children'});
    final child = (summary['children'] as List).single as Map;
    expect(child.keys.toSet(), {
      'nickname',
      'lessons',
      'minutes',
      'areas',
      'fluentWords',
      'replay',
    });
    expect(child['lessons'], 2);
    expect(child['minutes'], 5);
    expect((child['areas'] as Map).keys.toSet(), {'sounds', 'words', 'hands'});
    expect(child['replay'], isNotEmpty);
  });

  test('daily goal counts only lessons finished today', () {
    final now = DateTime(2026, 11, 28, 15);
    final today = DateTime(2026, 11, 28, 9).millisecondsSinceEpoch;
    final yesterday = DateTime(2026, 11, 27, 23).millisecondsSinceEpoch;
    s.sessions.addAll([
      session('speech', at: today),
      session('shapes', at: today),
      session('speech', at: yesterday),
      session('speech', at: today, completed: false),
    ]);
    expect(Progress.lessonsToday(s, now), 2);
  });

  test('continue goes back to the world played most recently', () {
    final worlds = (data['catalog']['worlds'] as List).cast<Json>().where(
      (w) => s.access.world(w['id'] as String, false),
    );
    expect(Progress.continueWorld(s)?['id'], worlds.first['id']);
    if (worlds.length > 1) {
      final second = worlds.elementAt(1);
      s.sessions.add(
        session(
          (second['missions'] as List).first as String,
          worldId: second['id'],
          at: 99,
        ),
      );
      expect(Progress.continueWorld(s)?['id'], second['id']);
    }
  });

  test('speaking report counts tiers only, never transcripts', () {
    s.sessions.add(
      session(
        'speech',
        answers: [
          {
            'questionId': 'bus',
            'speech': {'tier': 'good', 'score': 70},
          },
          {
            'questionId': 'cat',
            'speech': {'tier': 'close', 'score': 40},
          },
          {
            'questionId': 'cat',
            'speech': {'tier': 'miss', 'score': 10},
          },
        ],
      ),
    );
    final tiers = Progress.speechTiers(s);
    expect(tiers['cat'], {'close': 1, 'miss': 1});
    expect(Progress.fluentWords(s), ['bus']);
    expect(Progress.speechWord(s, 'bus'), 'bus');
  });
}
