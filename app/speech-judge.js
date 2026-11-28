// Child-tolerant pronunciation judge for WOPH speaking practice.
// Port of flutter/lib/speech_judge.dart — keep both in sync.
// Runs on the text alternatives from Android's on-device recognizer only;
// no audio is stored or uploaded.
(function (root) {
  'use strict';
  const RULES = {
    id: [['ng', 'n'], ['ny', 'n'], ['kh', 'k'], ['sy', 's'], ['dz', 's'], ['q', 'k'], ['x', 'ks'], ['c', 's'], ['j', 's'], ['z', 's'], ['v', 'p'], ['f', 'p'], ['b', 'p'], ['d', 't'], ['g', 'k'], ['r', 'l'], ['w', 'u'], ['y', 'i'], ['h', '']],
    en: [['tch', 's'], ['ph', 'p'], ['th', 't'], ['sh', 's'], ['ch', 's'], ['ck', 'k'], ['ng', 'n'], ['wh', 'u'], ['qu', 'ku'], ['q', 'k'], ['x', 'ks'], ['c', 'k'], ['j', 's'], ['z', 's'], ['v', 'p'], ['f', 'p'], ['b', 'p'], ['d', 't'], ['g', 'k'], ['r', 'l'], ['w', 'u'], ['y', 'i'], ['h', '']],
  };

  function normalize(text) {
    return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z]+/g, ' ').trim();
  }

  // Folds sounds that young children commonly confuse.
  function phoneticKey(word, language) {
    let w = normalize(word).replace(/ /g, '');
    if (!w) return w;
    if (language !== 'id' && w.length > 3 && w.endsWith('e')) w = w.slice(0, -1);
    for (const [from, to] of RULES[language === 'id' ? 'id' : 'en']) w = w.split(from).join(to);
    let out = '';
    for (let i = 0; i < w.length; i++) if (i === 0 || w[i] !== w[i - 1]) out += w[i];
    return out;
  }

  // Edit distance. Vowel swaps cost full: a discount let different words
  // ("kapal" for mobil) pass; children's real slips are covered by folding.
  function distance(a, b) {
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        const x = a[i - 1], y = b[j - 1];
        const sub = x === y ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + sub);
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function similarity(heard, target, language) {
    const h = phoneticKey(heard, language), t = phoneticKey(target, language);
    if (!h || !t) return 0;
    if (h === t) return 1;
    let score = 1 - distance(h, t) / Math.max(h.length, t.length);
    // Truncated attempt ("kuci" for "kucing"): reward keeping the start.
    if (t.length >= 4 && h.length >= 2 && h.length < t.length) {
      const head = 1 - distance(h, t.slice(0, h.length)) / h.length;
      const coverage = h.length / t.length;
      if (head >= 0.75 && coverage >= 0.5) score = Math.max(score, 0.6 + 0.25 * coverage);
    }
    return Math.min(1, Math.max(0, score));
  }

  // Full phrase, each word, and each adjacent pair ("mata hari").
  function candidates(alternatives) {
    const out = [];
    for (const alt of alternatives) {
      const norm = normalize(alt);
      if (!norm) continue;
      out.push(norm);
      const words = norm.split(' ');
      words.forEach((w, i) => { out.push(w); if (i + 1 < words.length) out.push(w + words[i + 1]); });
    }
    return out;
  }

  // Returns {tier: great|good|close|miss|silent, score, heard, accepted, stars}.
  function judge(target, alternatives, language, voiced) {
    let best = 0, heard = '';
    for (const c of candidates(alternatives || [])) {
      const s = similarity(c, target, language);
      if (s > best) { best = s; heard = c; }
    }
    let tier;
    if (!(alternatives || []).some((a) => normalize(a))) tier = voiced ? 'miss' : 'silent';
    else {
      const short = phoneticKey(target, language).length <= 3;
      tier = best >= 0.85 ? 'great' : best >= (short ? 0.6 : 0.55) ? 'good' : best >= (short ? 0.55 : 0.45) ? 'close' : 'miss';
    }
    const accepted = tier === 'great' || tier === 'good';
    return { tier, score: best, heard, accepted, stars: { great: 3, good: 2, close: 1 }[tier] || 0 };
  }

  const api = { normalize, phoneticKey, similarity, judge };
  root.WophSpeechJudge = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
