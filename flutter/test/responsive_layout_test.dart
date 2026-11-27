import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/domain.dart';
import 'package:woph/design.dart';
import 'package:woph/services.dart';
import 'package:woph/screens.dart';
import 'package:woph/parent_settings.dart';
import 'visual_review_test.dart' show ReviewAudio;

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  for (final language in ['en', 'id']) {
    for (final scale in [1.0, 1.6]) {
      for (final page in ['home', 'settings']) {
        testWidgets('$page/$language text scale $scale remains in bounds', (
          tester,
        ) async {
          SharedPreferences.setMockInitialValues({});
          final s = FamilyStore(
            data,
            await SharedPreferences.getInstance(),
            FamilyApi(),
            ReviewAudio(),
          );
          s.profile = {
            'id': 'responsive-demo',
            'nickname': 'DemoNicknameWithThirtyLetters',
            'settings': {'language': language},
          };
          s.language = language;
          tester.view.physicalSize = const Size(360, 780);
          tester.view.devicePixelRatio = 1;
          addTearDown(tester.view.resetPhysicalSize);
          addTearDown(tester.view.resetDevicePixelRatio);
          TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger
              .setMockMethodCallHandler(
                const MethodChannel('woph/speech'),
                (_) async => null,
              );
          await tester.pumpWidget(
            MaterialApp(
              theme: WophDesign.theme,
              builder: (context, child) => MediaQuery(
                data: MediaQuery.of(
                  context,
                ).copyWith(textScaler: TextScaler.linear(scale)),
                child: child!,
              ),
              home: page == 'home'
                  ? HomeScreen(store: s)
                  : ParentSettings(store: s),
            ),
          );
          await tester.pump();
          expect(tester.takeException(), isNull);
          if (page == 'home') {
            await tester.drag(
              find.byType(CustomScrollView),
              const Offset(0, -620),
            );
            await tester.pump();
            expect(tester.takeException(), isNull);
          }
          await tester.pumpWidget(const SizedBox.shrink());
          await tester.pump();
        }, timeout: const Timeout(Duration(seconds: 30)));
      }
    }
  }
}
