import 'dart:ui' as ui;
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'design.dart';
import 'services.dart';

class AchievementScreen extends StatefulWidget {
  final FamilyStore store;
  const AchievementScreen({super.key, required this.store});
  @override
  State<AchievementScreen> createState() => _AchievementState();
}

class _AchievementState extends State<AchievementScreen> {
  final boundary = GlobalKey();
  bool nickname = false, busy = false;
  String message = '';
  FamilyStore get s => widget.store;
  Future<void> share() async {
    if (busy) return;
    setState(() => busy = true);
    try {
      if (kIsWeb) {
        throw StateError(
          s.t(
            'Share from the Android preview.',
            'Bagikan dari preview Android.',
          ),
        );
      }
      await WidgetsBinding.instance.endOfFrame;
      final render =
          boundary.currentContext!.findRenderObject() as RenderRepaintBoundary;
      final image = await render.toImage(pixelRatio: 2);
      final bytes = await image.toByteData(format: ui.ImageByteFormat.png);
      image.dispose();
      if (bytes == null) throw StateError('Please try again');
      await const MethodChannel(
        'woph/share',
      ).invokeMethod<void>('achievement', bytes.buffer.asUint8List());
    } catch (e) {
      if (mounted) setState(() => message = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final days = s.sessions
        .where(
          (r) => r['profileId'] == s.profileId && r['status'] == 'completed',
        )
        .map(
          (r) => DateTime.fromMillisecondsSinceEpoch(
            (r['completedAt'] ?? r['startedAt'] ?? 0) as int,
          ).toIso8601String().substring(0, 10),
        )
        .toSet()
        .length;
    return PageFrame(
      adult: true,
      title: s.t('A little discovery', 'Penemuan kecil'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 360),
              child: RepaintBoundary(
                key: boundary,
                child: Container(
                  color: WophDesign.cream,
                  padding: const EdgeInsets.all(24),
                  child: Column(
                    children: [
                      Text(
                        days >= 3
                            ? s.t(
                                'Three Little Discoveries',
                                'Tiga Penemuan Kecil',
                              )
                            : s.t('I gave it a go!', 'Aku sudah mencoba!'),
                        style: Theme.of(context).textTheme.headlineMedium,
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 16),
                      const Art('wopi-professor-v1.webp', height: 220),
                      const SizedBox(height: 16),
                      if (nickname)
                        Text(
                          s.nickname,
                          style: Theme.of(context).textTheme.titleLarge,
                        ),
                      Text(
                        s.t(
                          'I listened, practised and discovered.',
                          'Aku mendengar, berlatih, dan menemukan.',
                        ),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 24),
                      const Art('woph-logotype.svg', height: 54),
                    ],
                  ),
                ),
              ),
            ),
          ),
          const SizedBox(height: 20),
          CheckboxListTile(
            value: nickname,
            onChanged: busy
                ? null
                : (value) => setState(() => nickname = value ?? false),
            title: Text(
              s.t(
                'Include nickname (optional)',
                'Sertakan nama panggilan (opsional)',
              ),
            ),
          ),
          Text(
            s.t(
              'No child photo. You choose where to share this card.',
              'Tanpa foto anak. Anda menentukan tempat membagikan kartu ini.',
            ),
          ),
          if (message.isNotEmpty) Text(message),
          BigAction(
            s.t('Choose where to share', 'Pilih tempat membagikan'),
            busy ? null : share,
          ),
        ],
      ),
    );
  }
}
