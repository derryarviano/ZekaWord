import 'dart:convert';
import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';

class BookMaker extends StatefulWidget {
  final FamilyStore store;
  final VoidCallback onComplete;
  const BookMaker({super.key, required this.store, required this.onComplete});
  @override
  State<BookMaker> createState() => _BookMakerState();
}

class _BookMakerState extends State<BookMaker> {
  int step = 0;
  Json? place, object;
  String? character;
  bool saved = false;
  FamilyStore get s => widget.store;
  @override
  void dispose() {
    s.audio.stopNarration();
    super.dispose();
  }

  final characters = {
    'Wopi': 'wopi-professor-v1.webp',
    'Bipi': 'characters/bipi-animal-v1.webp',
    'Mimo': 'characters/mimo-animal-v1.webp',
    'Lumi': 'characters/lumi-animal-v1.webp',
  };
  List<String> get lines => List<String>.from(
    s.data['books'][s
        .language][place!['id']]['lines'][character][object!['art']],
  );
  @override
  Widget build(BuildContext context) {
    if (step == 3) {
      return Column(
        children: [
          Art('worlds/${place!['id']}-3d-v1.webp', height: 150),
          Art(characters[character]!, height: 120),
          for (final line in lines)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: InkWell(
                onTap: () => s.audio.speak(line, s.language),
                child: Text(
                  line,
                  style: const TextStyle(fontSize: 24, height: 1.5),
                ),
              ),
            ),
          BigAction(s.t('Read my book', 'Bacakan bukuku'), () async {
            for (final line in lines) {
              if (!await s.audio.speak(line, s.language)) break;
            }
          }),
          BigAction(
            s.t('Save my book', 'Simpan bukuku'),
            saved
                ? null
                : () async {
                    final books =
                        jsonDecode(
                              s.preferences.getString('created-books-v1') ??
                                  '[]',
                            )
                            as List;
                    books.add({
                      'id': 'book-${DateTime.now().microsecondsSinceEpoch}',
                      'profileId': 'profile:${s.profileId}',
                      'language': s.language,
                      'createdAt': DateTime.now().millisecondsSinceEpoch,
                      'place': place!['id'],
                      'character': character,
                      'object': object!['word'],
                      'lines': lines,
                    });
                    final current = books
                        .where(
                          (b) => b['profileId'] == 'profile:${s.profileId}',
                        )
                        .toList();
                    if (current.length > 20) {
                      final old = current
                          .take(current.length - 20)
                          .map((b) => b['id'])
                          .toSet();
                      books.removeWhere((b) => old.contains(b['id']));
                    }
                    await s.preferences.setString(
                      'created-books-v1',
                      jsonEncode(books),
                    );
                    if (!mounted) return;
                    setState(() => saved = true);
                    widget.onComplete();
                  },
          ),
        ],
      );
    }
    final entries = step == 0
        ? (s.data['catalog']['worlds'] as List)
              .map(
                (w) => {
                  'label': w['name'][s.language],
                  'art': 'worlds/${w['id']}-3d-v1.webp',
                  'value': w,
                },
              )
              .toList()
        : step == 1
        ? characters.entries
              .map((c) => {'label': c.key, 'art': c.value, 'value': c.key})
              .toList()
        : (s.data['books'][s.language][place!['id']]['props'] as List)
              .map(
                (w) => {
                  'label': w['word'],
                  'art': learningArt(w['art']),
                  'value': w,
                },
              )
              .toList();
    return Column(
      children: [
        Text(
          [
            s.t('Choose a place', 'Pilih tempat'),
            s.t('Choose a friend', 'Pilih teman'),
            s.t('Choose an object', 'Pilih benda'),
          ][step],
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 16),
        Wrap(
          spacing: 12,
          runSpacing: 16,
          alignment: WrapAlignment.center,
          children: entries
              .map(
                (entry) => SizedBox(
                  width: 130,
                  child: FilledButton.tonal(
                    onPressed: () {
                      setState(() {
                        if (step == 0) {
                          place = entry['value'] as Json;
                        } else if (step == 1) {
                          character = entry['value'] as String;
                        } else {
                          object = entry['value'] as Json;
                        }
                        step++;
                      });
                    },
                    child: Column(
                      children: [
                        Art(entry['art'] as String, height: 90),
                        Text(
                          entry['label'] as String,
                          textAlign: TextAlign.center,
                        ),
                      ],
                    ),
                  ),
                ),
              )
              .toList(),
        ),
      ],
    );
  }
}
