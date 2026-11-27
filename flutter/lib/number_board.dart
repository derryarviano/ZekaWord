import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';

class NumberBoard extends StatefulWidget {
  final Json question;
  final FamilyStore store;
  final VoidCallback onComplete;
  const NumberBoard({
    super.key,
    required this.question,
    required this.store,
    required this.onComplete,
  });
  @override
  State<NumberBoard> createState() => _NumberBoardState();
}

class _NumberBoardState extends State<NumberBoard> {
  final visited = <int>[];
  int get expected => visited.length + 1;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, c) {
      final w = min(c.maxWidth, 560.0), h = w * 1.2;
      final numbers = widget.question['numbers'] as List,
          positions = widget.question['positions'] as List;
      final actor = visited.isEmpty
          ? <num>[12, 92]
          : positions[numbers.indexOf(visited.last)] as List;
      return Center(
        child: ClipRRect(
          borderRadius: BorderRadius.circular(28),
          child: SizedBox(
            width: w,
            height: h,
            child: Stack(
              children: [
                Positioned.fill(
                  child: Art(
                    'ornaments/count-park-3d-v2.webp',
                    fit: BoxFit.cover,
                  ),
                ),
                for (var i = 0; i < numbers.length; i++)
                  Positioned(
                    left: (positions[i][0] as num) / 100 * w - 38,
                    top: (positions[i][1] as num) / 100 * h - 38,
                    width: 76,
                    height: 76,
                    child: Semantics(
                      button: true,
                      label: '${numbers[i]}',
                      selected: visited.contains(numbers[i]),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(24),
                        onTap: () {
                          if (numbers[i] != expected) return;
                          setState(() => visited.add(numbers[i]));
                          const en = [
                                '',
                                'one',
                                'two',
                                'three',
                                'four',
                                'five',
                                'six',
                                'seven',
                                'eight',
                              ],
                              id = [
                                '',
                                'satu',
                                'dua',
                                'tiga',
                                'empat',
                                'lima',
                                'enam',
                                'tujuh',
                                'delapan',
                              ];
                          widget.store.audio.speak(
                            widget.store.language == 'id'
                                ? id[numbers[i]]
                                : en[numbers[i]],
                            widget.store.language,
                          );
                          if (visited.length == numbers.length) {
                            widget.onComplete();
                          }
                        },
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            const Art(
                              'ornaments/count-stump-3d-v2.webp',
                              width: 76,
                              height: 76,
                            ),
                            Opacity(
                              opacity: visited.contains(numbers[i]) ? .5 : 1.0,
                              child: SvgPicture.string(
                                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 110"><path d="${widget.store.data['numberGlyphs']['${numbers[i]}']}" fill="none" stroke="#352b49" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                                height: 54,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                AnimatedPositioned(
                  duration: MediaQuery.disableAnimationsOf(context)
                      ? Duration.zero
                      : const Duration(milliseconds: 260),
                  curve: Curves.easeOutCubic,
                  left: actor[0] / 100 * w - 24,
                  top: actor[1] / 100 * h - 76,
                  width: 48,
                  height: 60,
                  child: const IgnorePointer(
                    child: Art('wopi-professor-v1.webp'),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    },
  );
}
