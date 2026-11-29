import 'dart:math';
import 'package:flutter/material.dart';
import 'design.dart';

/// Reusable "game feel" pieces for child activities: celebration, gentle
/// error feedback, stars, chunky progress and the speaking microphone.
/// Every animation collapses to a static state when the platform asks to
/// reduce motion.

bool reduceMotion(BuildContext context) =>
    MediaQuery.maybeDisableAnimationsOf(context) ?? false;

/// One-shot confetti burst. Change [trigger] to fire again.
class ConfettiBurst extends StatefulWidget {
  final int trigger;
  const ConfettiBurst({super.key, required this.trigger});
  @override
  State<ConfettiBurst> createState() => _ConfettiBurstState();
}

class _ConfettiBurstState extends State<ConfettiBurst>
    with SingleTickerProviderStateMixin {
  late final controller = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1400),
  );
  List<_Piece> pieces = [];

  @override
  void didUpdateWidget(covariant ConfettiBurst old) {
    super.didUpdateWidget(old);
    if (widget.trigger != old.trigger && widget.trigger > 0) fire();
  }

  @override
  void initState() {
    super.initState();
    if (widget.trigger > 0) {
      WidgetsBinding.instance.addPostFrameCallback((_) => fire());
    }
  }

  void fire() {
    if (!mounted || reduceMotion(context)) return;
    final r = Random();
    pieces = List.generate(
      42,
      (_) => _Piece(
        angle: -pi / 2 + (r.nextDouble() - .5) * pi * 1.1,
        speed: .55 + r.nextDouble() * .6,
        spin: (r.nextDouble() - .5) * 12,
        color: _confettiColors[r.nextInt(_confettiColors.length)],
        size: 7 + r.nextDouble() * 8,
        round: r.nextBool(),
      ),
    );
    controller.forward(from: 0);
  }

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: AnimatedBuilder(
      animation: controller,
      builder: (_, _) => controller.isAnimating
          ? CustomPaint(
              size: Size.infinite,
              painter: _ConfettiPainter(pieces, controller.value),
            )
          : const SizedBox.expand(),
    ),
  );
}

const _confettiColors = [
  Color(0xffff8a3d),
  Color(0xffffc928),
  Color(0xff7653c7),
  Color(0xff35b6a4),
  Color(0xffff5d8f),
  Color(0xff4d9bff),
];

class _Piece {
  final double angle, speed, spin, size;
  final Color color;
  final bool round;
  _Piece({
    required this.angle,
    required this.speed,
    required this.spin,
    required this.color,
    required this.size,
    required this.round,
  });
}

class _ConfettiPainter extends CustomPainter {
  final List<_Piece> pieces;
  final double t;
  _ConfettiPainter(this.pieces, this.t);
  @override
  void paint(Canvas canvas, Size size) {
    final origin = Offset(size.width / 2, size.height * .42);
    final reach = size.shortestSide * .9;
    for (final p in pieces) {
      final d = p.speed * reach * Curves.easeOutCubic.transform(t);
      final gravity = 0.55 * reach * t * t;
      final pos = origin + Offset(cos(p.angle) * d, sin(p.angle) * d + gravity);
      final paint = Paint()..color = p.color.withValues(alpha: 1 - t * t);
      canvas.save();
      canvas.translate(pos.dx, pos.dy);
      canvas.rotate(p.spin * t);
      if (p.round) {
        canvas.drawCircle(Offset.zero, p.size / 2, paint);
      } else {
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromCenter(
              center: Offset.zero,
              width: p.size,
              height: p.size * .55,
            ),
            const Radius.circular(2),
          ),
          paint,
        );
      }
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(covariant _ConfettiPainter old) => old.t != t;
}

/// Shakes its child sideways whenever [trigger] changes (wrong answer).
class Shake extends StatefulWidget {
  final int trigger;
  final Widget child;
  const Shake({super.key, required this.trigger, required this.child});
  @override
  State<Shake> createState() => _ShakeState();
}

