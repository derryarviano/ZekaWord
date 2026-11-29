import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/design.dart';
import 'package:woph/domain.dart';
import 'package:woph/lesson.dart';
import 'package:woph/play_fx.dart';
import 'package:woph/screens.dart';
import 'package:woph/services.dart';
import 'visual_review_test.dart' show ReviewAudio;

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  setUp(() {
    TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
        .setMockMethodCallHandler(
          const MethodChannel('woph/speech'),
          (_) async => null,
        );
  });

  testWidgets('home points at the play button only before the first lesson', (
    tester,
  ) async {
    for (final played in [false, true]) {
      SharedPreferences.setMockInitialValues({});
      final s = FamilyStore(
        data,
        await SharedPreferences.getInstance(),
        FamilyApi(),
        ReviewAudio(),
      );
      s.profile = {'id': 'coach', 'nickname': 'Demo', 'settings': {}};
      if (played) {
        s.sessions.add({
          'profileId': 'coach',
          'language': s.language,
          'activityId': 'speech',
          'status': 'completed',
          'completedAt': 1,
          'answers': [],
        });
      }
      await tester.pumpWidget(
        MaterialApp(
          theme: WophDesign.theme,
          home: HomeScreen(
            key: ValueKey(played),
            store: s,
            clock: () => DateTime(2026, 11, 29, 12),
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(HintHand), played ? findsNothing : findsOneWidget);
    }
    await tester.pumpWidget(const SizedBox.shrink());
  });

  for (final (label, stars, expected) in [
    ('new child', <int>[], 3),
    ('struggling child', [1, 1, 2], 2),
    ('confident child', [3, 3, 3], 4),
  ]) {
    testWidgets('listen-point shows $expected choices for a $label', (
      tester,
    ) async {
      SharedPreferences.setMockInitialValues({});
      final s = FamilyStore(
        data,
        await SharedPreferences.getInstance(),
        FamilyApi(),
        ReviewAudio(),
      );
      s.profile = {'id': 'level', 'nickname': 'Demo', 'settings': {}};
      if (stars.isNotEmpty) {
        s.sessions.add({
          'profileId': 'level',
          'language': s.language,
          'activityId': 'listen-point',
          'status': 'completed',
          'completedAt': 1,
          'answers': [
            for (final v in stars) {'stars': v},
          ],
        });
      }
      tester.view.physicalSize = const Size(412, 915);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      await tester.pumpWidget(
        MaterialApp(
          theme: WophDesign.theme,
          home: LessonScreen(
            store: s,
            engine: 'listen-point',
            random: Random(4),
          ),
        ),
      );
      await tester.pump();
      expect(find.byType(HintGlow), findsNWidgets(expected));
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump(const Duration(seconds: 9));
    });
  }

  for (final engine in ['spelling', 'listen-point']) {
    testWidgets('$engine shows a wordless hint after a quiet pause', (
      tester,
    ) async {
      SharedPreferences.setMockInitialValues({});
      final s = FamilyStore(
        data,
        await SharedPreferences.getInstance(),
        FamilyApi(),
        ReviewAudio(),
      );
      s.profile = {'id': 'hint', 'nickname': 'Demo', 'settings': {}};
      tester.view.physicalSize = const Size(412, 915);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      await tester.pumpWidget(
        MaterialApp(
          theme: WophDesign.theme,
          home: LessonScreen(store: s, engine: engine, random: Random(4)),
        ),
      );
      await tester.pump();
      expect(find.byType(HintHand), findsNothing);
      await tester.pump(const Duration(seconds: 9));
      expect(find.byType(HintHand), findsOneWidget);
      await tester.pumpWidget(const SizedBox.shrink());
      await tester.pump(const Duration(seconds: 2));
    });
  }
}
