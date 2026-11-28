import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'design.dart';
import 'play_fx.dart';
import 'services.dart';
import 'speech_judge.dart';

/// QA-only switch: `--dart-define=WOPH_SPEECH_DEMO=true` simulates toddler
/// answers (first a near miss, then a good try) where no microphone exists,
/// e.g. Flutter web review builds and widget tests.
const speechDemo = bool.fromEnvironment('WOPH_SPEECH_DEMO');

/// Result of one speaking round, reported to the lesson.
class SpeakOutcome {
  final SpeechVerdict? verdict;
  final int attempts;

  /// True when the child finished with grown-up help instead of the mic.
  final bool helped;
  const SpeakOutcome(this.verdict, this.attempts, {this.helped = false});
  int get stars => verdict?.stars ?? 1;
}

/// "Listen → your turn → stars" speaking practice with very forgiving
/// judging. The child is never stuck: a near miss twice is celebrated, and
/// after three tries a "say it together" path appears.
class SpeakRound extends StatefulWidget {
  final FamilyStore store;
  final String word;
  final String? art;
  final ValueChanged<SpeakOutcome> onDone;
  const SpeakRound({
    super.key,
    required this.store,
    required this.word,
    required this.onDone,
    this.art,
  });
  @override
  State<SpeakRound> createState() => _SpeakRoundState();
}

enum _Phase { ready, listening, done }

class _SpeakRoundState extends State<SpeakRound> {
  FamilyStore get s => widget.store;
  _Phase phase = _Phase.ready;
  int tries = 0, closeCount = 0, shake = 0;
  String message = '';
  SpeechVerdict? verdict;

  bool get micAllowed =>
      speechDemo || (!kIsWeb && s.profile?['settings']?['microphone'] == true);

  @override
  void initState() {
    super.initState();
    message = micAllowed
        ? s.t(
            'Listen, then tap the mic and say it!',
            'Dengarkan, lalu ketuk mikrofon dan ucapkan!',
          )
        : s.t(
            'Say it out loud with a grown-up!',
            'Ucapkan keras-keras bersama Ayah atau Bunda!',
          );
  }

  Future<Map<String, dynamic>?> _recognize() async {
    if (speechDemo) {
      await Future<void>.delayed(const Duration(milliseconds: 1400));
      // First an unclear mumble, then a toddler-style "cadel" attempt.
      final heard = tries == 0
          ? <String>[]
          : [widget.word.replaceAll('r', 'l')];
      return {'available': true, 'alternatives': heard, 'voiced': true};
    }
    return const MethodChannel('woph/speech')
        .invokeMapMethod<String, dynamic>('listen', {
          'language': s.language,
          'target': widget.word,
        })
        .timeout(const Duration(seconds: 18));
  }

  Future<void> listen() async {
    if (phase != _Phase.ready) return;
    await s.audio.stopNarration();
    s.audio.sfx('mic-on');
    setState(() {
      phase = _Phase.listening;
      message = s.t('I’m listening…', 'Wopi mendengarkan…');
    });
    Map<String, dynamic>? result;
    try {
      result = await _recognize();
    } catch (_) {
      result = null;
    }
    if (!mounted) return;
    if (result == null || result['available'] == false) {
      return _say(
        s.t(
          'Let’s say it together with a grown-up!',
          'Ayo ucapkan bersama Ayah atau Bunda!',
        ),
        unavailable: true,
      );
    }
    if (result['permissionRequested'] == true) {
      return _say(
        s.t(
          'Allow the microphone, then tap again.',
          'Izinkan mikrofon, lalu ketuk lagi, ya.',
        ),
      );
    }
    final alternatives = <String>[
      ...((result['alternatives'] as List?) ?? const []).map((e) => '$e'),
      if (result['heard'] is String) result['heard'] as String,
    ];
    tries++;
    final v = SpeechJudge.judge(
      target: widget.word,
      alternatives: alternatives,
      language: s.language,
      voiced: result['voiced'] == true,
    );
    if (v.accepted || (v.tier == SpeechTier.close && ++closeCount >= 2)) {
      return _celebrate(
        v.accepted ? v : SpeechVerdict(SpeechTier.close, v.score, v.heard),
      );
    }
    setState(() => shake++);
    s.audio.sfx('try-again');
    final text = switch (v.tier) {
      SpeechTier.close => s.t(
        'So close! Listen once more…',
        'Hampir! Dengarkan sekali lagi, ya…',
      ),
      SpeechTier.silent => s.t(
        'I didn’t hear you. Try a big voice!',
        'Wopi belum dengar. Coba suara yang lebih keras!',
      ),
      _ => s.t(
        'Hmm, let’s try that word again!',
        'Hmm, ayo coba kata itu lagi!',
      ),
    };
    _say(text);
    if (v.tier == SpeechTier.close) {
      await Future<void>.delayed(const Duration(milliseconds: 900));
      if (mounted) await s.audio.speak(widget.word, s.language);
    }
  }