class _ShakeState extends State<Shake> with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 420),
  );
  @override
  void didUpdateWidget(covariant Shake old) {
    super.didUpdateWidget(old);
    if (old.trigger != widget.trigger && !reduceMotion(context)) {
      c.forward(from: 0);
    }
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => AnimatedBuilder(
    animation: c,
    builder: (_, child) => Transform.translate(
      offset: Offset(sin(c.value * pi * 6) * 10 * (1 - c.value), 0),
      child: child,
    ),
    child: widget.child,
  );
}

/// Gentle "pop in" for elements that appear after an answer.
class PopIn extends StatelessWidget {
  final Widget child;
  final int delayMs;
  const PopIn({super.key, required this.child, this.delayMs = 0});
  @override
  Widget build(BuildContext context) {
    if (reduceMotion(context)) return child;
    final total = 420 + delayMs;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: total),
      builder: (_, v, c) {
        final local = ((v * total - delayMs) / 420).clamp(0.0, 1.0);
        final s = Curves.elasticOut.transform(local);
        return Opacity(
          opacity: local.clamp(0, 1),
          child: Transform.scale(scale: .4 + .6 * s, child: c),
        );
      },
      child: child,
    );
  }
}

/// Up to three stars that pop in one after another.
class StarRow extends StatelessWidget {
  final int stars;
  final double size;

  /// Stars from this index on pop in; null shows the row without motion
  /// (for example stars the child has already seen).
  final int? animateFrom;
  const StarRow({
    super.key,
    required this.stars,
    this.size = 46,
    this.animateFrom = 0,
  });
  @override
  Widget build(BuildContext context) => Semantics(
    label: '$stars / 3',
    child: Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        for (var i = 0; i < 3; i++)
          Padding(
            padding: EdgeInsets.symmetric(horizontal: size * .08),
            child: Builder(
              builder: (context) {
                final star = Icon(
                  Icons.star_rounded,
                  size: i == 1 ? size * 1.25 : size,
                  color: i < stars
                      ? const Color(0xffffb81c)
                      : WophDesign.ink.withValues(alpha: .15),
                  shadows: i < stars
                      ? const [Shadow(color: Color(0x66ff8a00), blurRadius: 8)]
                      : null,
                );
                final from = animateFrom;
                if (from == null || i < from) return star;
                return PopIn(delayMs: 350 + 200 * (i - from), child: star);
              },
            ),
          ),
      ],
    ),
  );
}

