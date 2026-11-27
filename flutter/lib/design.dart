import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

String learningArt(dynamic value) {
  final v = '$value';
  return v.contains('/') || RegExp(r'\.(webp|png|svg)$').hasMatch(v)
      ? v
      : 'words/$v-3d-v2.webp';
}

abstract final class WophDesign {
  static const ink = Color(0xff352b49),
      purple = Color(0xff7653c7),
      banana = Color(0xffffdc55),
      cream = Color(0xfffff9ed);
  static const colors = [
    Color(0xffdfedf8),
    Color(0xffddefdf),
    Color(0xffffe3cc),
    Color(0xffede6fa),
  ];
  static ThemeData get theme => ThemeData(
    useMaterial3: true,
    scaffoldBackgroundColor: cream,
    colorScheme: ColorScheme.fromSeed(
      seedColor: purple,
      surface: cream,
    ).copyWith(primary: purple, onPrimary: Colors.white),
    fontFamily: 'Andika',
    textTheme: const TextTheme(
      headlineLarge: TextStyle(fontFamily: 'Fredoka', fontSize: 34, color: ink),
      headlineMedium: TextStyle(
        fontFamily: 'Fredoka',
        fontSize: 28,
        color: ink,
      ),
      titleLarge: TextStyle(fontFamily: 'Fredoka', fontSize: 24, color: ink),
      bodyLarge: TextStyle(fontSize: 18, color: ink),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: Colors.white,
      border: OutlineInputBorder(borderRadius: BorderRadius.circular(20)),
      contentPadding: const EdgeInsets.all(18),
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        minimumSize: const Size(72, 72),
        textStyle: const TextStyle(fontFamily: 'Fredoka', fontSize: 22),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
      ),
    ),
  );
}

class LearningGlyph extends StatelessWidget {
  final String letter;
  final double height;
  const LearningGlyph(this.letter, {super.key, this.height = 96});
  @override
  Widget build(BuildContext context) => Semantics(
    label: letter,
    child: RegExp(r'^[A-Za-z]$').hasMatch(letter)
        ? Art(
            'letter-toys-v2/glyph-${letter.codeUnitAt(0).toRadixString(16).padLeft(4, '0')}.svg',
            height: height,
          )
        : Text(
            letter,
            style: TextStyle(fontFamily: 'Andika', fontSize: height * .8),
          ),
  );
}

class WophIcon extends StatelessWidget {
  final IconData icon;
  final double? size;
  final Color? color;
  const WophIcon(this.icon, {super.key, this.size, this.color});
  @override
  Widget build(BuildContext context) {
    final asset = icon == Icons.arrow_back_rounded
        ? 'ui-3d/back-v2.webp'
        : icon == Icons.arrow_forward_rounded
        ? 'ui-3d/next-v2.webp'
        : icon == Icons.play_arrow_rounded
        ? 'ui-3d/play-v2.webp'
        : icon == Icons.lock_rounded
        ? 'ui-3d/lock-v2.webp'
        : icon == Icons.music_note_rounded || icon == Icons.music_off_rounded
        ? 'ui-3d/music-v2.webp'
        : icon == Icons.volume_up_rounded
        ? 'ui-3d/sound-v2.webp'
        : icon == Icons.refresh_rounded
        ? 'ui-3d/repeat-v2.webp'
        : icon == Icons.pets_rounded
        ? 'engine-icons/pet-care.svg'
        : icon == Icons.mic_rounded
        ? 'phosphor/ear.svg'
        : icon == Icons.edit_rounded
        ? 'phosphor/paint-brush.svg'
        : icon == Icons.face_rounded
        ? 'wopi-professor-v1.webp'
        : null;
    return asset == null
        ? Icon(icon, size: size, color: color)
        : Opacity(
            opacity: icon == Icons.music_off_rounded ? .4 : 1,
            child: Art(asset, width: size ?? 30, height: size ?? 30),
          );
  }
}

class Art extends StatelessWidget {
  final String path;
  final double? width, height;
  final BoxFit fit;
  final String? label;
  const Art(
    this.path, {
    super.key,
    this.width,
    this.height,
    this.fit = BoxFit.contain,
    this.label,
  });
  @override
  Widget build(BuildContext context) {
    final p = path.startsWith('assets/') ? path : 'assets/art/$path';
    return Semantics(
      label: label,
      image: true,
      excludeSemantics: label == null,
      child: p.endsWith('.svg')
          ? SvgPicture.asset(p, width: width, height: height, fit: fit)
          : Image.asset(
              p,
              width: width,
              height: height,
              fit: fit,
              errorBuilder: (_, e, s) => SizedBox(
                width: width,
                height: height,
                child: const Icon(Icons.image_not_supported_outlined),
              ),
            ),
    );
  }
}

class PageFrame extends StatelessWidget {
  final String title;
  final Widget child;
  final List<Widget>? actions;
  final bool adult;
  const PageFrame({
    super.key,
    required this.title,
    required this.child,
    this.actions,
    this.adult = false,
  });
  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final styled = adult
        ? theme.copyWith(
            filledButtonTheme: FilledButtonThemeData(
              style: FilledButton.styleFrom(
                minimumSize: const Size(56, 56),
                textStyle: const TextStyle(fontFamily: 'Andika', fontSize: 18),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
            ),
          )
        : theme;
    return Theme(
      data: styled,
      child: Scaffold(
        appBar: AppBar(
          title: Text(title),
          actions: actions,
          leading: Navigator.canPop(context)
              ? IconButton(
                  tooltip: 'Back',
                  icon: const WophIcon(Icons.arrow_back_rounded, size: 30),
                  onPressed: () => Navigator.pop(context),
                )
              : null,
        ),
        body: SafeArea(
          top: false,
          child: Align(
            alignment: Alignment.topCenter,
            child: ConstrainedBox(
              constraints: BoxConstraints(maxWidth: adult ? 640 : 850),
              child: child,
            ),
          ),
        ),
      ),
    );
  }
}

class BigAction extends StatelessWidget {
  final String text;
  final VoidCallback? onPressed;
  final IconData? icon;
  const BigAction(this.text, this.onPressed, {super.key, this.icon});
  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.symmetric(vertical: 6),
    child: PressFeedback(
      enabled: onPressed != null,
      child: FilledButton(
        onPressed: onPressed,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              WophIcon(icon!, size: 30),
              const SizedBox(width: 12),
            ],
            Flexible(child: Text(text, textAlign: TextAlign.center)),
          ],
        ),
      ),
    ),
  );
}

class PressFeedback extends StatefulWidget {
  final Widget child;
  final bool enabled;
  const PressFeedback({super.key, required this.child, this.enabled = true});
  @override
  State<PressFeedback> createState() => _PressFeedbackState();
}

class _PressFeedbackState extends State<PressFeedback> {
  bool pressed = false;
  @override
  Widget build(BuildContext context) => Listener(
    onPointerDown: widget.enabled
        ? (_) => setState(() => pressed = true)
        : null,
    onPointerUp: (_) => setState(() => pressed = false),
    onPointerCancel: (_) => setState(() => pressed = false),
    child: AnimatedScale(
      scale: pressed ? .97 : 1.0,
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : const Duration(milliseconds: 120),
      curve: Curves.easeOutCubic,
      child: widget.child,
    ),
  );
}
