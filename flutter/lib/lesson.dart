import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screen_time.dart';
import 'number_board.dart';
import 'question_report.dart';
import 'book.dart';
import 'play_fx.dart';
import 'speak_round.dart';
import 'progress.dart';

class ShapePainter extends CustomPainter {
  final String shape;
  ShapePainter(this.shape);
  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()..color = WophDesign.purple;
    final rect = Rect.fromLTWH(8, 8, size.width - 16, size.height - 16);
    if (shape == 'circle') {
      canvas.drawOval(rect, paint);
      return;
    }
    if (shape == 'square' || shape == 'rectangle') {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          shape == 'rectangle'
              ? Rect.fromLTWH(
                  8,
                  size.height * .27,
                  size.width - 16,
                  size.height * .46,
                )
              : rect,
          const Radius.circular(10),
        ),
        paint,
      );
      return;
    }
    final count = shape == 'triangle' ? 3 : 5,
        path = Path(),
        r = size.shortestSide * .45;
    for (var i = 0; i < count; i++) {
      final a = -pi / 2 + i * 2 * pi / count,
          x = size.width / 2 + cos(a) * r,
          y = size.height / 2 + sin(a) * r;
      if (i == 0) {
        path.moveTo(x, y);
      } else {
        path.lineTo(x, y);
      }
    }
    canvas.drawPath(path..close(), paint);
  }

  @override
  bool shouldRepaint(covariant ShapePainter oldDelegate) =>
      oldDelegate.shape != shape;
}

class LessonScreen extends StatefulWidget {
  final FamilyStore store;
  final String engine;
  final String? world;
  final Random? random;
  const LessonScreen({
    super.key,
    required this.store,
    required this.engine,
    this.world,
    this.random,
  });
  @override
  State<LessonScreen> createState() => _LessonState();
}

class _LessonState extends State<LessonScreen> {
  FamilyStore get s => widget.store;
  late List<Json> rounds;
  int index = 0, attempts = 0, beats = 0, part = 0, letterPhase = 0;
  final answers = <Json>[];
  final placed = <int>[];
  bool solved = false, complete = false, countTracing = false;
  bool persistingCompletion = false;
  final startedAt = DateTime.now().millisecondsSinceEpoch;
  String feedback = '';
  // Game-feel state: confetti trigger, wrong choices (dimmed + shaken),
  // the chosen correct answer, and the speaking result for this round.
  int confetti = 0;
  final wrongChoices = <dynamic, int>{};
  dynamic chosen;
  SpeakOutcome? spoken;
  bool advancing = false;

  // Adaptive difficulty for picture/letter choices: 2 when the child is
  // struggling (errorless-leaning scaffold), 4 as a stretch when the last
  // lessons went very well, otherwise the authored set. Rounds keep the set
  // they started with, so choices never change under the child's finger.
  late int choiceLevel = startLevel;
  int firstTryStreak = 0;
  final _shownChoices = <int, List>{};

  int get startLevel {
    final recent = Progress.recentStars(s)[widget.engine];
    if (recent == null) return 0;
    if (recent < 2) return 2;
    if (recent >= 2.8) return 4;
    return 0;
  }

  /// Choices for the current round at the current level, decided once.
  List get choices => _shownChoices.putIfAbsent(index, () {
    final all = List.of(q['choices'] as List);
    final answer = q['answer'];
    if (answer == null || widget.engine == 'shapes') return all;
    dynamic valueOf(dynamic c) => c is Map ? (c['value'] ?? c['id']) : c;
    final key = '${q['id']}'.hashCode;
    if (choiceLevel == 2 && all.length > 2) {
      final others = all.where((c) => valueOf(c) != answer).toList();
      final keep = {answer, valueOf(others[key.abs() % others.length])};
      return all.where((c) => keep.contains(valueOf(c))).toList();
    }
    if (choiceLevel == 4 && all.length == 3) {
      final have = all.map(valueOf).toSet();
      final pictured = all.every((c) => c is Map && c['art'] != null);
      final pool = [
        for (final r in rounds)
          for (final c in (r['choices'] as List? ?? const []))
            if (!have.contains(valueOf(c)) &&
                (!pictured || (c is Map && c['art'] != null)))
              c,
      ];
      if (pool.isNotEmpty) {
        final extra = pool[key.abs() % pool.length];
        return [...all]..insert(key.abs() % 4, extra);
      }
    }
    return all;
  });

  /// After each round: step down after a hard round, back up after two
  /// first-try answers in a row.
  void adaptLevel() {
    if (attempts >= 3 || hintsUsed > 0) {
      firstTryStreak = 0;
      if (choiceLevel != 2) choiceLevel = 2;
    } else if (attempts == 1) {
      firstTryStreak++;
      if (choiceLevel == 2 && firstTryStreak >= 2) {
        choiceLevel = 0;
        firstTryStreak = 0;
      }
    }
  }

  // Wordless hint: after a quiet pause (or two misses) a hand points at the
  // answer. Hinted rounds count as helped and earn at most two stars.
  Timer? hintTimer;
  bool hinting = false;
  int hintsUsed = 0;
  int stickersBefore = 0;

  int get roundStars {
    final base = spoken != null
        ? spoken!.stars
        : attempts <= 1
        ? 3
        : attempts == 2
        ? 2
        : 1;
    return hintsUsed > 0 ? min(base, 2) : base;
  }

  bool get hintable =>
      !solved &&
      (q['type'] == 'spell' ||
          (q['answer'] != null &&
              q['choices'] is List &&
              !['order', 'beats', 'speak'].contains(q['type'])));

  void armHint([Duration wait = const Duration(seconds: 8)]) {
    hintTimer?.cancel();
    if (!hintable) return;
    hintTimer = Timer(wait, showHint);
  }

  void showHint() {
    if (!mounted || solved || hinting || !hintable) return;
    setState(() {
      hinting = true;
      hintsUsed++;
    });
  }

  WopiMood get mood => solved
      ? WopiMood.cheer
      : wrongChoices.isNotEmpty
      ? WopiMood.think
      : WopiMood.listen;

  void celebrate(String text) {
    setState(() {
      feedback = text;
      confetti++;
    });
    s.audio.sfx('correct-chime');
    // Free drawing and book making are open-ended: let the child decide.
    if (!['write', 'compose', 'create'].contains(q['type'])) {
      final id = q['id'];
      Future<void>.delayed(const Duration(milliseconds: 1700), () {
        if (mounted && solved && q['id'] == id) next();
      });
    }
  }

