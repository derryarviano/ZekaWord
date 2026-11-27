import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/account.dart';
import 'package:woph/design.dart';
import 'package:woph/domain.dart';
import 'package:woph/services.dart';
import 'engine_widget_test.dart' show SilentAudio;

void main() {
  testWidgets(
    'email and password retain focus through keyboard/inset changes',
    (tester) async {
      SharedPreferences.setMockInitialValues({});
      final data =
          jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
      final store = FamilyStore(
        data,
        await SharedPreferences.getInstance(),
        FamilyApi(),
        SilentAudio(),
      );
      tester.view.physicalSize = const Size(412, 915);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.resetPhysicalSize);
      addTearDown(tester.view.resetDevicePixelRatio);
      addTearDown(tester.view.resetViewInsets);
      await tester.pumpWidget(
        MaterialApp(
          theme: WophDesign.theme,
          home: AuthScreen(store: store),
        ),
      );
      final inputs = find.byType(EditableText);
      await tester.tap(inputs.first);
      await tester.enterText(inputs.first, 'tester@example.com');
      for (final bottom in [320.0, 340.0, 325.0]) {
        tester.view.viewInsets = FakeViewPadding(bottom: bottom);
        await tester.pump();
        expect(
          tester.widget<EditableText>(inputs.first).focusNode.hasFocus,
          true,
        );
        expect(
          tester.widget<EditableText>(inputs.first).controller.text,
          'tester@example.com',
        );
      }
      await tester.ensureVisible(inputs.at(1));
      await tester.tap(inputs.at(1));
      await tester.enterText(inputs.at(1), 'synthetic-pass-123');
      for (final bottom in [340.0, 325.0, 360.0]) {
        tester.view.viewInsets = FakeViewPadding(bottom: bottom);
        await tester.pump();
        expect(
          tester.widget<EditableText>(inputs.at(1)).focusNode.hasFocus,
          true,
        );
        expect(
          tester.widget<EditableText>(inputs.at(1)).controller.text,
          'synthetic-pass-123',
        );
      }
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox.shrink());
    },
  );
}
