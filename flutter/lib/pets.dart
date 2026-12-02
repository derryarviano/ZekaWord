import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screen_time.dart';
import 'screens.dart';
import 'pet_sprite.dart';

class PetScreen extends StatefulWidget {
  final FamilyStore store;
  final String? previewScene;
  const PetScreen({super.key, required this.store, this.previewScene});
  @override
  State<PetScreen> createState() => _PetScreenState();
}

class _PetScreenState extends State<PetScreen> {
  FamilyStore get s => widget.store;
  late final String scene;
  Timer? timer, blinkEnd;
  bool blink = false, eating = false;
  final stage = GlobalKey();
  final brush = _BrushTracker();
  @override
  void initState() {
    super.initState();
    scene =
        widget.previewScene ??
        ['cozy-room', 'sunny-garden', 'picnic-park'][Random().nextInt(3)];
    final level =
        ((DateTime.now().millisecondsSinceEpoch - s.pet.lastBrushedAt) ~/
                21600000)
            .clamp(0, 3);
    if (s.pet.dirt.every((v) => v == 0) && level > 0) {
      for (var i = 0; i < level; i++) {
        s.pet.dirt[i] = 4;
      }
      s.save();
    }
    timer = Timer.periodic(const Duration(seconds: 2), (_) {
      if (!mounted) return;
      setState(() {
        blink = true;
        if (s.pet.sleeping) s.pet.stamina = min(100, s.pet.stamina + 4);
      });
      blinkEnd?.cancel();
      blinkEnd = Timer(const Duration(milliseconds: 160), () {
        if (mounted) setState(() => blink = false);
      });
      if (s.pet.sleeping) s.save();
    });
  }

  @override
  void dispose() {
    timer?.cancel();
    blinkEnd?.cancel();
    super.dispose();
  }

  Offset? point(Offset global) {
    final box = stage.currentContext?.findRenderObject() as RenderBox?;
    if (box == null) return null;
    final p = box.globalToLocal(global);
    return Offset(p.dx / box.size.width * 512, p.dy / box.size.height * 768);
  }

