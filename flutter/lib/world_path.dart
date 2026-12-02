import 'dart:math';
import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';
import 'lesson.dart';
import 'play_fx.dart';
import 'premium.dart';
import 'progress.dart';
import 'rewards.dart' show askGrownUp;
import 'screens.dart' show activityArt, parentGate;
import 'services.dart';

/// A world as a map: a winding road through one picture node per mission,
/// gold where the child has already walked, Wopi standing at the next node
/// and a trophy at the end. Every node stays tappable.
///
/// Coming back from a lesson, newly earned stars pop in one by one and Wopi
/// hops along the road to the next node. Under reduce-motion everything is
/// shown in its final state.
class WorldScreen extends StatefulWidget {
  final FamilyStore store;
  final Json world;
  const WorldScreen({super.key, required this.store, required this.world});
  @override
  State<WorldScreen> createState() => _WorldState();
}

class _WorldState extends State<WorldScreen> {
  FamilyStore get store => widget.store;
  Json get world => widget.world;

  /// Stars as last shown, so only stars earned since then celebrate.
  late List<int> shown = Progress.worldStars(store, world);

  Future<void> play(String id, bool open) async {
    if (!open) {
      // Child asks for a grown-up; the grown-up passes the gate and lands
      // on the Premium page rather than back on the map.
      if (await askGrownUp(context, store) &&
          mounted &&
          await parentGate(context, store) &&
          mounted) {
        await Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => PremiumScreen(store: store)),
        );
      }
      return;
    }
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) =>
            LessonScreen(store: store, engine: id, world: world['id']),
      ),
    );
    if (!mounted) return;
    final now = Progress.worldStars(store, world);
    final fresh = [
      for (var i = 0; i < now.length; i++)
        if (now[i] > shown[i]) i,
    ];
    setState(() => celebrate = {for (final i in fresh) i: shown[i]});
    shown = now;
    if (fresh.isNotEmpty && !reduceMotion(context)) {
      // One soft pop per new star, in step with the star animation.
      final gained = fresh.fold<int>(0, (n, i) => n + now[i] - celebrate[i]!);
      for (var k = 0; k < gained; k++) {
        Future<void>.delayed(Duration(milliseconds: 350 + 200 * k), () {
          if (mounted) store.audio.sfx('star-pop');
        });
      }
    }
  }

  /// Node index → stars it had before this visit's celebration.
  Map<int, int> celebrate = {};

  @override
  Widget build(BuildContext context) {
    final missions = (world['missions'] as List).cast<String>();
    final stars = Progress.worldStars(store, world);
    final current = Progress.currentIndex(stars);
    final open = store.access.world(world['id'], store.premium);
    final names = {
      for (final e in store.data['catalog']['engines'] as List)
        e['id']: e['name'][store.language],
    };
    return PageFrame(
      title: world['name'][store.language],
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 40),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(32),
            child: Art('worlds/${world['id']}-3d-v1.webp', height: 170),
          ),
          const SizedBox(height: 10),
          // Pre-readers navigate by pictures: tap the line to hear it.
          InkWell(
            borderRadius: BorderRadius.circular(20),
            onTap: () => store.audio.speak(
              world['line'][store.language],
              store.language,
            ),
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: Row(
                children: [
                  const WophIcon(Icons.volume_up_rounded, size: 34),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      world['line'][store.language],
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 8),
          LayoutBuilder(
            builder: (context, c) => _PathMap(
              width: min(c.maxWidth, 520),
              count: missions.length,
              current: open ? current : -1,
              nodeBuilder: (i) => _PathNode(
                art: activityArt(missions[i]),
                label: '${names[missions[i]] ?? missions[i]}',
                stars: stars[i],
                fromStars: celebrate[i],
                current: i == current && open,
                locked: !open,
                store: store,
                onTap: () => play(missions[i], open),
              ),
              gift: _WorldGift(
                store: store,
                done: current >= missions.length,
                stars: stars.fold<int>(0, (a, b) => a + b),
                max: missions.length * 3,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Lays nodes out on a zig-zag and paints the road between them.
class _PathMap extends StatelessWidget {
  final double width;
  final int count, current;
  final Widget Function(int) nodeBuilder;
  final Widget gift;
  const _PathMap({
    required this.width,
    required this.count,
    required this.current,
    required this.nodeBuilder,
    required this.gift,
  });

  static const row = 176.0, top = 84.0, lanes = [0.0, -.3, 0.0, .3];

  Offset center(int i) =>
      Offset(width / 2 + lanes[i % 4] * width, top + i * row);

  @override
  Widget build(BuildContext context) {
    final points = [for (var i = 0; i <= count; i++) center(i)];
    final height = top + count * row + 110;
    final still = reduceMotion(context);
    final wopiAt = current >= 0 && current < count ? current : null;
    // Wopi stands on the side of the node with more room.
    Offset? wopi;
    if (wopiAt != null) {
      final p = points[wopiAt];
      wopi = Offset(lanes[wopiAt % 4] > 0 ? p.dx - 138 : p.dx + 58, p.dy - 70);
    }
    return Center(
      child: SizedBox(
        width: width,
        height: height,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Positioned.fill(
              child: CustomPaint(
                painter: _RoadPainter(
                  points,
                  walked: current < 0 ? 0 : current,
                ),
              ),
            ),
            for (var i = 0; i < count; i++)
              Positioned(
                left: points[i].dx - 75,
                top: points[i].dy - 62,
                width: 150,
                child: nodeBuilder(i),
              ),
            Positioned(
              left: points[count].dx - 75,
              top: points[count].dy - 55,
              width: 150,
              child: gift,
            ),
            if (wopi != null)
              AnimatedPositioned(
                duration: still
                    ? Duration.zero
                    : const Duration(milliseconds: 900),
                curve: Curves.easeInOutCubic,
                left: wopi.dx,
                top: wopi.dy,
                child: _Hop(
                  key: ValueKey(wopiAt),
                  enabled: !still,
                  child: const IgnorePointer(child: LiveWopi(height: 88)),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

/// A small arc while Wopi travels to a new node (900 ms, matching the move).
class _Hop extends StatelessWidget {
  final Widget child;
  final bool enabled;
  const _Hop({super.key, required this.child, required this.enabled});
  @override
  Widget build(BuildContext context) => !enabled
      ? child
      : TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: 1),
          duration: const Duration(milliseconds: 900),
          builder: (_, t, c) => Transform.translate(
            offset: Offset(0, -sin(t * pi) * 46),
            child: c,
          ),
          child: child,
        );
}

/// Sandy road with a dashed centre line; the walked part is gold.
class _RoadPainter extends CustomPainter {
  final List<Offset> points;
  final int walked;
  _RoadPainter(this.points, {required this.walked});

  Path road(int upTo) {
    final path = Path()..moveTo(points.first.dx, points.first.dy);
    for (var i = 1; i <= upTo && i < points.length; i++) {
      final a = points[i - 1], b = points[i], midY = (a.dy + b.dy) / 2;
      path.cubicTo(a.dx, midY, b.dx, midY, b.dx, b.dy);
    }
    return path;
  }

  Paint stroke(Color color, double width) => Paint()
    ..color = color
    ..style = PaintingStyle.stroke
    ..strokeWidth = width
    ..strokeCap = StrokeCap.round;

  @override
  void paint(Canvas canvas, Size size) {
    final all = road(points.length - 1);
    canvas.drawPath(all, stroke(const Color(0xffe6d6b3), 52));
    canvas.drawPath(all, stroke(const Color(0xfff6ead0), 42));
    if (walked > 0) {
      final done = road(walked);
      canvas.drawPath(done, stroke(const Color(0xfff2c14e), 52));
      canvas.drawPath(done, stroke(const Color(0xffffdf7e), 42));
    }
    final dash = stroke(Colors.white.withValues(alpha: .85), 6);
    for (final metric in all.computeMetrics()) {
      for (var d = 0.0; d < metric.length; d += 34) {
        canvas.drawPath(
          metric.extractPath(d, min(d + 16, metric.length)),
          dash,
        );
      }
    }
  }

  @override
  bool shouldRepaint(covariant _RoadPainter old) =>
      old.walked != walked || old.points.length != points.length;
}

/// A chunky 3D button: a coloured face on a darker base that presses down.
class _PathNode extends StatefulWidget {
  final String art, label;
  final int stars;
  final int? fromStars;
  final bool current, locked;
  final FamilyStore store;
  final VoidCallback onTap;
  const _PathNode({
    required this.art,
    required this.label,
    required this.stars,
    required this.fromStars,
    required this.current,
    required this.locked,
    required this.store,
    required this.onTap,
  });
  @override
  State<_PathNode> createState() => _PathNodeState();
}

class _PathNodeState extends State<_PathNode> {
  bool down = false;

  @override
  Widget build(BuildContext context) {
    final done = widget.stars > 0, s = widget.store;
    final (face, rim) = done
        ? (const Color(0xff4cc9b5), const Color(0xff2a9a88))
        : widget.current
        ? (const Color(0xffffb534), const Color(0xffdd8a12))
        : (const Color(0xfff1ecf8), const Color(0xffd6cde5));
    final size = widget.current ? 112.0 : 100.0;
    final depth = down ? 2.0 : 8.0;
    final still = reduceMotion(context);
    Widget node = Semantics(
      button: true,
      label: [
        widget.label,
        if (done) s.t('${widget.stars} stars', '${widget.stars} bintang'),
        if (widget.current) s.t('play next', 'main berikutnya'),
        if (widget.locked) 'Premium',
      ].join(' · '),
      excludeSemantics: true,
      child: GestureDetector(
        onTapDown: (_) => setState(() => down = true),
        onTapCancel: () => setState(() => down = false),
        onTapUp: (_) => setState(() => down = false),
        onTap: widget.onTap,
        child: SizedBox(
          width: size,
          height: size + 8,
          child: Stack(
            clipBehavior: Clip.none,
            children: [
              Positioned(
                top: 8,
                left: 0,
                right: 0,
                child: Container(
                  height: size,
                  decoration: BoxDecoration(color: rim, shape: BoxShape.circle),
                ),
              ),
              AnimatedPositioned(
                duration: Duration(milliseconds: still ? 0 : 90),
                curve: Curves.easeOut,
                top: 8 - depth,
                left: 0,
                right: 0,
                child: Container(
                  height: size,
                  padding: EdgeInsets.all(size * .16),
                  decoration: BoxDecoration(
                    color: face,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: Colors.white.withValues(alpha: .7),
                      width: 4,
                    ),
                  ),
                  child: Container(
                    decoration: const BoxDecoration(
                      color: Colors.white,
                      shape: BoxShape.circle,
                    ),
                    padding: EdgeInsets.all(size * .07),
                    child: Opacity(
                      opacity: done || widget.current ? 1 : .6,
                      child: Art(widget.art),
                    ),
                  ),
                ),
              ),
              if (widget.locked)
                const Positioned(
                  right: -4,
                  bottom: 0,
                  child: WophIcon(Icons.lock_rounded, size: 30),
                ),
            ],
          ),
        ),
      ),
    );
    if (widget.current && !still) node = _Pulse(child: node);
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        node,
        const SizedBox(height: 6),
        if (done)
          StarRow(stars: widget.stars, size: 26, animateFrom: widget.fromStars)
        else
          Text(
            widget.label,
            maxLines: 2,
            textAlign: TextAlign.center,
            style: const TextStyle(fontFamily: 'Fredoka', fontSize: 16),
          ),
      ],
    );
  }
}

class _Pulse extends StatefulWidget {
  final Widget child;
  const _Pulse({required this.child});
  @override
  State<_Pulse> createState() => _PulseState();
}

class _PulseState extends State<_Pulse> with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  )..repeat(reverse: true);
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ScaleTransition(
    scale: Tween(
      begin: 1.0,
      end: 1.05,
    ).animate(CurvedAnimation(parent: c, curve: Curves.easeInOut)),
    child: widget.child,
  );
}

class _WorldGift extends StatelessWidget {
  final FamilyStore store;
  final bool done;
  final int stars, max;
  const _WorldGift({
    required this.store,
    required this.done,
    required this.stars,
    required this.max,
  });
  @override
  Widget build(BuildContext context) {
    final badge = Container(
      width: 104,
      height: 104,
      decoration: BoxDecoration(
        color: done ? const Color(0xffffe9a8) : Colors.white,
        shape: BoxShape.circle,
        boxShadow: const [
          BoxShadow(
            color: Color(0x22352b49),
            blurRadius: 10,
            offset: Offset(0, 6),
          ),
        ],
      ),
      child: Icon(
        done ? Icons.emoji_events_rounded : Icons.card_giftcard_rounded,
        size: 60,
        color: done
            ? const Color(0xffe9a100)
            : WophDesign.ink.withValues(alpha: .35),
      ),
    );
    return Semantics(
      label: done
          ? store.t('World complete', 'Dunia selesai')
          : store.t('$stars of $max stars', '$stars dari $max bintang'),
      excludeSemantics: true,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          done ? SunRays(child: badge) : badge,
          const SizedBox(height: 6),
          FittedBox(
            fit: BoxFit.scaleDown,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const Icon(
                  Icons.star_rounded,
                  color: Color(0xffffc533),
                  size: 28,
                ),
                Text(
                  '$stars / $max',
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
