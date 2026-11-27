import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';

/// Same 512x768 registration, masks, depths and bag fitting as wardrobe-2d.js.
class PetSprite extends StatelessWidget {
  final PetState pet;
  final List<Json> catalog;
  final bool blink, eating;
  const PetSprite({
    super.key,
    required this.pet,
    required this.catalog,
    this.blink = false,
    this.eating = false,
  });
  @override
  Widget build(BuildContext context) {
    const order = {
      'bottom': 10,
      'outfit': 20,
      'top': 30,
      'neck': 40,
      'bag': 50,
      'bag-charm': 60,
      'head': 70,
      'face': 80,
    };
    const backpacks = {'ochre-backpack', 'coral-backpack', 'pink-backpack'};
    final selected = pet.equipped.values
        .map((id) => catalog.where((r) => r['id'] == id).firstOrNull)
        .whereType<Json>()
        .toList();
    final parts = <Json>[];
    Json fit(String? id) => backpacks.contains(id)
        ? {'scale': .86, 'x': -42.0, 'y': -48.0, 'ox': 130.0, 'oy': 500.0}
        : {'scale': .75, 'x': 0.0, 'y': 0.0, 'ox': 400.0, 'oy': 350.0};
    for (final item in selected) {
      final worn = item['worn'] as Json, slot = item['slot'];
      if (slot == 'bag' && backpacks.contains(item['id'])) {
        parts.add({'src': worn['front'], 'depth': -10, 'fit': fit(item['id'])});
        parts.add({
          'src': 'pet-2d/wardrobe/worn/${item['id']}-straps-v5.svg',
          'depth': 36,
        });
        continue;
      }
      final placement = slot == 'bag'
          ? fit(item['id'])
          : slot == 'bag-charm'
          ? fit(pet.equipped['bag'])
          : null;
      if (worn['back'] != null) {
        parts.add({'src': worn['back'], 'depth': 35, 'fit': placement});
      }
      parts.add({'src': worn['front'], 'depth': order[slot], 'fit': placement});
      if (worn['arms'] != null) parts.add({'src': worn['arms'], 'depth': 44});
    }
    parts.sort((a, b) => (a['depth'] as int).compareTo(b['depth'] as int));
    Widget draw(Json p) {
      final image = Art(p['src'], width: 512, height: 768, fit: BoxFit.fill),
          f = p['fit'] as Json?;
      if (f == null) return image;
      return Transform(
        transform: Matrix4.identity()
          ..translateByDouble(f['x'], f['y'], 0, 1)
          ..translateByDouble(f['ox'], f['oy'], 0, 1)
          ..scaleByDouble(f['scale'], f['scale'], 1, 1)
          ..translateByDouble(-f['ox'], -f['oy'], 0, 1),
        child: image,
      );
    }

    final feet = selected.any((i) => i['worn']['integratedFeet'] == true),
        paws = selected.any((i) => i['worn']['integratedPaws'] == true);
    const base = Art(
      'pet-2d/hamster-base-registered-v2.webp',
      width: 512,
      height: 768,
      fit: BoxFit.fill,
    );
    return FittedBox(
      fit: BoxFit.contain,
      child: SizedBox(
        width: 512,
        height: 768,
        child: Stack(
          fit: StackFit.expand,
          children: [
            ...parts.where((p) => p['depth'] < 0).map(draw),
            if (feet)
              ShaderMask(
                shaderCallback: (r) => const LinearGradient(
                  begin: Alignment.topCenter,
                  end: Alignment.bottomCenter,
                  colors: [
                    Colors.white,
                    Colors.white,
                    Colors.transparent,
                    Colors.transparent,
                  ],
                  stops: [0, 680 / 768, 700 / 768, 1],
                ).createShader(r),
                blendMode: BlendMode.dstIn,
                child: base,
              )
            else
              base,
            ...parts.where((p) => p['depth'] >= 0 && p['depth'] < 45).map(draw),
            if (!paws && parts.any((p) => p['depth'] == 36))
              const Art('pet-2d/wardrobe/paws-front.webp', fit: BoxFit.fill),
            ClipPath(clipper: _HeadClipper(), child: base),
            if (pet.sleeping)
              const Art('pet-2d/hamster-sleep-v2.webp', fit: BoxFit.fill)
            else if (eating)
              const Art('pet-2d/hamster-eat-open-v2.webp', fit: BoxFit.fill)
            else if (blink)
              const Art('pet-2d/hamster-blink-v2.webp', fit: BoxFit.fill),
            IgnorePointer(
              child: CustomPaint(
                painter: _DustPainter(
                  pet.dirt,
                  pet.equipped.containsKey('head'),
                ),
              ),
            ),
            ...parts.where((p) => p['depth'] >= 45).map(draw),
          ],
        ),
      ),
    );
  }
}

class _HeadClipper extends CustomClipper<Path> {
  @override
  Path getClip(Size size) => Path()
    ..moveTo(0, 0)
    ..lineTo(512, 0)
    ..lineTo(512, 280)
    ..cubicTo(471, 315, 407, 331, 360, 335)
    ..cubicTo(321, 349, 277, 350, 233, 340)
    ..cubicTo(185, 337, 138, 326, 100, 294)
    ..lineTo(0, 290)
    ..close();
  @override
  bool shouldReclip(covariant _HeadClipper oldClipper) => false;
}

class _DustPainter extends CustomPainter {
  final List<int> dirt;
  final bool coveredEar;
  _DustPainter(this.dirt, this.coveredEar);
  @override
  void paint(Canvas c, Size size) {
    final positions = [
      const Offset(157, 275),
      const Offset(190, 424),
      coveredEar ? const Offset(420, 270) : const Offset(130, 75),
    ];
    for (var i = 0; i < dirt.length; i++) {
      if (dirt[i] <= 0) continue;
      final rect = Rect.fromCenter(
        center: positions[i],
        width: i == 2 ? 46 : 70,
        height: 48,
      );
      c.drawOval(
        rect,
        Paint()
          ..shader = RadialGradient(
            colors: [
              const Color(0xff806044).withValues(alpha: .7 * dirt[i] / 6),
              const Color(0xff806044).withValues(alpha: 0),
            ],
          ).createShader(rect),
      );
    }
  }

  @override
  bool shouldRepaint(covariant _DustPainter oldDelegate) => true;
}
