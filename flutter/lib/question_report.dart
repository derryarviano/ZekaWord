import 'dart:math';
import 'package:flutter/material.dart';
import 'services.dart';

class QuestionReportButton extends StatelessWidget {
  final FamilyStore store;
  final String activity, question;
  const QuestionReportButton({
    super.key,
    required this.store,
    required this.activity,
    required this.question,
  });
  String uuid() {
    final bytes = List.generate(16, (_) => Random.secure().nextInt(256));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    final h = bytes.map((n) => n.toRadixString(16).padLeft(2, '0')).join();
    return '${h.substring(0, 8)}-${h.substring(8, 12)}-${h.substring(12, 16)}-${h.substring(16, 20)}-${h.substring(20)}';
  }

  @override
  Widget build(BuildContext context) => IconButton(
    tooltip: store.t('Report question', 'Lapor soal'),
    icon: const Icon(Icons.flag_outlined),
    onPressed: () {
      String? category;
      bool busy = false;
      String message = '', id = uuid();
      showDialog<void>(
        context: context,
        builder: (context) => StatefulBuilder(
          builder: (context, update) => AlertDialog(
            title: Text(store.t('Report question', 'Lapor soal')),
            content: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                DropdownButtonFormField<String>(
                  initialValue: category,
                  decoration: InputDecoration(
                    labelText: store.t('What went wrong?', 'Apa masalahnya?'),
                  ),
                  items:
                      {
                            'audio': store.t('Audio', 'Audio'),
                            'image': store.t('Image', 'Gambar'),
                            'answer': store.t(
                              'Question or answer',
                              'Soal atau jawaban',
                            ),
                            'controls': store.t(
                              'Buttons or controls',
                              'Tombol atau cara bermain',
                            ),
                            'other': store.t('Other', 'Lainnya'),
                          }.entries
                          .map(
                            (e) => DropdownMenuItem(
                              value: e.key,
                              child: Text(e.value),
                            ),
                          )
                          .toList(),
                  onChanged: busy
                      ? null
                      : (value) => update(() {
                          category = value;
                          id = uuid();
                        }),
                ),
                if (message.isNotEmpty)
                  Padding(
                    padding: const EdgeInsets.only(top: 16),
                    child: Semantics(liveRegion: true, child: Text(message)),
                  ),
              ],
            ),
            actions: [
              TextButton(
                onPressed: busy ? null : () => Navigator.pop(context),
                child: Text(store.t('Back', 'Kembali')),
              ),
              FilledButton(
                onPressed: category == null || busy
                    ? null
                    : () async {
                        update(() => busy = true);
                        try {
                          final encoded = question.runes
                              .map(
                                (n) =>
                                    RegExp(
                                      r'^[A-Za-z0-9_:-]$',
                                    ).hasMatch(String.fromCharCode(n))
                                    ? String.fromCharCode(n)
                                    : '_${n.toRadixString(16)}_',
                              )
                              .join();
                          if (encoded.length > 140) {
                            throw StateError('Question reference too long');
                          }
                          await store.api.call('question-reports', {
                            'id': id,
                            'activity': activity,
                            'question': encoded,
                            'language': store.language,
                            'category': category,
                            'version': store.serverContentVersion,
                          });
                          if (context.mounted) {
                            update(
                              () => message = store.t(
                                'Report received. Thank you!',
                                'Laporan diterima. Terima kasih!',
                              ),
                            );
                          }
                        } catch (_) {
                          if (context.mounted) {
                            update(
                              () => message = store.t(
                                'Not sent. Please retry.',
                                'Belum terkirim. Silakan coba lagi.',
                              ),
                            );
                          }
                        } finally {
                          if (context.mounted) update(() => busy = false);
                        }
                      },
                child: Text(store.t('Send report', 'Kirim laporan')),
              ),
            ],
          ),
        ),
      );
    },
  );
}
