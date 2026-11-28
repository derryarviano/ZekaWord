import 'dart:math';

/// Child-tolerant pronunciation judge for WOPH speaking practice.
///
/// Runs fully on-device on the transcripts returned by Android's on-device
/// recognizer. No audio is stored or uploaded; only text alternatives are
/// compared against the target word.
///
/// Children aged 2–5 commonly:
/// * swap voiced/unvoiced pairs (b/p, d/t, g/k),
/// * say r as l or w ("cadel"), th as d/f, sh/ch/j/z as s,
/// * drop final consonants or whole syllables ("kuci" for "kucing"),
/// * get split into two recognizer words ("mata hari").
/// The judge folds those differences into a phonetic key and scores
/// similarity generously, so a recognisable attempt is rewarded.
enum SpeechTier { great, good, close, miss, silent }

class SpeechVerdict {
  final SpeechTier tier;
  final double score;
  final String heard;
  const SpeechVerdict(this.tier, this.score, this.heard);

  /// Counted as a correct answer.
  bool get accepted => tier == SpeechTier.great || tier == SpeechTier.good;

  /// Stars shown to the child (0–3).
  int get stars => switch (tier) {
    SpeechTier.great => 3,
    SpeechTier.good => 2,
    SpeechTier.close => 1,
    _ => 0,
  };

  Map<String, Object> toJson() => {
    'tier': tier.name,
    'score': (score * 100).round(),
  };
}

abstract final class SpeechJudge {
  static const _accents = {
    'á': 'a', 'à': 'a', 'â': 'a', 'ä': 'a', 'é': 'e', 'è': 'e', 'ê': 'e', //
    'ë': 'e', 'í': 'i', 'ì': 'i', 'î': 'i', 'ï': 'i', 'ó': 'o', 'ò': 'o',
    'ô': 'o', 'ö': 'o', 'ú': 'u', 'ù': 'u', 'û': 'u', 'ü': 'u', 'ñ': 'n',
    'ç': 'c',
  };

  static String normalize(String text) {
    final lower = text.toLowerCase();
    final b = StringBuffer();
    for (final ch in lower.split('')) {
      final c = _accents[ch] ?? ch;
      b.write(RegExp(r'[a-z]').hasMatch(c) ? c : ' ');
    }
    return b.toString().trim().replaceAll(RegExp(r'\s+'), ' ');
  }

  /// Folds sounds that young children commonly confuse.
  static String phoneticKey(String word, String language) {
    var w = normalize(word).replaceAll(' ', '');
    if (w.isEmpty) return w;
    final rules = language == 'id'
        ? const [
            ['ng', 'n'],
            ['ny', 'n'],
            ['kh', 'k'],
            ['sy', 's'],
            ['dz', 's'],
            ['q', 'k'],
            ['x', 'ks'],
            ['c', 's'],
            ['j', 's'],
            ['z', 's'],
            ['v', 'p'],
            ['f', 'p'],
            ['b', 'p'],
            ['d', 't'],
            ['g', 'k'],
            ['r', 'l'],
            ['w', 'u'],
            ['y', 'i'],
            ['h', ''],
          ]
        : const [
            ['tch', 's'],
            ['ph', 'p'],
            ['th', 't'],
            ['sh', 's'],
            ['ch', 's'],
            ['ck', 'k'],
            ['ng', 'n'],
            ['wh', 'u'],
            ['qu', 'ku'],
            ['q', 'k'],
            ['x', 'ks'],
            ['c', 'k'],
            ['j', 's'],
            ['z', 's'],
            ['v', 'p'],
            ['f', 'p'],
            ['b', 'p'],
            ['d', 't'],
            ['g', 'k'],
            ['r', 'l'],
            ['w', 'u'],
            ['y', 'i'],
            ['h', ''],
          ];
    // English silent final e: "cake" -> "cak".
    if (language != 'id' && w.length > 3 && w.endsWith('e')) {
      w = w.substring(0, w.length - 1);
    }
    for (final r in rules) {
      w = w.replaceAll(r[0], r[1]);
    }
    // Collapse doubled sounds: "apple" -> "apl".
    final b = StringBuffer();
    for (var i = 0; i < w.length; i++) {
      if (i == 0 || w[i] != w[i - 1]) b.write(w[i]);
    }
    return b.toString();
  }

  /// Edit distance. Vowel swaps cost full: a discount let different words
  /// ("kapal" for mobil) pass; children's real slips are covered by folding.
  static double _distance(String a, String b) {
    final m = a.length, n = b.length;
    var prev = List<double>.generate(n + 1, (j) => j.toDouble());
    for (var i = 1; i <= m; i++) {
      final cur = List<double>.filled(n + 1, 0)..[0] = i.toDouble();
      for (var j = 1; j <= n; j++) {
        final x = a[i - 1], y = b[j - 1];
        final sub = x == y ? 0.0 : 1.0;
        cur[j] = min(min(prev[j] + 1, cur[j - 1] + 1), prev[j - 1] + sub);
      }
      prev = cur;
    }
    return prev[n];
  }

  static double similarity(String heard, String target, String language) {
    final h = phoneticKey(heard, language), t = phoneticKey(target, language);
    if (h.isEmpty || t.isEmpty) return 0;
    if (h == t) return 1;
    var score = 1 - _distance(h, t) / max(h.length, t.length);
    // Truncated attempt ("kuci" for "kucing", "matari" for "matahari"):
    // reward a heard word that keeps the start of the target.
    if (t.length >= 4 && h.length >= 2 && h.length < t.length) {
      final prefix = t.substring(0, h.length);
      final head = 1 - _distance(h, prefix) / h.length;
      final coverage = h.length / t.length;
      if (head >= .75 && coverage >= .5) {
        score = max(score, .6 + .25 * coverage);
      }
    }
    return score.clamp(0, 1).toDouble();
  }

  /// Candidate phrases from every recognizer alternative: the full phrase,
  /// each word, and each adjacent pair (recognizers often split long words).
  static Iterable<String> _candidates(List<String> alternatives) sync* {
    for (final alt in alternatives) {
      final norm = normalize(alt);
      if (norm.isEmpty) continue;
      yield norm;
      final words = norm.split(' ');
      for (var i = 0; i < words.length; i++) {
        yield words[i];
        if (i + 1 < words.length) yield '${words[i]}${words[i + 1]}';
      }
    }
  }

  /// Thresholds loosen for short words, where one sound is a big share.
  static SpeechVerdict judge({
    required String target,
    required List<String> alternatives,
    required String language,
    bool voiced = false,
  }) {
    var best = 0.0, bestText = '';
    for (final c in _candidates(alternatives)) {
      final s = similarity(c, target, language);
      if (s > best) {
        best = s;
        bestText = c;
      }
    }
    final heardAnything = alternatives.any((a) => normalize(a).isNotEmpty);
    if (!heardAnything) {
      return SpeechVerdict(voiced ? SpeechTier.miss : SpeechTier.silent, 0, '');
    }
    final short = phoneticKey(target, language).length <= 3;
    final tier = best >= .85
        ? SpeechTier.great
        : best >= (short ? .6 : .55)
        ? SpeechTier.good
        : best >= (short ? .55 : .45)
        ? SpeechTier.close
        : SpeechTier.miss;
    return SpeechVerdict(tier, best, bestText);
  }
}
