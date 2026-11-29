import 'dart:convert';
import 'dart:io';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/domain.dart';
import 'package:woph/design.dart';
import 'package:woph/services.dart';
import 'package:woph/screens.dart';
import 'package:woph/lesson.dart';
import 'package:woph/pets.dart';
import 'package:woph/account.dart';
import 'package:woph/premium.dart';

class ReviewAudio implements WophAudio {
  @override
  bool enabled = true;
  @override
  double volume = .3;
  @override
  int get speechSerial => 0;
  @override
  Future<bool> speak(String text, String language) async => true;
  @override
  Future<void> setHome(bool value) async {}
  @override
  Future<void> stopNarration() async {}
  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  setUpAll(() async {
    await (FontLoader('Fredoka')
          ..addFont(rootBundle.load('assets/art/fonts/fredoka-variable.ttf')))
        .load();
    await (FontLoader(
      'Andika',
    )..addFont(rootBundle.load('assets/art/fonts/Andika-Regular.ttf'))).load();
  });
  setUp(() {
    final messenger =
        TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    messenger.setMockMethodCallHandler(
      const MethodChannel('woph/speech'),
      (_) async => null,
    );
    messenger.setMockMethodCallHandler(
      const MethodChannel('woph/billing/events'),
      (_) async => null,
    );
    messenger.setMockMethodCallHandler(
      const MethodChannel('woph/billing'),
      (_) async => throw PlatformException(code: 'preview-package'),
    );
  });
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  for (final size in {
    'phone': const Size(412, 915),
    'tablet': const Size(1024, 768),
  }.entries) {
    for (final screen in [
      'home',
      'uppercase',
      'spelling',
      'pet',
      'parents',
      'auth',
      'premium',
      'choices-four',
    ]) {
      testWidgets('visual ${size.key}/$screen', (tester) async {
        SharedPreferences.setMockInitialValues({});
        final s = FamilyStore(
          data,
          await SharedPreferences.getInstance(),
          FamilyApi(),
          ReviewAudio(),
        );
        s.profile = {
          'id': 'visual-review',
          'nickname': 'Demo',
          'settings': {'language': 'en'},
        };
        s.pet.coins = 24;
        s.pet.equipped.addAll({
          'top': 'blue-shirt',
          'bottom': 'navy-shorts',
          'bag': 'ochre-backpack',
        });
        s.pet.owned.addAll(s.pet.equipped.values);
        tester.view.physicalSize = size.value;
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        if (screen == 'choices-four') {
          // A confident child gets a fourth picture as a stretch.
          s.sessions.add({
            'profileId': 'visual-review',
            'language': 'en',
            'activityId': 'listen-point',
            'status': 'completed',
            'completedAt': 1,
            'answers': [
              {'stars': 3},
              {'stars': 3},
            ],
          });
        }
        final page = switch (screen) {
          'choices-four' => LessonScreen(
            store: s,
            engine: 'listen-point',
            random: Random(4),
          ),
          'home' => HomeScreen(
            store: s,
            clock: () => DateTime(2026, 11, 28, 12),
          ),
          'uppercase' => LessonScreen(
            store: s,
            engine: 'uppercase',
            random: Random(4),
          ),
          'spelling' => LessonScreen(
            store: s,
            engine: 'spelling',
            random: Random(4),
          ),
          'pet' => PetScreen(store: s, previewScene: 'cozy-room'),
          'parents' => ParentsScreen(store: s),
          'auth' => AuthScreen(store: s),
          _ => PremiumScreen(store: s),
        };
        final boundary = GlobalKey();
        await tester.pumpWidget(
          MaterialApp(
            theme: WophDesign.theme,
            home: RepaintBoundary(key: boundary, child: page),
          ),
        );
        await tester.runAsync(
          () => Future<void>.delayed(const Duration(milliseconds: 600)),
        );
        await tester.pump(const Duration(milliseconds: 100));
        expect(tester.takeException(), isNull);
        await expectLater(
          find.byKey(boundary),
          matchesGoldenFile('goldens/${size.key}-$screen.png'),
        );
        await tester.pumpWidget(const SizedBox.shrink());
        await tester.pump();
      }, timeout: const Timeout(Duration(seconds: 45)));
    }
  }
}