/// Thick, friendly progress track with a star at the finish.
class ChunkyProgress extends StatelessWidget {
  final double value;
  const ChunkyProgress({super.key, required this.value});
  @override
  Widget build(BuildContext context) => Semantics(
    label: '${(value * 100).round()}%',
    child: Row(
      children: [
        Expanded(
          child: Container(
            height: 18,
            decoration: BoxDecoration(
              color: WophDesign.ink.withValues(alpha: .08),
              borderRadius: BorderRadius.circular(12),
            ),
            alignment: Alignment.centerLeft,
            child: TweenAnimationBuilder<double>(
              tween: Tween(end: value.clamp(0, 1)),
              duration: reduceMotion(context)
                  ? Duration.zero
                  : const Duration(milliseconds: 500),
              curve: Curves.easeOutBack,
              builder: (_, v, _) => FractionallySizedBox(
                widthFactor: max(v, .04),
                child: Container(
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [Color(0xffffc928), Color(0xffff8a3d)],
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  alignment: Alignment.topCenter,
                  padding: const EdgeInsets.fromLTRB(8, 3, 8, 0),
                  child: Container(
                    height: 4,
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: .45),
                      borderRadius: BorderRadius.circular(4),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        Icon(
          Icons.star_rounded,
          size: 32,
          color: value >= 1
              ? const Color(0xffffb81c)
              : WophDesign.ink.withValues(alpha: .2),
        ),
      ],
    ),
  );
}

/// Large round microphone that breathes while listening.
class MicButton extends StatefulWidget {
  final bool listening;
  final VoidCallback? onTap;
  final String label;
  const MicButton({
    super.key,
    required this.listening,
    required this.onTap,
    required this.label,
  });
  @override
  State<MicButton> createState() => _MicButtonState();
}

class _MicButtonState extends State<MicButton>
    with SingleTickerProviderStateMixin {
  late final pulse = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  );
  @override
  void didUpdateWidget(covariant MicButton old) {
    super.didUpdateWidget(old);
    sync();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    sync();
  }

  void sync() {
    if (widget.listening && !reduceMotion(context)) {
      if (!pulse.isAnimating) pulse.repeat();
    } else {
      pulse.stop();
      pulse.value = 0;
    }
  }

  @override
  void dispose() {
    pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    const size = 132.0;
    final color = widget.listening
        ? const Color(0xffff5d6c)
        : WophDesign.purple;
    return Semantics(
      button: true,
      label: widget.label,
      enabled: widget.onTap != null,
      excludeSemantics: true,
      child: GestureDetector(
        onTap: widget.onTap,
        child: SizedBox(
          width: size * 1.6,
          height: size * 1.6,
          child: AnimatedBuilder(
            animation: pulse,
            builder: (_, _) => Stack(
              alignment: Alignment.center,
              children: [
                for (final phase in [0.0, .5])
                  if (widget.listening)
                    Builder(
                      builder: (_) {
                        final v = (pulse.value + phase) % 1;
                        return Container(
                          width: size * (1 + .55 * v),
                          height: size * (1 + .55 * v),
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: color.withValues(alpha: .28 * (1 - v)),
                          ),
                        );
                      },
                    ),
                AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  width: size,
                  height: size,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: widget.onTap == null && !widget.listening
                        ? color.withValues(alpha: .4)
                        : color,
                    boxShadow: [
                      BoxShadow(
                        color: color.withValues(alpha: .45),
                        offset: const Offset(0, 8),
                        blurRadius: 0,
                      ),
                    ],
                  ),
                  child: Icon(
                    widget.listening
                        ? Icons.graphic_eq_rounded
                        : Icons.mic_rounded,
                    color: Colors.white,
                    size: 68,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// A companion character with a speech bubble — the voice of feedback.
class CompanionSays extends StatelessWidget {
  final String text;
  final String character;
  final Color tint;

  /// When set (and the character is Wopi), Wopi is animated in this mood.
  final WopiMood? mood;
  const CompanionSays({
    super.key,
    required this.text,
    this.character = 'wopi-professor-v1.webp',
    this.tint = Colors.white,
    this.mood,
  });
  @override
  Widget build(BuildContext context) => Semantics(
    liveRegion: true,
    label: text,
    excludeSemantics: true,
    child: Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      children: [
        PopIn(
          child: mood != null && character.startsWith('wopi-')
              ? LiveWopi(mood: mood!, height: 84)
              : Art(character, height: 84),
        ),
        const SizedBox(width: 8),
        Flexible(
          child: PopIn(
            delayMs: 80,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
              decoration: BoxDecoration(
                color: tint,
                borderRadius: const BorderRadius.only(
                  topLeft: Radius.circular(22),
                  topRight: Radius.circular(22),
                  bottomRight: Radius.circular(22),
                  bottomLeft: Radius.circular(6),
                ),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x1a352b49),
                    blurRadius: 12,
                    offset: Offset(0, 4),
                  ),
                ],
              ),
              child: Text(
                text,
                style: const TextStyle(
                  fontFamily: 'Fredoka',
                  fontSize: 22,
                  color: WophDesign.ink,
                ),
              ),
            ),
          ),
        ),
      ],
    ),
  );
}

/// Wopi's moods. Each maps to an approved professor expression.
enum WopiMood { idle, listen, think, cheer }

const _wopiArt = {
  WopiMood.idle: 'wopi-professor-v1.webp',
  WopiMood.listen: 'wopi-professor-listen-v1.webp',
  WopiMood.think: 'wopi-professor-think-v1.webp',
  WopiMood.cheer: 'wopi-professor-celebrate-v1.webp',
};

/// A living Wopi: breathes while idle, leans in to listen, tilts to think
/// and jumps to cheer. Static when the device asks to reduce motion.
class LiveWopi extends StatefulWidget {
  final WopiMood mood;
  final double height;
  final VoidCallback? onTap;
  final String? semanticLabel;
  const LiveWopi({
    super.key,
    this.mood = WopiMood.idle,
    this.height = 120,
    this.onTap,
    this.semanticLabel,
  });
  @override
  State<LiveWopi> createState() => _LiveWopiState();
}

class _LiveWopiState extends State<LiveWopi> with TickerProviderStateMixin {
  late final breath = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 2600),
  );
  late final jump = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 720),
  );
  bool still = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    still = reduceMotion(context);
    if (still) {
      breath.stop();
    } else if (!breath.isAnimating) {
      breath.repeat(reverse: true);
    }
  }

  @override
  void didUpdateWidget(covariant LiveWopi old) {
    super.didUpdateWidget(old);
    if (widget.mood != old.mood && !still) {
      if (widget.mood == WopiMood.cheer) jump.forward(from: 0);
    }
  }

  @override
  void dispose() {
    breath.dispose();
    jump.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final art = AnimatedSwitcher(
      duration: Duration(milliseconds: still ? 0 : 220),
      child: Art(
        _wopiArt[widget.mood]!,
        key: ValueKey(widget.mood),
        height: widget.height,
      ),
    );
    final body = still
        ? art
        : AnimatedBuilder(
            animation: Listenable.merge([breath, jump]),
            builder: (context, child) {
              final b = Curves.easeInOut.transform(breath.value);
              final j = sin(jump.value * pi) * (1 - jump.value * .3);
              final tilt = widget.mood == WopiMood.think
                  ? -.07
                  : widget.mood == WopiMood.listen
                  ? .05
                  : 0.0;
              return Transform.translate(
                offset: Offset(0, -b * 4 - j * widget.height * .18),
                child: Transform.rotate(
                  angle: tilt,
                  alignment: Alignment.bottomCenter,
                  child: Transform.scale(
                    scaleY: 1 + b * .025,
                    scaleX: 1 - b * .012,
                    alignment: Alignment.bottomCenter,
                    child: child,
                  ),
                ),
              );
            },
            child: art,
          );
    return Semantics(
      label: widget.semanticLabel ?? 'Wopi',
      button: widget.onTap != null,
      onTap: widget.onTap,
      excludeSemantics: true,
      child: GestureDetector(
        onTap: widget.onTap,
        behavior: HitTestBehavior.opaque,
        child: body,
      ),
    );
  }
}

/// A pointing hand that bobs toward its target — a wordless hint.
class HintHand extends StatefulWidget {
  final double size;
  const HintHand({super.key, this.size = 56});
  @override
  State<HintHand> createState() => _HintHandState();
}

class _HintHandState extends State<HintHand>
    with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 700),
  );
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (reduceMotion(context)) {
      c.stop();
    } else if (!c.isAnimating) {
      c.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => IgnorePointer(
    child: AnimatedBuilder(
      animation: c,
      builder: (context, child) => Transform.translate(
        offset: Offset(0, Curves.easeInOut.transform(c.value) * 12),
        child: child,
      ),
      child: Icon(
        Icons.touch_app_rounded,
        size: widget.size,
        color: const Color(0xffff9f1c),
        shadows: const [Shadow(color: Colors.white, blurRadius: 8)],
      ),
    ),
  );
}

