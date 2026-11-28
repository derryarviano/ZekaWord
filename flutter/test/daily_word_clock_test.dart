import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/domain.dart';
import 'package:woph/design.dart';
import 'package:woph/screens.dart';
import 'package:woph/services.dart';
import 'visual_review_test.dart' show ReviewAudio;

void main() {
  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;
  for (final language in ['en', 'id']) {
    testWidgets('daily word follows injected calendar in $language', (
      tester,
    ) async {
      SharedPreferences.setMockInitialValues({});
      final store = FamilyStore(
        data,
        await SharedPreferences.getInstance(),
        FamilyApi(),
        ReviewAudio(),
      );
      store.language = language;
      store.profile = {
        'id': 'clock-demo',
        'nickname': 'Demo',
        'settings': {'language': language},
      };
      final bank = data['spelling'][language] as List;
      for (final date in [
        DateTime(2026, 11, 28, 12),
        DateTime(2026, 11, 29, 12),
        DateTime(2027, 1, 1, 12),
      ]) {
        await tester.pumpWidget(
          MaterialApp(
            theme: WophDesign.theme,
            home: HomeScreen(
              key: ValueKey(date),
              store: store,
              clock: () => date,
            ),
          ),
        );
        await tester.pump();
        final expected =
            bank[date.difference(DateTime(2026)).inDays % bank.length]['word'];
        expect(find.text(expected), findsOneWidget);
        expect(tester.takeException(), isNull);
      }
      await tester.pumpWidget(const SizedBox.shrink());
    });
  }
}
