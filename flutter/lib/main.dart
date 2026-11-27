import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screens.dart';
import 'backup.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final data =
      jsonDecode(await rootBundle.loadString('assets/content.json')) as Json;
  final preferences = await SharedPreferences.getInstance();
  await FamilyBackup.recover(preferences);
  final api = FamilyApi();
  await api.initialize();
  final audio = WophAudio();
  audio.enabled = preferences.getBool('music-enabled') ?? true;
  audio.volume = (preferences.getDouble('music-volume') ?? .3).clamp(0.0, 1.0);
  await audio.initialize();
  runApp(WophApp(store: FamilyStore(data, preferences, api, audio)));
}

class WophApp extends StatelessWidget {
  final FamilyStore store;
  const WophApp({super.key, required this.store});
  @override
  Widget build(BuildContext context) => MaterialApp(
    title: 'WOPH',
    debugShowCheckedModeBanner: false,
    theme: WophDesign.theme,
    home: WelcomeScreen(store: store),
  );
}