/// Soft glowing ring used to spotlight the hinted answer.
class HintGlow extends StatefulWidget {
  final Widget child;
  final bool active;
  const HintGlow({super.key, required this.child, required this.active});
  @override
  State<HintGlow> createState() => _HintGlowState();
}

class _HintGlowState extends State<HintGlow>
    with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 900),
  );
  void sync() {
    if (widget.active && !reduceMotion(context)) {
      if (!c.isAnimating) c.repeat(reverse: true);
    } else {
      c.stop();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    sync();
  }

  @override
  void didUpdateWidget(covariant HintGlow old) {
    super.didUpdateWidget(old);
    sync();
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    if (!widget.active) return widget.child;
    return Stack(
      clipBehavior: Clip.none,
      alignment: Alignment.topCenter,
      children: [
        AnimatedBuilder(
          animation: c,
          builder: (context, child) => DecoratedBox(
            position: DecorationPosition.foreground,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(26),
              border: Border.all(
                color: const Color(
                  0xffff9f1c,
                ).withValues(alpha: .55 + c.value * .45),
                width: 5,
              ),
            ),
            child: child,
          ),
          child: widget.child,
        ),
        const Positioned(bottom: -18, right: -6, child: HintHand()),
      ],
    );
  }
}

/// Soft sun rays turning slowly behind a reward (one turn per 24 s).
/// Reserved for rare moments: finishing a lesson or a whole world.
class SunRays extends StatefulWidget {
  final Widget child;
  final double size;
  const SunRays({super.key, required this.child, this.size = 260});
  @override
  State<SunRays> createState() => _SunRaysState();
}

