import 'dart:async';
import 'dart:convert';
import 'dart:math';
import 'package:flutter/material.dart';
import 'design.dart';
import 'services.dart';
import 'screens.dart';

/// Counts only the foreground child route, with a 45-second inactivity cutoff.
class ChildTimeGate extends StatefulWidget {
  final FamilyStore store;
  final Widget child;
  const ChildTimeGate({super.key, required this.store, required this.child});
  @override
  State<ChildTimeGate> createState() => _ChildTimeGateState();
}

class _ChildTimeGateState extends State<ChildTimeGate>
    with WidgetsBindingObserver {
  Timer? timer;
  int used = 0, ticks = 0;
  DateTime last = DateTime.now();
  bool foreground = true;
  FamilyStore get s => widget.store;
  String get day => DateTime.now().toIso8601String().substring(0, 10);
  String get key => 'screen-time:${s.profileId}';
  int get maximum =>
      (s.preferences.getInt('screen-time-minutes') ?? 30).clamp(5, 60) * 60000;
  bool get locked =>
      (s.preferences.getBool('screen-time-enabled') ?? true) && used >= maximum;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    load();
    timer = Timer.periodic(const Duration(seconds: 1), (_) => tick());
  }

  void load() {
    final data = jsonDecode(s.preferences.getString(key) ?? '{}') as Map;
    used = data['day'] == day ? (data['used'] ?? 0) : 0;
  }

  Future<void> save() =>
      s.preferences.setString(key, jsonEncode({'day': day, 'used': used}));
  void tick() {
    if (!mounted) return;
    if (ModalRoute.of(context)?.isCurrent != true || !foreground) return;
    final now = DateTime.now();
    if (now.difference(last).inSeconds < 45 && !locked) {
      used += 1000;
      s.playMilliseconds += 1000;
      ticks++;
      if (ticks % 10 == 0) save();
    }
    setState(() {});
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    foreground = state == AppLifecycleState.resumed;
    if (!foreground) {
      save();
    } else {
      last = DateTime.now();
      load();
    }
  }

  @override
  void dispose() {
    timer?.cancel();
    save();
    WidgetsBinding.instance.removeObserver(this);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!locked) {
      return Listener(
        onPointerDown: (_) => last = DateTime.now(),
        onPointerMove: (_) => last = DateTime.now(),
        child: widget.child,
      );
    }
    s.audio.setHome(false);
    return PopScope(
      canPop: false,
      child: PageFrame(
        title: s.t('Time for a little break', 'Waktunya istirahat sejenak'),
        child: ListView(
          padding: const EdgeInsets.all(24),
          children: [
            const Art('wopi-professor-v1.webp', height: 220),
            Text(
              s.t('Let’s rest our eyes.', 'Ayo istirahatkan mata.'),
              style: Theme.of(context).textTheme.headlineMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 24),
            BigAction(
              s.t('Ask a grown-up', 'Minta bantuan orang tua'),
              () async {
                if (!await parentGate(context, s) || !context.mounted) return;
                final more = await showDialog<bool>(
                  context: context,
                  builder: (context) => AlertDialog(
                    title: Text(s.t('Play-time limit', 'Batas waktu bermain')),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(context, false),
                        child: Text(s.t('Keep resting', 'Tetap istirahat')),
                      ),
                      FilledButton(
                        onPressed: () => Navigator.pop(context, true),
                        child: Text(
                          s.t('Allow 5 more minutes', 'Izinkan 5 menit lagi'),
                        ),
                      ),
                    ],
                  ),
                );
                if (more == true) {
                  setState(() => used = max(0, maximum - 300000));
                  last = DateTime.now();
                  await save();
                }
              },
            ),
          ],
        ),
      ),
    );
  }
}