  late final int startedPlayMs;
  Json get q => rounds[index];
  String get instruction {
    if ((['letterjourney', 'shapejourney'].contains(q['type']) &&
            letterPhase == 0) ||
        (q['type'] == 'count' && countTracing)) {
      return s.t('Follow the path', 'Ikuti jejak');
    }
    if (q['type'] == 'letterjourney' && letterPhase == 1) {
      return s.t('Listen to the word', 'Dengarkan katanya');
    }
    return '${q['question'] ?? ''}';
  }

  @override
  void initState() {
    super.initState();
    startedPlayMs = s.playMilliseconds;
    rounds = buildRounds();
    stickersBefore = Progress.stickersEarned(s);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      prompt();
      armHint();
    });
  }

  @override
  void dispose() {
    hintTimer?.cancel();
    if (!complete &&
        !persistingCompletion &&
        (answers.isNotEmpty || s.playMilliseconds > startedPlayMs)) {
      s.record(
        widget.engine,
        List<Json>.from(answers),
        s.playMilliseconds - startedPlayMs,
        completed: false,
        world: widget.world,
        startedAt: startedAt,
      );
    }
    s.audio.stopNarration();
    if (!kIsWeb) {
      const MethodChannel(
        'woph/speech',
      ).invokeMethod<void>('stop').catchError((_) {});
    }
    super.dispose();
  }

  Future<void> prompt() async {
    final current = q, lines = <String>[];
    if (current['pages'] is List) {
      lines.addAll((current['pages'] as List).cast<String>());
    }
    lines.add(instruction);
    final word =
        current['spokenPrompt'] ??
        current['cue'] ??
        (current['type'] == 'letterjourney' && letterPhase == 1
            ? current['word']
            : null) ??
        ([
              'spell',
              'syllable',
              'write',
              'speak',
              'transform',
              'order',
              'beats',
            ].contains(current['type'])
            ? current['sentence'] ?? current['word']
            : null);
    if (word != null) lines.add('$word');
    for (final line in lines.where((l) => l.isNotEmpty)) {
      final playing = s.audio.speak(line, s.language),
          ticket = s.audio.speechSerial;
      await playing;
      if (!mounted ||
          ticket != s.audio.speechSerial ||
          q['id'] != current['id']) {
        return;
      }
    }
  }

  List<Json> buildRounds() {
    final e = widget.engine, lang = s.language;
    List<Json> bank = [];
    if (e == 'uppercase' || e == 'lowercase' || e == 'letters') {
      final kind = e == 'lowercase' ? 'lowercase' : 'uppercase';
      bank = (s.data['alphabetCourses'][lang][kind] as List).map((raw) {
        final r = Map<String, dynamic>.from(raw), letter = r['symbol'];
        return {
          ...r,
          'id': 'letter-$kind:$letter',
          'type': 'letterjourney',
          'question': s.t('Find the letter $letter', 'Temukan huruf $letter'),
          'answer': letter,
          'choices': (r['choices'] as List)
              .map((x) => {'value': x, 'label': x})
              .toList(),
        };
      }).toList();
    } else if (e == 'spelling') {
      bank = (s.data['spelling'][lang] as List)
          .map(
            (w) => {
              'id': 'spelling:$lang:${w['word']}',
              'type': 'spell',
              'word': w['word'],
              'art': w['picture'],
              'question': s.t('Build the word', 'Susun katanya'),
            },
          )
          .cast<Json>()
          .toList();
    } else if (e == 'syllable-read' || e == 'word-board') {
      bank = (s.data['syllables'][lang] as List)
          .map(
            (w) => {
              ...w as Json,
              'id': '$e:$lang:${w['word']}',
              'type': e == 'word-board' ? 'write' : 'syllable',
              'question': s.t('Listen and try', 'Dengar dan coba'),
            },
          )
          .cast<Json>()
          .toList();
    } else if (e == 'tracing') {
      bank =
          [
                ...(s.data['tracing']['tracing'] as List),
                ...(s.data['alphabetCourses'][lang]['uppercase'] as List),
                ...(s.data['alphabetCourses'][lang]['lowercase'] as List),
              ]
              .map(
                (v) => {
                  ...v as Json,
                  'id': 'trace:${v['symbol']}',
                  'choices': null,
                  'type': 'trace',
                  'question': s.t('Follow the path', 'Ikuti jejak'),
                },
              )
              .cast<Json>()
              .toList();
    } else if (e == 'twins') {
      bank = (s.data['twins'] as List)
          .asMap()
          .entries
          .map(
            (v) => {
              ...v.value as Json,
              'id': 'twins:${v.key}',
              'type': 'twins',
              'question': s.t(
                'Connect the letter pairs',
                'Hubungkan pasangan huruf',
              ),
            },
          )
          .toList();
    } else if (e == 'digits') {
      bank = (s.data['numbers'] as List)
          .map(
            (v) => {
              ...v as Json,
              'id': 'digits:${v['id']}',
              'type': 'count',
              'question': s.t(
                'Tap in number order',
                'Ketuk sesuai urutan angka',
              ),
            },
          )
          .toList();
    } else if (e == 'speech' || e == 'shapes') {
      final rows = e == 'shapes' ? s.data['shapes'] : s.data['speech'];
      final list = rows is List
          ? rows
          : rows is Map
          ? (rows[lang] ?? [])
          : [];
      bank = (list as List)
          .map(
            (v) => {
              ...v as Json,
              'type': e == 'speech' ? 'speak' : 'shapejourney',
              if (e == 'shapes')
                'strokes': (s.data['shapePaths'] as List).firstWhere(
                  (p) => p['id'] == v['id'],
                )['strokes'],
              'answer': v['id'],
              'word': v[lang == 'id' ? 'idWord' : 'enWord'],
              'art': e == 'speech' ? v['id'] : null,
              'choices': ((v['choices'] as List?) ?? <dynamic>[])
                  .map(
                    (x) => {
                      'value': x,
                      'label': x,
                      if (e == 'speech') 'art': x,
                    },
                  )
                  .toList(),
              'question': s.t(
                e == 'speech'
                    ? 'Listen, then have a go'
                    : 'Find the matching shape',
                e == 'speech'
                    ? 'Dengar, lalu coba ucapkan'
                    : 'Temukan bentuk yang sama',
              ),
            },
          )
          .toList();
    } else {
      final key = widget.world == null ? e : '${widget.world}:$e',
          course = s.data['courses'][lang][key] ?? s.data['courses'][lang][e];
      if (course != null) bank = (course['rounds'] as List).cast<Json>();
    }
    if (bank.isEmpty) {
      return [
        {
          'id': 'unported:$e',
          'type': 'unported',
          'question': s.t(
            'This native activity is still being migrated.',
            'Kegiatan native ini masih dalam proses migrasi.',
          ),
        },
      ];
    }
    return planRounds(
      bank,
      s.history,
      linked: widget.world != null && (e == 'reader' || e == 'comprehension'),
      random: widget.random,
    );
  }

  Future<void> check(dynamic value) async {
    if (solved) return;
    if (q['type'] == 'blend' && part < (q['parts'] as List).length) {
      setState(
        () => feedback = s.t(
          'Listen to each sound first.',
          'Dengarkan setiap bunyi dahulu.',
        ),
      );
      return;
    }
    attempts++;
    hintTimer?.cancel();
    final correct = value == q['answer'];
    const praise = [
      ['You did it!', 'Berhasil!'],
      ['Super!', 'Hebat!'],
      ['Yes, that’s it!', 'Ya, betul sekali!'],
      ['Wonderful!', 'Keren!'],
    ];
    if (correct) {
      final p = praise[index % praise.length];
      setState(() {
        solved = true;
        chosen = value;
      });
      celebrate(s.t(p[0], p[1]));
      await s.audio.speak(feedback, s.language);
    } else {
      setState(() {
        wrongChoices[value] = (wrongChoices[value] ?? 0) + 1;
        feedback = attempts >= 2
            ? s.t(
                'Listen again, you can do it!',
                'Dengar lagi, kamu pasti bisa!',
              )
            : s.t('Oops, try another one!', 'Ups, coba yang lain!');
      });
      s.audio.sfx('try-again');
      if (attempts >= 2) {
        showHint();
      } else {
        armHint(const Duration(seconds: 6));
      }
    }
  }

  void mark() {
    hintTimer?.cancel();
    if (!solved) {
      setState(() {
        solved = true;
        attempts = max(1, attempts);
      });
      final built = q['type'] == 'spell' || q['type'] == 'order';
      celebrate(
        built
            ? s.t('You built it!', 'Kamu berhasil menyusunnya!')
            : s.t('Lovely practice!', 'Latihan yang bagus!'),
      );
      // Reward a built word or sentence by saying it back, as top phonics
      // apps do.
      if (built) {
        final said = q['type'] == 'spell'
            ? '${q['word']}'
            : (q['tokens'] as List).join(' ');
        Future<void>.delayed(const Duration(milliseconds: 500), () {
          if (mounted) s.audio.speak(said, s.language);
        });
      }
    }
  }

  void spokenDone(SpeakOutcome o) {
    if (solved) return;
    setState(() {
      spoken = o;
      solved = true;
      attempts = max(1, o.attempts);
      confetti++;
      feedback = '';
    });
    final id = q['id'];
    Future<void>.delayed(const Duration(milliseconds: 1500), () {
      if (mounted && solved && q['id'] == id) next();
    });
  }

  Future<void> next() async {
    if (!solved || advancing) return;
    advancing = true;
    answers.add({
      'questionId': q['id'],
      'correct': true,
      'stars': roundStars,
      if (spoken?.verdict != null) 'speech': spoken!.verdict!.toJson(),
      'helped': spoken != null ? spoken!.helped : attempts > 1,
      if (q['assessment'] != null) 'assessment': q['assessment'],
      if (q['objectiveId'] != null) 'objectiveId': q['objectiveId'],
      'attempts': attempts,
      'hints': hintsUsed,
      if (q['choices'] is List) 'choices': choices.length,
      'at': DateTime.now().millisecondsSinceEpoch,
    });
    if (index + 1 == rounds.length) {
      persistingCompletion = true;
      await s.record(
        widget.engine,
        answers,
        s.playMilliseconds - startedPlayMs,
        world: widget.world,
        startedAt: startedAt,
      );
      advancing = false;
      if (mounted) setState(() => complete = true);
      s.audio.sfx('celebrate');
      // A pop for each earned star, timed with the StarRow animation.
      if (mounted && !reduceMotion(context)) {
        for (var k = 0; k < completionStars; k++) {
          Future<void>.delayed(
            Duration(milliseconds: 380 + 200 * k),
            () => mounted ? s.audio.sfx('star-pop') : null,
          );
        }
      }
      return;
    }
    advancing = false;
    adaptLevel();
    setState(() {
      wrongChoices.clear();
      chosen = null;
      spoken = null;
      hinting = false;
      hintsUsed = 0;
      index++;
      letterPhase = 0;
      countTracing = false;
      attempts = 0;
      beats = 0;
      part = 0;
      solved = false;
      feedback = '';
      placed.clear();
    });
    armHint();
    await prompt();
  }

  int get completionStars => answers.isEmpty
      ? 3
      : (answers.map((a) => (a['stars'] as int?) ?? 3).reduce((a, b) => a + b) /
                answers.length)
            .round()
            .clamp(1, 3);

  @override
  Widget build(BuildContext context) {
    if (complete) {
      final stars = completionStars;
      return PageFrame(
        title: s.t('Well done!', 'Hebat!'),
        child: Stack(
          children: [
            ListView(
              padding: const EdgeInsets.all(24),
              children: [
                const Center(
                  child: SunRays(
                    size: 340,
                    child: LiveWopi(mood: WopiMood.cheer, height: 220),
                  ),
                ),
                const SizedBox(height: 8),
                StarRow(stars: stars, size: 64),
                const SizedBox(height: 12),
                Text(
                  stars == 3
                      ? s.t('Amazing work!', 'Luar biasa!')
                      : s.t('Great practice!', 'Latihan yang hebat!'),
                  style: Theme.of(context).textTheme.headlineLarge,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
                Center(
                  child: PopIn(
                    delayMs: 600,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 22,
                        vertical: 10,
                      ),
                      decoration: BoxDecoration(
                        color: const Color(0xffffe9a8),
                        borderRadius: BorderRadius.circular(40),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.monetization_on_rounded,
                            color: Color(0xffe9a100),
                            size: 34,
                          ),
                          const SizedBox(width: 8),
                          Text(
                            s.t('+5 coins', '+5 koin'),
                            style: Theme.of(context).textTheme.titleLarge,
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
                const SizedBox(height: 16),
                _StickerReward(store: s, before: stickersBefore),
                const SizedBox(height: 16),
                BigAction(
                  s.t('Try another one', 'Coba yang lain'),
                  () => Navigator.pop(context),
                ),
                BigAction(
                  s.t('Play again', 'Main lagi'),
                  () => Navigator.pushReplacement(
                    context,
                    MaterialPageRoute(
                      builder: (_) => LessonScreen(
                        store: s,
                        engine: widget.engine,
                        world: widget.world,
                      ),
                    ),
                  ),
                ),
              ],
            ),
            const Positioned.fill(child: ConfettiBurst(trigger: 1)),
          ],
        ),
      );
    }
    final type = q['type'];
    return ChildTimeGate(
      store: s,
      child: PageFrame(
        title: '${index + 1} / ${rounds.length}',
        actions: [
          if (s.reportingEnabled && s.serverContentVersion != null)
            QuestionReportButton(
              store: s,
              activity: widget.engine,
              question: q['id'].toString(),
            ),
          IconButton(
            tooltip: s.t('Hear again', 'Dengarkan lagi'),
            icon: const WophIcon(Icons.volume_up_rounded),
            onPressed: prompt,
          ),
        ],
        child: Stack(
          children: [
            ListView(
              padding: const EdgeInsets.all(20),
              children: [
                ChunkyProgress(
                  value: (index + (solved ? 1 : 0)) / rounds.length,
                ),
                const SizedBox(height: 14),
                // Wopi reacts in every activity; tapping Wopi or the line
                // repeats the spoken instruction for pre-readers.
                Row(
                  children: [
                    if (type != 'speak') ...[
                      LiveWopi(
                        mood: mood,
                        height: 92,
                        onTap: prompt,
                        semanticLabel: s.t('Hear again', 'Dengarkan lagi'),
                      ),
                      const SizedBox(width: 10),
                    ],
                    Expanded(
                      child: InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: prompt,
                        child: Padding(
                          padding: const EdgeInsets.all(6),
                          child: Text(
                            instruction,
                            style: Theme.of(context).textTheme.headlineMedium,
                            textAlign: type == 'speak'
                                ? TextAlign.center
                                : TextAlign.start,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 16),
                if (type == 'letterjourney' && letterPhase == 0)
                  DrawingBoard(
                    key: ValueKey('${q['id']}:trace'),
                    question: q,
                    language: s.language,
                    onStroke: strokeDone,
                    onComplete: () {
                      setState(() => letterPhase = 1);
                      prompt();
                    },
                  ),
                if (type == 'shapejourney' && letterPhase == 0)
                  DrawingBoard(
                    key: ValueKey('${q['id']}:shape'),
                    question: q,
                    language: s.language,
                    onStroke: strokeDone,
                    onComplete: () => setState(() => letterPhase = 1),
                  ),
                if (type == 'letterjourney' && letterPhase == 1) ...[
                  if (q['picture'] != null)
                    Art(learningArt(q['picture']), height: 180),
                  if (q['word'] != null)
                    BigAction(
                      '${q['word']}',
                      () => s.audio.speak('${q['word']}', s.language),
                      icon: Icons.volume_up_rounded,
                    ),
                  BigAction(s.t('Find the letter', 'Temukan huruf'), () {
                    setState(() => letterPhase = 2);
                    prompt();
                  }),
                ],
                if (type == 'transform') ...[
                  Text(
                    '${q['from']} → ${q['word']}',
                    textAlign: TextAlign.center,
                    style: const TextStyle(fontSize: 40),
                  ),
                  BigAction(
                    s.t('Hear the new word', 'Dengar kata baru'),
                    () => s.audio.speak('${q['word']}', s.language),
                    icon: Icons.volume_up_rounded,
                  ),
                ],
                if (widget.engine == 'shapes' && letterPhase == 1)
                  Center(
                    child: CustomPaint(
                      size: const Size(160, 160),
                      painter: ShapePainter('${q['id']}'),
                    ),
                  ),
                if (q['art'] != null && type != 'speak')
                  Art(learningArt(q['art']), height: 170),
                if (q['cueArt'] != null && q['art'] == null)
                  Art(learningArt(q['cueArt']), height: 150),
                if (q['cue'] != null)
                  BigAction(
                    q['hideCue'] == true
                        ? s.t('Listen', 'Dengarkan')
                        : '${q['cue']}',
                    () => s.audio.speak('${q['cue']}', s.language),
                    icon: Icons.volume_up_rounded,
                  ),
                if (q['pages'] is List)
                  ...(q['pages'] as List).map(
                    (line) => Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: InkWell(
                        onTap: () => s.audio.speak('$line', s.language),
                        child: Text(
                          '$line',
                          style: const TextStyle(fontSize: 24, height: 1.5),
                        ),
                      ),
                    ),
                  ),
                if (type == 'spell') ...spelling(),
                if (type == 'syllable' || type == 'blend') ...syllable(type),
                if (type == 'write' || type == 'trace')
                  DrawingBoard(
                    key: ValueKey(q['id']),
                    question: q,
                    language: s.language,
                    onStroke: strokeDone,
                    onComplete: mark,
                    free: type == 'write',
                  ),
                if (type == 'twins')
                  TwinsGrid(
                    key: ValueKey(q['id']),
                    definition: q,
                    onComplete: mark,
                  ),
                if (type == 'count' && !countTracing)
                  NumberBoard(
                    key: ValueKey(q['id']),
                    question: q,
                    store: s,
                    onComplete: () {
                      final trace = (s.data['tracing']['digits'] as List)
                          .where((v) => v['symbol'] == '${q['trace']}')
                          .firstOrNull;
                      if (trace == null) {
                        mark();
                      } else {
                        setState(() => countTracing = true);
                      }
                    },
                  ),
                if (type == 'count' && countTracing)
                  DrawingBoard(
                    key: ValueKey('${q['id']}:trace'),
                    question: Map<String, dynamic>.from(
                      (s.data['tracing']['digits'] as List).firstWhere(
                        (v) => v['symbol'] == '${q['trace']}',
                      ),
                    ),
                    language: s.language,
                    onStroke: strokeDone,
                    onComplete: mark,
                  ),
                if (type == 'order') ...ordering(),
                if (type == 'beats') ...[
                  Text(
                    '${q['word'] ?? ''}',
                    style: const TextStyle(fontSize: 44),
                    textAlign: TextAlign.center,
                  ),
                  BigAction(
                    '$beats',
                    solved
                        ? null
                        : () {
                            setState(() => beats++);
                            s.audio.drum();
                          },
                    icon: Icons.music_note_rounded,
                  ),
                  TextButton(
                    onPressed: () => setState(() => beats = 0),
                    child: Text(s.t('Start again', 'Mulai lagi')),
                  ),
                  BigAction(s.t('Check', 'Periksa'), () => check(beats)),
                ],
                if (type == 'speak')
                  SpeakRound(
                    key: ValueKey(q['id']),
                    store: s,
                    word: '${q[s.language] ?? q['word'] ?? q['id']}',
                    art: q['art'],
                    onDone: spokenDone,
                  ),
                if (type == 'compose' || type == 'create')
                  BookMaker(key: ValueKey(q['id']), store: s, onComplete: mark),
                if ((type != 'letterjourney' || letterPhase == 2) &&
                    (type != 'shapejourney' || letterPhase == 1) &&
                    q['choices'] is List &&
                    !['spell', 'order', 'beats', 'speak'].contains(type))
                  Wrap(
                    spacing: 12,
                    runSpacing: 16,
                    alignment: WrapAlignment.center,
                    children: choices.map((raw) {
                      final c = Map<String, dynamic>.from(raw),
                          long = choices.any(
                            (v) =>
                                v['art'] == null &&
                                '${v['label'] ?? v['value'] ?? v['id']}'
                                        .length >
                                    18,
                          );
                      final value = c['value'] ?? c['id'],
                          isWrong = wrongChoices.containsKey(value),
                          isRight = solved && chosen == value;
                      return SizedBox(
                        width: long
                            ? double.infinity
                            // Four choices sit in a 2×2 grid; two or three
                            // in one row.
                            : ((MediaQuery.sizeOf(context).width - 64) /
                                      (choices.length == 4 ? 2 : 3))
                                  .clamp(96.0, 160.0),
                        child: HintGlow(
                          active: hinting && !solved && value == q['answer'],
                          child: Shake(
                            trigger: wrongChoices[value] ?? 0,
                            child: AnimatedScale(
                              scale: isRight ? 1.08 : 1,
                              duration: const Duration(milliseconds: 260),
                              curve: Curves.easeOutBack,
                              child: AnimatedOpacity(
                                opacity: isWrong || (solved && !isRight)
                                    ? .4
                                    : 1,
                                duration: const Duration(milliseconds: 220),
                                child: DecoratedBox(
                                  position: DecorationPosition.foreground,
                                  decoration: BoxDecoration(
                                    borderRadius: BorderRadius.circular(26),
                                    border: Border.all(
                                      color: isRight
                                          ? const Color(0xff35b6a4)
                                          : Colors.transparent,
                                      width: 5,
                                    ),
                                  ),
                                  child: _AnswerTile(
                                    choice: c,
                                    enabled: isRight || (!solved && !isWrong),
                                    // A label under a picture gives the answer
                                    // away when the skill is hearing a sound.
                                    hideLabel:
                                        q['hideChoiceLabels'] == true ||
                                        (widget.engine == 'sound-hunt' &&
                                            c['art'] != null),
                                    shape: widget.engine == 'shapes',
                                    allowAudio: q['choiceAudio'] != false,
                                    store: s,
                                    onChoose: () => check(value),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                // Room so the feedback bubble pinned below never covers
                // the last row of choices.
                if (feedback.isNotEmpty) const SizedBox(height: 110),
                if (solved)
                  PopIn(
                    delayMs: 300,
                    child: BigAction(
                      s.t('Next', 'Lanjut'),
                      next,
                      icon: Icons.arrow_forward_rounded,
                    ),
                  ),
                const SizedBox(height: 20),
              ],
            ),
            // Feedback is pinned to the bottom edge so it is always on
            // screen, however long the activity content is.
            if (feedback.isNotEmpty)
              Positioned(
                left: 16,
                right: 16,
                bottom: 12,
                child: CompanionSays(
                  key: ValueKey('$index:$feedback'),
                  text: feedback,
                  // Wopi already reacts in the header; a friend speaks.
                  character: 'characters/mimo-3d-v2.webp',
                  tint: solved ? const Color(0xffe3f6ef) : Colors.white,
                ),
              ),
            Positioned.fill(child: ConfettiBurst(trigger: confetti)),
          ],
        ),
      ),
    );
  }

  void strokeDone() => s.audio.sfx('star-pop');

  double slotWidth(int count) {
    final available = min(MediaQuery.sizeOf(context).width, 850.0) - 40;
    return ((available - 8 * (count - 1)) / count).clamp(38.0, 58.0);
  }

  List<Widget> spelling() {
    final word = '${q['word']}',
        letters = word.split(''),
        order = List.generate(letters.length, (i) => i)
          ..shuffle(Random(q['id'].hashCode));
    // The hinted tile is the first unused tile showing the next letter.
    final hinted = hinting && !solved && placed.length < letters.length
        ? order
              .where(
                (j) =>
                    !placed.contains(j) && letters[j] == letters[placed.length],
              )
              .firstOrNull
        : null;
    return [
      // One slot per letter so the child sees how many are needed.
      Semantics(
        label: placed.map((i) => letters[i]).join(),
        child: Wrap(
          alignment: WrapAlignment.center,
          spacing: 8,
          runSpacing: 8,
          children: [
            for (var k = 0; k < letters.length; k++)
              AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                // One row for the whole word: slots shrink for long words
                // instead of breaking the word across two lines.
                width: slotWidth(letters.length),
                height: 70,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: k < placed.length
                      ? const Color(0xffe3f6ef)
                      : Colors.white,
                  borderRadius: BorderRadius.circular(18),
                  border: Border.all(
                    color: k == placed.length && !solved
                        ? WophDesign.purple
                        : WophDesign.ink.withValues(alpha: .15),
                    width: k == placed.length && !solved ? 4 : 2,
                  ),
                ),
                child: k < placed.length
                    ? GestureDetector(
                        // Tap a placed letter to hear it again.
                        onTap: () =>
                            s.audio.speak(letters[placed[k]], s.language),
                        child: PopIn(
                          child: FittedBox(
                            child: LearningGlyph(
                              letters[placed[k]],
                              height: 48,
                            ),
                          ),
                        ),
                      )
                    : null,
              ),
          ],
        ),
      ),
      const SizedBox(height: 24),
      Wrap(
        spacing: 12,
        runSpacing: 12,
        alignment: WrapAlignment.center,
        children: order
            .map(
              (i) => SizedBox(
                width: 76,
                height: 88,
                child: HintGlow(
                  active: hinted == i,
                  child: Shake(
                    trigger: wrongChoices[i] ?? 0,
                    child: FilledButton.tonal(
                      style: FilledButton.styleFrom(
                        padding: const EdgeInsets.all(6),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(24),
                        ),
                      ),
                      onPressed: placed.contains(i) || solved
                          ? null
                          : () {
                              attempts++;
                              if (letters[i] == letters[placed.length]) {
                                setState(() {
                                  placed.add(i);
                                  hinting = false;
                                  // A right letter clears the "try another"
                                  // message from an earlier miss.
                                  feedback = '';
                                });
                                if (placed.length == letters.length) {
                                  mark();
                                } else {
                                  // The letter says itself as it lands.
                                  s.audio.sfx('star-pop');
                                  s.audio.speak(letters[i], s.language);
                                  armHint(const Duration(seconds: 6));
                                }
                              } else {
                                setState(() {
                                  wrongChoices[i] = (wrongChoices[i] ?? 0) + 1;
                                  feedback = s.t(
                                    'Try another letter',
                                    'Coba huruf lain',
                                  );
                                });
                                s.audio.sfx('try-again');
                                final misses = wrongChoices.values.fold<int>(
                                  0,
                                  (a, b) => a + b,
                                );
                                if (misses >= 2) showHint();
                              }
                            },
                      child: LearningGlyph(letters[i], height: 64),
                    ),
                  ),
                ),
              ),
            )
            .toList(),
      ),
    ];
  }

  List<Widget> syllable(String type) {
    final chunks = (q['parts'] as List? ?? []);
    return [
      Text(
        '${q['word'] ?? ''}',
        textAlign: TextAlign.center,
        style: const TextStyle(fontSize: 44),
      ),
      Wrap(
        spacing: 12,
        runSpacing: 12,
        alignment: WrapAlignment.center,
        // Played parts turn green, the next part glows. Progress never
        // waits on audio: a phone call or a glitchy speaker must not
        // leave a child stuck on a sound.
        children: chunks
            .asMap()
            .entries
            .map(
              (e) => HintGlow(
                active: !solved && e.key == part,
                child: Shake(
                  trigger: wrongChoices[e.key] ?? 0,
                  child: SizedBox(
                    height: 88,
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        backgroundColor: e.key < part
                            ? const Color(0xff35b6a4)
                            : WophDesign.purple,
                        minimumSize: const Size(96, 88),
                        textStyle: const TextStyle(
                          fontFamily: 'Fredoka',
                          fontSize: 34,
                        ),
                      ),
                      onPressed: solved
                          ? null
                          : () async {
                              if (e.key > part) {
                                // Out of order: a soft nudge toward the
                                // glowing part.
                                setState(
                                  () => wrongChoices[e.key] =
                                      (wrongChoices[e.key] ?? 0) + 1,
                                );
                                s.audio.sfx('try-again');
                                return;
                              }
                              final sound = s.audio.speak(
                                type == 'blend'
                                    ? '@blend:${q['word']}:${e.key}'
                                    : '@${q['word']}:${e.key}',
                                s.language,
                              );
                              if (e.key < part) return; // replaying is fine
                              setState(() {
                                part++;
                                feedback = '';
                              });
                              if (part == chunks.length) {
                                const cap = Duration(seconds: 3);
                                await sound.timeout(
                                  cap,
                                  onTimeout: () => false,
                                );
                                if (!mounted) return;
                                await s.audio
                                    .speak('${q['word']}', s.language)
                                    .timeout(cap, onTimeout: () => false);
                                if (mounted && type == 'syllable') mark();
                              }
                            },
                      child: Text('${e.value}'),
                    ),
                  ),
                ),
              ),
            )
            .toList(),
      ),
    ];
  }

  List<Widget> ordering() {
    final tokens = q['tokens'] as List,
        order = List.generate(tokens.length, (i) => i)
          ..shuffle(Random(q['id'].hashCode));
    return [
      Text(
        placed.map((i) => tokens[i]).join(' '),
        style: const TextStyle(fontSize: 28),
      ),
      Wrap(
        spacing: 12,
        runSpacing: 12,
        children: order
            .map(
              (i) => BigAction(
                '${tokens[i]}',
                placed.contains(i) || solved
                    ? null
                    : () {
                        attempts++;
                        if (tokens[i] == tokens[placed.length]) {
                          setState(() {
                            placed.add(i);
                            feedback = '';
                          });
                          s.audio.sfx('star-pop');
                          s.audio.speak('${tokens[i]}', s.language);
                          if (placed.length == tokens.length) mark();
                        } else {
                          setState(
                            () => feedback = s.t(
                              'Try another word',
                              'Coba kata lain',
                            ),
                          );
                          s.audio.sfx('try-again');
                        }
                      },
              ),
            )
            .toList(),
      ),
    ];
  }
}

class _AnswerTile extends StatelessWidget {
  final Json choice;
  final bool enabled, hideLabel, shape, allowAudio;
  final FamilyStore store;
  final VoidCallback onChoose;
  const _AnswerTile({
    required this.choice,
    required this.enabled,
    required this.hideLabel,
    required this.shape,
    required this.allowAudio,
    required this.store,
    required this.onChoose,
  });
  @override
  Widget build(BuildContext context) {
    final label = '${choice['label'] ?? choice['value'] ?? choice['id']}',
        long = choice['art'] == null && label.length > 18;
    final button = Semantics(
      label: label,
      button: true,
      enabled: enabled,
      excludeSemantics: true,
      onTap: enabled ? onChoose : null,
      child: PressFeedback(
        enabled: enabled,
        child: FilledButton.tonal(
          onPressed: enabled ? onChoose : null,
          style: FilledButton.styleFrom(
            minimumSize: const Size(72, 96),
            padding: const EdgeInsets.all(8),
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (shape)
                CustomPaint(
                  size: const Size(70, 70),
                  painter: ShapePainter('${choice['value']}'),
                ),
              if (choice['art'] != null)
                Art(learningArt(choice['art']), height: 90),
              if (label.length == 1)
                LearningGlyph(label)
              else if (!hideLabel)
                // Short labels shrink to fit narrow phones instead of breaking.
                long
                    ? Text(
                        label,
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 23,
                          fontFamily: 'Andika',
                        ),
                      )
                    : FittedBox(
                        fit: BoxFit.scaleDown,
                        child: Text(
                          label,
                          maxLines: 1,
                          style: const TextStyle(
                            fontSize: 23,
                            fontFamily: 'Andika',
                          ),
                        ),
                      ),
            ],
          ),
        ),
      ),
    );
    final hear =
        allowAudio && !shape && choice['art'] == null && label.length > 1
        ? SizedBox(
            width: 72,
            height: 72,
            child: IconButton(
              tooltip: store.t('Listen: $label', 'Dengar: $label'),
              onPressed: () => store.audio.speak(label, store.language),
              icon: const WophIcon(Icons.volume_up_rounded, size: 32),
            ),
          )
        : null;
    return long && hear != null
        ? Row(
            children: [
              Expanded(child: button),
              const SizedBox(width: 12),
              hear,
            ],
          )
        : Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [button, ?hear],
          );
  }
}

class TwinsGrid extends StatefulWidget {
  final Json definition;
  final VoidCallback onComplete;
  const TwinsGrid({
    super.key,
    required this.definition,
    required this.onComplete,
  });
  @override
  State<TwinsGrid> createState() => _TwinsState();
}

class _TwinsState extends State<TwinsGrid> {
  late final board = TwinBoard(widget.definition);
  int cell(Offset p, double width) =>
      (p.dy / (width / board.size)).floor() * board.size +
      (p.dx / (width / board.size)).floor();
  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, c) {
      final width = min(c.maxWidth, 560.0);
      return Center(
        child: SizedBox(
          width: width,
          height: width,
          child: GestureDetector(
            onPanStart: (d) {
              setState(() => board.start(cell(d.localPosition, width)));
            },
            onPanUpdate: (d) {
              setState(() => board.move(cell(d.localPosition, width)));
            },
            onPanEnd: (_) {
              setState(board.finish);
              if (board.complete) widget.onComplete();
            },
            child: CustomPaint(
              painter: _TwinPainter(board),
              child: GridView.builder(
                physics: const NeverScrollableScrollPhysics(),
                itemCount: board.size * board.size,
                gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: board.size,
                ),
                itemBuilder: (context, i) {
                  final p = board.endpoint(i);
                  return IgnorePointer(
                    child: Container(
                      margin: const EdgeInsets.all(3),
                      decoration: BoxDecoration(
                        color: p == null
                            ? Colors.white.withValues(alpha: .5)
                            : WophDesign.colors[board.pairs.indexOf(p) % 4],
                        borderRadius: BorderRadius.circular(16),
                      ),
                      alignment: Alignment.center,
                      child: p == null
                          ? null
                          : LearningGlyph(
                              p['letters'][(p['ends'] as List).indexOf(i)],
                              height: 64,
                            ),
                    ),
                  );
                },
              ),
            ),
          ),
        ),
      );
    },
  );
}

class _TwinPainter extends CustomPainter {
  final TwinBoard board;
  _TwinPainter(this.board);
  @override
  void paint(Canvas canvas, Size size) {
    final step = size.width / board.size;
    for (final e in board.routes.entries) {
      final paint = Paint()
        ..color = Colors.deepPurple.withValues(alpha: .5)
        ..strokeWidth = step * .23
        ..style = PaintingStyle.stroke
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;
      final path = Path();
      for (var i = 0; i < e.value.length; i++) {
        final n = e.value[i],
            x = (n % board.size + .5) * step,
            y = (n ~/ board.size + .5) * step;
        if (i == 0) {
          path.moveTo(x, y);
        } else {
          path.lineTo(x, y);
        }
      }
      canvas.drawPath(path, paint);
    }
  }

  @override
  bool shouldRepaint(covariant _TwinPainter oldDelegate) => true;
}

class DrawingBoard extends StatefulWidget {
  final Json question;
  final bool free;
  final VoidCallback onComplete;
  final VoidCallback? onStroke;
  final String language;
  const DrawingBoard({
    super.key,
    required this.question,
    required this.onComplete,
    this.onStroke,
    this.free = false,
    this.language = 'en',
  });
  @override
  State<DrawingBoard> createState() => _DrawingState();
}

class _DrawingState extends State<DrawingBoard>
    with SingleTickerProviderStateMixin {
  // Before each stroke a glowing dot glides along it, showing pre-readers
  // where to start and which way to go. Off under reduce-motion.
  late final demo = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1800),
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (widget.free || reduceMotion(context)) {
      demo.stop();
    } else if (!demo.isAnimating) {
      demo.repeat();
    }
  }

  @override
  void dispose() {
    demo.dispose();
    super.dispose();
  }

  /// Point at [t] (0–1) along the current stroke, while it is untouched.
  Offset? demoAt(double t) {
    if (widget.free || done || point > 0 || stroke >= targets.length) {
      return null;
    }
    final line = targets[stroke];
    if (line.length < 2) return null;
    var total = 0.0;
    for (var i = 1; i < line.length; i++) {
      total += (line[i] - line[i - 1]).distance;
    }
    var left = total * Curves.easeInOut.transform(t);
    for (var i = 1; i < line.length; i++) {
      final seg = (line[i] - line[i - 1]).distance;
      if (left <= seg && seg > 0) {
        return Offset.lerp(line[i - 1], line[i], left / seg);
      }
      left -= seg;
    }
    return line.last;
  }

  final lines = <List<Offset>>[];
  int stroke = 0, point = 0;
  bool done = false;
  double length = 0;
  late final trackers = (widget.question['strokes'] as List? ?? [])
      .map(
        (raw) =>
            TraceStroke((raw as List).map((p) => List<num>.from(p)).toList()),
      )
      .toList();
  List<List<Offset>> get targets => trackers
      .map((t) => t.points.map((p) => Offset(p.x, p.y)).toList())
      .toList();
  void update(Offset position, double scale) {
    if (done) return;
    final p = position / scale;
    if (widget.free) {
      if (p.dx < 0 || p.dy < 0 || p.dx > 300 || p.dy > 300) return;
      if (lines.isEmpty) lines.add([]);
      final last = lines.last;
      if (last.isNotEmpty) length += (last.last - p).distance;
      setState(() => last.add(p));
      return;
    }
    if (stroke >= trackers.length) return;
    final tracker = trackers[stroke];
    if (!tracker.move(Point(p.dx, p.dy))) return;
    setState(() {
      point = tracker.index;
      if (lines.length <= stroke) lines.add([]);
      lines[stroke] = tracker.points
          .take(point + 1)
          .map((p) => Offset(p.x, p.y))
          .toList();
      if (tracker.done) {
        stroke++;
        point = 0;
        if (stroke == trackers.length) {
          done = true;
          widget.onComplete();
        } else {
          widget.onStroke?.call();
        }
      }
    });
  }

  @override
  Widget build(BuildContext context) => Column(
    children: [
      LayoutBuilder(
        builder: (context, c) {
          final width = min(c.maxWidth, 540.0), scale = width / 300;
          return SizedBox(
            width: width,
            height: width,
            child: GestureDetector(
              onPanStart: (d) {
                if (widget.free) {
                  lines.add([]);
                } else if (stroke < trackers.length) {
                  final p = d.localPosition / scale;
                  trackers[stroke].start(Point(p.dx, p.dy));
                }
                update(d.localPosition, scale);
              },
              onPanEnd: (_) {
                if (stroke < trackers.length) trackers[stroke].stop();
              },
              onPanUpdate: (d) => update(d.localPosition, scale),
              child: AnimatedBuilder(
                animation: demo,
                builder: (context, _) => CustomPaint(
                  painter: _DrawingPainter(
                    lines,
                    targets,
                    stroke,
                    point,
                    widget.free ? '${widget.question['word']}' : null,
                    demo: demo.isAnimating ? demoAt(demo.value) : null,
                  ),
                ),
              ),
            ),
          );
        },
      ),
      Wrap(
        alignment: WrapAlignment.center,
        spacing: 12,
        runSpacing: 8,
        children: [
          TextButton.icon(
            style: TextButton.styleFrom(
              minimumSize: const Size(120, 56),
              textStyle: const TextStyle(fontFamily: 'Fredoka', fontSize: 20),
            ),
            icon: const WophIcon(Icons.replay_rounded, size: 28),
            onPressed: () => setState(() {
              lines.clear();
              for (final tracker in trackers) {
                tracker.reset();
              }
              stroke = 0;
              point = 0;
              done = false;
              length = 0;
            }),
            label: Text(widget.language == 'id' ? 'Ulangi' : 'Again'),
          ),
          if (widget.free)
            FilledButton.icon(
              icon: const WophIcon(Icons.check_rounded, size: 28),
              onPressed: length < 90
                  ? null
                  : () {
                      setState(() => done = true);
                      widget.onComplete();
                    },
              label: Text(
                widget.language == 'id' ? 'Sudah berlatih' : 'I practised',
              ),
            ),
        ],
      ),
    ],
  );
}

class _DrawingPainter extends CustomPainter {
  final List<List<Offset>> lines, targets;
  final int stroke, point;
  final String? word;
  final Offset? demo;
  _DrawingPainter(
    this.lines,
    this.targets,
    this.stroke,
    this.point,
    this.word, {
    this.demo,
  });
  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 300);
    canvas.clipRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(0, 0, 300, 300),
        const Radius.circular(24),
      ),
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(0, 0, 300, 300),
        const Radius.circular(24),
      ),
      Paint()..color = Colors.white,
    );
    if (word != null) {
      final text = TextPainter(
        text: TextSpan(
          text: word,
          style: const TextStyle(
            fontFamily: 'Andika',
            fontSize: 48,
            color: Color(0xffdfd7e9),
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout(maxWidth: 280);
      text.paint(canvas, Offset((300 - text.width) / 2, 125));
    }
    for (final line in targets) {
      final path = Path();
      for (var i = 0; i < line.length; i++) {
        if (i == 0) {
          path.moveTo(line[i].dx, line[i].dy);
        } else {
          path.lineTo(line[i].dx, line[i].dy);
        }
      }
      canvas.drawPath(
        path,
        Paint()
          ..color = const Color(0xffe4d9eb)
          ..strokeWidth = 24
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );
    }
    for (final line in lines) {
      if (line.isEmpty) continue;
      final path = Path()..moveTo(line.first.dx, line.first.dy);
      for (final p in line.skip(1)) {
        path.lineTo(p.dx, p.dy);
      }
      canvas.drawPath(
        path,
        Paint()
          ..color = WophDesign.purple
          ..strokeWidth = 12
          ..style = PaintingStyle.stroke
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );
    }
    if (stroke < targets.length && point < targets[stroke].length) {
      final p = targets[stroke][point];
      canvas.drawCircle(p, 17, Paint()..color = const Color(0xffffce47));
      if (point + 1 < targets[stroke].length) {
        final d = targets[stroke][point + 1] - p, angle = atan2(d.dy, d.dx);
        canvas.save();
        canvas.translate(p.dx, p.dy);
        canvas.rotate(angle);
        canvas.drawPath(
          Path()
            ..moveTo(-7, -5)
            ..lineTo(5, 0)
            ..lineTo(-7, 5),
          Paint()
            ..color = WophDesign.ink
            ..strokeWidth = 3
            ..style = PaintingStyle.stroke
            ..strokeCap = StrokeCap.round,
        );
        canvas.restore();
      }
    }
    if (demo != null) {
      canvas.drawCircle(demo!, 20, Paint()..color = const Color(0x55ff9f1c));
      canvas.drawCircle(demo!, 11, Paint()..color = const Color(0xffff9f1c));
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _DrawingPainter oldDelegate) => true;
}

/// Completion reward: a new sticker every few lessons, otherwise how close the
/// next one is, drawn as dots so pre-readers can count them.
class _StickerReward extends StatelessWidget {
  final FamilyStore store;
  final int before;
  const _StickerReward({required this.store, required this.before});
  @override
  Widget build(BuildContext context) {
    final now = Progress.stickersEarned(store);
    final fresh = now > before && now > 0;
    final left = Progress.lessonsToNextSticker(store);
    final done = Progress.lessonsPerSticker - left;
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(28),
      ),
      child: fresh
          ? Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                SunRays(
                  size: 170,
                  child: PopIn(
                    delayMs: 1100,
                    child: Art(
                      'words/${Progress.stickers[now - 1]}-3d-v2.webp',
                      height: 96,
                    ),
                  ),
                ),
                const SizedBox(width: 14),
                Flexible(
                  child: Text(
                    store.t('New sticker!', 'Stiker baru!'),
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                ),
              ],
            )
          : Semantics(
              label: store.t(
                '$left more to the next sticker',
                '$left lagi menuju stiker berikutnya',
              ),
              excludeSemantics: true,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const WophIcon(Icons.card_giftcard_rounded, size: 36),
                  const SizedBox(width: 12),
                  for (var i = 0; i < Progress.lessonsPerSticker; i++)
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 4),
                      child: Icon(
                        i < done ? Icons.circle : Icons.circle_outlined,
                        size: 22,
                        color: const Color(0xffff9f1c),
                      ),
                    ),
                ],
              ),
            ),
    );
  }
}