  void feed(Offset global) {
    final p = point(global);
    if (p == null ||
        pow((p.dx - 312) / 96, 2) + pow((p.dy - 256) / 88, 2) > 1 ||
        !s.pet.feed()) {
      return;
    }
    setState(() => eating = true);
    s.save();
    Future.delayed(const Duration(seconds: 2), () {
      if (mounted) setState(() => eating = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final p = s.pet, items = (s.data['wardrobe'] as List).cast<Json>();
    return ChildTimeGate(
      store: s,
      child: PageFrame(
        title: p.name,
        actions: [
          IconButton(
            tooltip: s.t('Rename pet', 'Ganti nama hewan'),
            icon: const WophIcon(Icons.edit_rounded),
            onPressed: () async {
              final c = TextEditingController(text: p.name);
              final value = await showDialog<String>(
                context: context,
                builder: (context) => AlertDialog(
                  title: Text(s.t('Pet name', 'Nama hewan')),
                  content: TextField(controller: c, maxLength: 20),
                  actions: [
                    TextButton(
                      onPressed: () => Navigator.pop(context, c.text.trim()),
                      child: Text(s.t('Save', 'Simpan')),
                    ),
                  ],
                ),
              );
              c.dispose();
              if (value != null && value.isNotEmpty) {
                setState(() => p.name = value);
                s.save();
              }
            },
          ),
        ],
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Row(
              children: [
                Expanded(
                  child: Column(
                    children: [
                      Text(s.t('Tummy', 'Kenyang')),
                      LinearProgressIndicator(value: p.fullness / 100),
                    ],
                  ),
                ),
                const SizedBox(width: 20),
                Expanded(
                  child: Column(
                    children: [
                      Text(s.t('Energy', 'Energi')),
                      LinearProgressIndicator(value: p.stamina / 100),
                    ],
                  ),
                ),
                const SizedBox(width: 20),
                Text(
                  '${p.coins}',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ],
            ),
            const SizedBox(height: 16),
            ClipRRect(
              borderRadius: BorderRadius.circular(28),
              child: AspectRatio(
                aspectRatio: .9,
                child: LayoutBuilder(
                  builder: (context, c) {
                    final width = min(
                          c.maxWidth * .8,
                          c.maxHeight * .92 * 512 / 768,
                        ),
                        height = width * 768 / 512;
                    return Stack(
                      fit: StackFit.expand,
                      children: [
                        Art('pet-2d/scenes/$scene.webp', fit: BoxFit.cover),
                        if (p.sleeping)
                          const ColoredBox(color: Color(0x99171b49)),
                        Align(
                          alignment: Alignment.bottomCenter,
                          child: SizedBox(
                            key: stage,
                            width: width,
                            height: height,
                            child: DragTarget<String>(
                              onWillAcceptWithDetails: (d) =>
                                  !p.sleeping &&
                                  (d.data == 'brush'
                                      ? s.premium
                                      : p.coins >= 2 && p.fullness < 100),
                              onMove: (d) {
                                if (d.data != 'brush' ||
                                    !s.premium ||
                                    p.sleeping) {
                                  return;
                                }
                                final value = point(d.offset);
                                if (value != null) {
                                  final spot = brush.move(
                                    value,
                                    p.equipped.containsKey('head'),
                                  );
                                  if (spot != null &&
                                      p.brush(spot, s.premium)) {
                                    setState(() {});
                                    s.save();
                                  }
                                }
                              },
                              onLeave: (_) => brush.reset(),
                              onAcceptWithDetails: (d) {
                                if (d.data == 'carrot') feed(d.offset);
                                brush.reset();
                              },
                              builder: (context, candidate, rejected) =>
                                  PetSprite(
                                    pet: p,
                                    catalog: items,
                                    blink: blink,
                                    eating: eating,
                                  ),
                            ),
                          ),
                        ),
                        Positioned(
                          top: 16,
                          left: 16,
                          right: 16,
                          child: Text(
                            p.sleeping
                                ? 'Zzz…'
                                : p.fullness < 40
                                ? s.t('I’m hungry', 'Aku lapar')
                                : s.t('Let’s play!', 'Ayo bermain!'),
                            textAlign: TextAlign.center,
                            style: Theme.of(context).textTheme.headlineMedium,
                          ),
                        ),
                      ],
                    );
                  },
                ),
              ),
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceEvenly,
              children: [
                _Tool(
                  asset: 'carrot.webp',
                  label: s.t('Carrot · 2 coins', 'Wortel · 2 koin'),
                  data: 'carrot',
                  enabled: p.coins >= 2 && !p.sleeping && p.fullness < 100,
                  caption: '2',
                  onTap: () {
                    final line = p.coins < 2
                        ? s.t(
                            'A carrot costs 2 coins. Play a game to earn coins!',
                            'Wortel butuh 2 koin. Main dulu untuk dapat koin, ya!',
                          )
                        : p.fullness >= 100
                        ? s.t('Pip is full now!', 'Pip sudah kenyang!')
                        : s.t(
                            'Drag the carrot to Pip!',
                            'Seret wortelnya ke Pip!',
                          );
                    notice(context, line);
                    s.audio.speak(line, s.language);
                  },
                ),
                _Tool(
                  asset: 'brush-v1.webp',
                  label: s.t('Brush · Premium', 'Sikat · Premium'),
                  data: 'brush',
                  enabled: s.premium && !p.sleeping,
                ),
                Semantics(
                  button: true,
                  label: p.sleeping
                      ? s.t('Wake up', 'Bangun')
                      : s.t('Sleep', 'Tidur'),
                  child: InkWell(
                    onTap: () {
                      setState(() => p.sleeping = !p.sleeping);
                      s.save();
                    },
                    child: Art(
                      'pet-2d/controls/${p.sleeping ? 'wake' : 'sleep'}.webp',
                      width: 80,
                      height: 80,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 24),
            Text(
              s.t('Wardrobe', 'Lemari pakaian'),
              style: Theme.of(context).textTheme.headlineMedium,
            ),
            Wrap(
              spacing: 12,
              runSpacing: 16,
              children: items
                  .map(
                    (item) => SizedBox(
                      width: 104,
                      child: InkWell(
                        onTap: () {
                          if (!s.premium) {
                            notice(
                              context,
                              s.t(
                                'Outfits are part of Family Premium.',
                                'Pakaian termasuk Premium Keluarga.',
                              ),
                            );
                            return;
                          }
                          setState(() {
                            if (p.owned.contains(item['id'])) {
                              p.wear(item, true);
                            } else if (p.buy(item, true)) {
                              p.wear(item, true);
                            } else {
                              notice(
                                context,
                                s.t(
                                  'Earn more coins by playing.',
                                  'Kumpulkan koin dengan bermain.',
                                ),
                              );
                            }
                          });
                          s.save();
                        },
                        child: Column(
                          children: [
                            Art(item['image'], height: 104),
                            Text(
                              item['name'][s.language],
                              textAlign: TextAlign.center,
                            ),
                            Text(
                              p.owned.contains(item['id'])
                                  ? s.t('Wear', 'Pakai')
                                  : '${item['coins']}',
                            ),
                          ],
                        ),
                      ),
                    ),
                  )
                  .toList(),
            ),
          ],
        ),
      ),
    );
  }
}

class _Tool extends StatelessWidget {
  final String asset, label, data;
  final bool enabled;

  /// Short caption under the tool, such as its price.
  final String? caption;

  /// Tapping (instead of dragging) explains what to do or what is missing.
  final VoidCallback? onTap;
  const _Tool({
    required this.asset,
    required this.label,
    required this.data,
    required this.enabled,
    this.caption,
    this.onTap,
  });
  @override
  Widget build(BuildContext context) => Semantics(
    label: label,
    enabled: enabled,
    child: GestureDetector(
      onTap: onTap,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Draggable<String>(
            data: data,
            maxSimultaneousDrags: enabled ? 1 : 0,
            onDragEnd: (_) {},
            feedback: Material(
              color: Colors.transparent,
              child: Art('pet-2d/controls/$asset', width: 80, height: 80),
            ),
            child: Opacity(
              opacity: enabled ? 1 : .4,
              child: Art('pet-2d/controls/$asset', width: 80, height: 80),
            ),
          ),
          if (caption != null)
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.monetization_on_rounded,
                  size: 18,
                  color: Color(0xffe9a100),
                ),
                const SizedBox(width: 2),
                Text(
                  caption!,
                  style: const TextStyle(fontFamily: 'Fredoka', fontSize: 16),
                ),
              ],
            ),
        ],
      ),
    ),
  );
}

class _BrushTracker {
  Offset? last, direction;
  double distance = 0;
  bool locked = false;
  int? spot;
  void reset() {
    last = null;
    direction = null;
    distance = 0;
    locked = false;
    spot = null;
  }

  int? move(Offset p, bool covered) {
    final centers = [
      const Offset(157, 275),
      const Offset(190, 424),
      covered ? const Offset(420, 270) : const Offset(130, 75),
    ];
    final found = centers.indexWhere((c) => (p - c).distance < 65);
    if (found < 0) {
      reset();
      return null;
    }
    if (spot != found) {
      reset();
      spot = found;
      last = p;
      return null;
    }
    final delta = p - last!;
    if (delta.distance < 5) return null;
    if (delta.distance > 160) {
      last = p;
      distance = 0;
      return null;
    }
    final unit = delta / delta.distance;
    if (direction != null &&
        unit.dx * direction!.dx + unit.dy * direction!.dy < -.35) {
      locked = false;
      distance = 0;
    }
    int? result;
    if (!locked) {
      distance += delta.distance;
      if (distance >= 28) {
        locked = true;
        distance = 0;
        result = found;
      }
    }
    direction = unit;
    last = p;
    return result;
  }
}