  void _say(String text, {bool unavailable = false}) {
    if (!mounted) return;
    setState(() {
      phase = _Phase.ready;
      message = text;
      if (unavailable) tries = 3;
    });
    s.audio.speak(text, s.language);
  }

  Future<void> _celebrate(SpeechVerdict v) async {
    setState(() {
      verdict = v;
      phase = _Phase.done;
      message = switch (v.tier) {
        SpeechTier.great => s.t('Wow, crystal clear!', 'Wah, jelas sekali!'),
        SpeechTier.good => s.t(
          'Great! I heard you!',
          'Hebat! Wopi dengar kamu!',
        ),
        _ => s.t(
          'Brave try! You’re getting there!',
          'Berani mencoba! Kamu makin pintar!',
        ),
      };
    });
    s.audio.sfx('correct-chime');
    await s.audio.speak(message, s.language);
    widget.onDone(SpeakOutcome(v, tries, helped: v.tier == SpeechTier.close));
  }

  void together() {
    setState(() {
      phase = _Phase.done;
      verdict = null;
      message = s.t(
        'Lovely saying it together!',
        'Hebat, kita ucapkan bersama!',
      );
    });
    s.audio.sfx('correct-chime');
    widget.onDone(SpeakOutcome(null, tries, helped: true));
  }

  @override
  Widget build(BuildContext context) {
    final w = MediaQuery.sizeOf(context).width;
    return Column(
      children: [
        // Picture card: tap to hear the model word again.
        Shake(
          trigger: shake,
          child: Semantics(
            button: true,
            label: s.t('Hear ${widget.word}', 'Dengar ${widget.word}'),
            child: GestureDetector(
              onTap: () => s.audio.speak(widget.word, s.language),
              child: Container(
                width: w.clamp(0, 420).toDouble() * .78,
                padding: const EdgeInsets.fromLTRB(16, 18, 16, 12),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(32),
                  border: Border.all(
                    color: phase == _Phase.done
                        ? const Color(0xff35b6a4)
                        : WophDesign.banana,
                    width: 5,
                  ),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x1f352b49),
                      blurRadius: 18,
                      offset: Offset(0, 8),
                    ),
                  ],
                ),
                child: Column(
                  children: [
                    if (widget.art != null)
                      Art(learningArt(widget.art), height: 150),
                    const SizedBox(height: 8),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const WophIcon(Icons.volume_up_rounded, size: 34),
                        const SizedBox(width: 10),
                        Flexible(
                          child: Text(
                            widget.word,
                            style: const TextStyle(
                              fontFamily: 'Andika',
                              fontSize: 40,
                              fontWeight: FontWeight.w700,
                              color: WophDesign.ink,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 14),
        CompanionSays(
          key: ValueKey(message),
          text: message,
          character: phase == _Phase.listening
              ? 'characters/mimo-3d-v2.webp'
              : 'wopi-professor-v1.webp',
          mood: phase == _Phase.done
              ? WopiMood.cheer
              : tries > 0
              ? WopiMood.think
              : WopiMood.listen,
        ),
        const SizedBox(height: 6),
        if (phase == _Phase.done && verdict != null)
          StarRow(stars: verdict!.stars, size: 52)
        else if (phase == _Phase.done)
          const StarRow(stars: 2, size: 52)
        else if (micAllowed && tries < 3)
          MicButton(
            listening: phase == _Phase.listening,
            onTap: phase == _Phase.ready ? listen : null,
            label: s.t('My turn to speak', 'Giliranku berbicara'),
          ),
        if (phase != _Phase.done && (!micAllowed || tries >= 3)) ...[
          const SizedBox(height: 12),
          BigAction(
            s.t('We said it together', 'Kami sudah mengucapkannya'),
            together,
            icon: Icons.face_rounded,
          ),
          if (micAllowed)
            TextButton(
              onPressed: () => setState(() {
                tries = 0;
                closeCount = 0;
              }),
              child: Text(s.t('Try the mic again', 'Coba mikrofon lagi')),
            ),
        ],
        if (phase == _Phase.ready && micAllowed && tries == 0)
          Text(
            s.t(
              'Your voice stays on this device.',
              'Suaramu tidak direkam dan tidak dikirim.',
            ),
            textAlign: TextAlign.center,
            style: TextStyle(
              color: WophDesign.ink.withValues(alpha: .55),
              fontSize: 14,
            ),
          ),
      ],
    );
  }
}
