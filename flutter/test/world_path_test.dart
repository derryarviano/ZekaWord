import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:woph/design.dart';
import 'package:woph/domain.dart';
import 'package:woph/play_fx.dart';
import 'package:woph/services.dart';
import 'package:woph/world_path.dart';
import 'visual_review_test.dart' show ReviewAudio;

void main() {
  testWidgets('sun rays size to their child inside a scrolling list', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: ListView(
          children: const [
            Center(
              child: SunRays(
                size: 340,
                child: SizedBox(width: 120, height: 120),
              ),
            ),
            Text('below'),
          ],
        ),
      ),
    );
    await tester.pump(const Duration(milliseconds: 100));
    expect(tester.takeException(), isNull);
    expect(find.text('below'), findsOneWidget);
    expect(tester.getSize(find.byType(SunRays)), const Size(120, 120));
  });

  final data =
      jsonDecode(File('assets/content.json').readAsStringSync()) as Json;

  testWidgets('world map shows stars, Wopi at the next node and no overflow', (
    tester,
  ) async {
    SharedPreferences.setMockInitialValues({});
    final s = FamilyStore(
      data,
      await SharedPreferences.getInstance(),
      FamilyApi(),
      ReviewAudio(),
    );
    s.profile = {'id': 'map', 'nickname': 'Demo', 'settings': {}};
    final world = (data['catalog']['worlds'] as List).cast<Json>().firstWhere(
      (w) => s.access.world(w['id'] as String, false),
    );
    final first = (world['missions'] as List).first as String;
    s.sessions.add({
      'profileId': 'map',
      'language': s.language,
      'activityId': first,
      'worldId': world['id'],
      'status': 'completed',
      'completedAt': 1,
      'answers': [
        {'stars': 3},
        {'stars': 2},
      ],
    });
    for (final size in [const Size(360, 780), const Size(1024, 768)]) {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      await tester.pumpWidget(
        MaterialApp(
          theme: WophDesign.theme,
          home: WorldScreen(store: s, world: world),
        ),
      );
      await tester.pump(const Duration(milliseconds: 100));
      expect(tester.takeException(), isNull);
      expect(find.byType(StarRow), findsOneWidget);
      expect(find.byType(LiveWopi), findsOneWidget);
    }
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
    await tester.pumpWidget(const SizedBox.shrink());
  });
}
