import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/design.dart';
import 'package:woph/domain.dart';
import 'package:woph/services.dart';
import 'package:woph/lesson.dart';

class SilentAudio implements WophAudio {
  @override
  int get speechSerial => 0;
  @override
  Future<bool> speak(String text, String language) async => true;
  @override
  Future<void> setHome(bool value) async {}
  @override
  Future<void> drum() async {}
  @override
  Future<void> stopNarration() async {}
  @override
  dynamic noSuchMethod(Invocation invocation) => super.noSuchMethod(invocation);
}

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  const engines = [
    'uppercase',
    'lowercase',
    'twins',
    'sound-hunt',
    'blending',
    'syllables',
    'syllable-read',
    'spelling',
    'reader',
    'transform',
    'sentences',
    'comprehension',
    'my-book',
    'read-picture',
    'story-first',
    'word-board',
    'tracing',
    'speech',
    'shapes',
    'digits',
    'listen-point',
    'word-endings',
  ];
  for (final language in ['en', 'id']) {
    for (final engine in engines) {
      testWidgets('$language/$engine opens with native controls', (
        tester,
      ) async {
        SharedPreferences.setMockInitialValues({});
        final store = FamilyStore(
          data,
          await SharedPreferences.getInstance(),
          FamilyApi(),
          SilentAudio(),
        );
        store.language = language;
        tester.view.physicalSize = const Size(412, 915);
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        await tester.pumpWidget(
          MaterialApp(
            theme: WophDesign.theme,
            home: LessonScreen(store: store, engine: engine),
          ),
        );
        await tester.pump();
        expect(tester.takeException(), isNull);
        expect(find.textContaining('still being migrated'), findsNothing);
        expect(find.textContaining('masih dalam proses'), findsNothing);
        await tester.pumpWidget(const SizedBox.shrink());
        await tester.pump();
      });
    }
  }
}