class _SunRaysState extends State<SunRays> with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(seconds: 24),
  );
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (reduceMotion(context)) {
      c.stop();
    } else if (!c.isAnimating) {
      c.repeat();
    }
  }

  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  // The rays fill the child's box and overflow it; the Stack takes the
  // child's size, so this works inside scrolling (unbounded) layouts.
  Widget build(BuildContext context) => Stack(
    alignment: Alignment.center,
    clipBehavior: Clip.none,
    children: [
      Positioned.fill(
        child: IgnorePointer(
          child: OverflowBox(
            minWidth: widget.size,
            minHeight: widget.size,
            maxWidth: widget.size,
            maxHeight: widget.size,
            child: RotationTransition(
              turns: c,
              child: CustomPaint(
                size: Size.square(widget.size),
                painter: _RaysPainter(),
              ),
            ),
          ),
        ),
      ),
      widget.child,
    ],
  );
}

class _RaysPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero), r = size.shortestSide / 2;
    final shader = RadialGradient(
      colors: [const Color(0xaaffd45c), const Color(0x00ffd45c)],
    ).createShader(Rect.fromCircle(center: c, radius: r));
    final paint = Paint()..shader = shader;
    const rays = 12;
    for (var i = 0; i < rays; i++) {
      final a = i * 2 * pi / rays, w = pi / rays * .55;
      canvas.drawPath(
        Path()
          ..moveTo(c.dx, c.dy)
          ..lineTo(c.dx + cos(a - w) * r, c.dy + sin(a - w) * r)
          ..lineTo(c.dx + cos(a + w) * r, c.dy + sin(a + w) * r)
          ..close(),
        paint,
      );
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// A number that counts from [from] to [value] (for coins after a lesson).
class CountUp extends StatelessWidget {
  final int value, from;
  final TextStyle? style;
  const CountUp({super.key, required this.value, int? from, this.style})
    : from = from ?? value;
  @override
  Widget build(BuildContext context) => reduceMotion(context) || from == value
      ? Text('$value', style: style)
      : TweenAnimationBuilder<double>(
          tween: Tween(begin: from.toDouble(), end: value.toDouble()),
          duration: const Duration(milliseconds: 700),
          curve: Curves.easeOutCubic,
          builder: (_, v, _) => Text('${v.round()}', style: style),
        );
}
