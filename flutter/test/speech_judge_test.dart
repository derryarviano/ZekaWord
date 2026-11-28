import 'package:flutter_test/flutter_test.dart';
import 'package:woph/speech_judge.dart';

SpeechVerdict j(String target, List<String> heard, [String lang = 'en']) =>
    SpeechJudge.judge(target: target, alternatives: heard, language: lang);

void main() {
  group('accepts typical toddler speech', () {
    final accepted = <(String, List<String>, String)>[
      ('cat', ['cat'], 'en'),
      ('cat', ['kat'], 'en'),
      ('cat', ['cap'], 'en'),
      ('bus', ['bass'], 'en'),
      ('bus', ['puss'], 'en'),
      ('rabbit', ['wabbit'], 'en'),
      ('three', ['free'], 'en'),
      ('fish', ['fis'], 'en'),
      ('banana', ['nana'], 'en'),
      ('elephant', ['elepan'], 'en'),
      ('kucing', ['kuci'], 'id'),
      ('kucing', ['ucing'], 'id'),
      ('matahari', ['mata hari'], 'id'),
      ('matahari', ['matali'], 'id'),
      ('rumah', ['lumah'], 'id'),
      ('gelas', ['kelas'], 'id'),
      ('sepeda', ['sepeda motor'], 'id'),
      ('cup', ['a cup please', 'cop'], 'en'),
    ];
    for (final (target, heard, lang) in accepted) {
      test('$target <- $heard', () {
        final v = j(target, heard, lang);
        expect(v.accepted, isTrue, reason: 'score ${v.score} tier ${v.tier}');
      });
    }
  });

  group('rejects a different word', () {
    final rejected = <(String, List<String>, String)>[
      ('cat', ['sun'], 'en'),
      ('bus', ['dog'], 'en'),
      ('sun', ['bus'], 'en'),
      ('kucing', ['meja'], 'id'),
      ('matahari', ['bulan'], 'id'),
    ];
    for (final (target, heard, lang) in rejected) {
      test('$target <- $heard', () {
        expect(j(target, heard, lang).accepted, isFalse);
      });
    }
  });

  group('a different word is a plain miss, never "close" twice', () {
    final wrong = <(String, List<String>, String)>[
      ('mobil', ['kapal'], 'id'),
      ('kucing', ['kupu'], 'id'),
      ('kucing', ['meja'], 'id'),
      ('rumah', ['bola'], 'id'),
      ('sun', ['moon'], 'en'),
    ];
    for (final (target, heard, lang) in wrong) {
      test('$target <- $heard', () {
        expect(j(target, heard, lang).tier, SpeechTier.miss);
      });
    }
  });

  test('a partial attempt is "close", inviting one more try', () {
    expect(j('crocodile', ['coco']).tier, SpeechTier.close);
  });

  test('silence and unclear voice are distinguished', () {
    expect(j('cat', []).tier, SpeechTier.silent);
    expect(
      SpeechJudge.judge(
        target: 'cat',
        alternatives: [''],
        language: 'en',
        voiced: true,
      ).tier,
      SpeechTier.miss,
    );
  });

  test('exact answer earns three stars', () {
    expect(j('apple', ['Apple!']).stars, 3);
  });
}
