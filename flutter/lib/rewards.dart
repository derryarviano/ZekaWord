import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'play_fx.dart';
import 'progress.dart';

/// "Continue your path": the world picture, its stars so far and a big play
/// button — readable without words.
class ContinueCard extends StatelessWidget {
  final FamilyStore store;
  final Json world;
  final VoidCallback onOpen;
  const ContinueCard({
    super.key,
    required this.store,
    required this.world,
    required this.onOpen,
  });
  @override
  Widget build(BuildContext context) {
    final stars = Progress.worldStars(store, world);
    final done = stars.where((v) => v > 0).length;
    return Semantics(
      button: true,
      label: store.t(
        'Continue ${world['name']['en']}: $done of ${stars.length} done',
        'Lanjutkan ${world['name']['id']}: $done dari ${stars.length} selesai',
      ),
      excludeSemantics: true,
      child: Material(
        color: WophDesign.cream,
        borderRadius: BorderRadius.circular(28),
        clipBehavior: Clip.antiAlias,
        child: InkWell(
          onTap: onOpen,
          child: Row(
            children: [
              Art(
                'worlds/${world['id']}-3d-v1.webp',
                width: 120,
                height: 110,
                fit: BoxFit.cover,
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      world['name'][store.language],
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 4,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        for (final v in stars)
                          Icon(
                            v > 0 ? Icons.star_rounded : Icons.circle_outlined,
                            size: v > 0 ? 26 : 18,
                            color: v > 0
                                ? const Color(0xffffc533)
                                : WophDesign.ink.withValues(alpha: .3),
                          ),
                      ],
                    ),
                  ],
                ),
              ),
              Container(
                width: 64,
                height: 64,
                margin: const EdgeInsets.all(14),
                decoration: const BoxDecoration(
                  color: WophDesign.purple,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.play_arrow_rounded,
                  color: Colors.white,
                  size: 44,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class StickerButton extends StatelessWidget {
  final FamilyStore store;
  final VoidCallback onTap;
  const StickerButton({super.key, required this.store, required this.onTap});
  @override
  Widget build(BuildContext context) {
    final count = Progress.stickersEarned(store);
    return Semantics(
      button: true,
      label: store.t('Sticker book: $count', 'Buku stiker: $count'),
      excludeSemantics: true,
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(24),
        child: Container(
          height: 60,
          padding: const EdgeInsets.symmetric(horizontal: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Art(
                count > 0
                    ? 'words/${Progress.stickers[count - 1]}-3d-v2.webp'
                    : 'words/cat-3d-v2.webp',
                width: 40,
                height: 40,
              ),
              const SizedBox(width: 4),
              Text('$count', style: Theme.of(context).textTheme.titleLarge),
            ],
          ),
        ),
      ),
    );
  }
}

/// The child's sticker collection: earned stickers in colour, the rest as
/// grey silhouettes waiting to be won.
class StickerBook extends StatelessWidget {
  final FamilyStore store;
  const StickerBook({super.key, required this.store});
  @override
  Widget build(BuildContext context) {
    final earned = Progress.stickersEarned(store);
    final left = Progress.lessonsToNextSticker(store);
    return PageFrame(
      title: store.t('My stickers', 'Stikerku'),
      child: ListView(
        padding: const EdgeInsets.all(20),
        children: [
          Row(
            children: [
              const LiveWopi(mood: WopiMood.cheer, height: 100),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  store.t(
                    'Finish $left more to win the next sticker!',
                    'Selesaikan $left lagi untuk stiker berikutnya!',
                  ),
                  style: Theme.of(context).textTheme.titleLarge,
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          LayoutBuilder(
            builder: (context, c) => GridView.count(
              crossAxisCount: c.maxWidth > 600 ? 6 : 4,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: 12,
              crossAxisSpacing: 12,
              children: [
                for (final (i, id) in Progress.stickers.indexed)
                  Semantics(
                    label: i < earned ? id : store.t('Locked', 'Terkunci'),
                    excludeSemantics: true,
                    child: Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: i < earned
                            ? Colors.white
                            : const Color(0xffeee8f3),
                        borderRadius: BorderRadius.circular(22),
                      ),
                      child: i < earned
                          ? Art('words/$id-3d-v2.webp')
                          : ColorFiltered(
                              colorFilter: const ColorFilter.mode(
                                Color(0xffd5cde0),
                                BlendMode.srcIn,
                              ),
                              child: Art('words/$id-3d-v2.webp'),
                            ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Parent view of speaking practice. Only the tier per attempt is kept —
/// never audio or what the recognizer heard.
class SpeechReport extends StatelessWidget {
  final FamilyStore store;
  const SpeechReport({super.key, required this.store});
  @override
  Widget build(BuildContext context) {
    final tiers = Progress.speechTiers(store);
    if (tiers.isEmpty) {
      return Text(
        store.t(
          'Speaking practice will appear here after the first speaking game.',
          'Latihan bicara akan muncul di sini setelah permainan bicara pertama.',
        ),
      );
    }
    final fluent = Progress.fluentWords(store).toSet();
    final totals = <String, int>{};
    for (final t in tiers.values) {
      t.forEach((k, v) => totals[k] = (totals[k] ?? 0) + v);
    }
    String n(String k) => '${totals[k] ?? 0}';
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          store.t('Speaking practice', 'Latihan bicara'),
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 6),
        Text(
          store.t(
            '${fluent.length} of ${tiers.length} words said clearly',
            '${fluent.length} dari ${tiers.length} kata sudah diucapkan dengan jelas',
          ),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            for (final id in tiers.keys)
              Chip(
                avatar: Icon(
                  fluent.contains(id)
                      ? Icons.check_circle_rounded
                      : Icons.more_horiz_rounded,
                  color: fluent.contains(id)
                      ? const Color(0xff35b6a4)
                      : WophDesign.ink.withValues(alpha: .5),
                ),
                label: Text(Progress.speechWord(store, id)),
                backgroundColor: fluent.contains(id)
                    ? const Color(0xffe3f6ef)
                    : Colors.white,
              ),
          ],
        ),
        const SizedBox(height: 10),
        Text(
          store.t(
            'Attempts: ${n('great')} clear · ${n('good')} good · ${n('close')} almost · ${n('miss')} try again · ${n('silent')} silent. Only these counts are kept, never the voice or the words heard.',
            'Percobaan: ${n('great')} jelas · ${n('good')} bagus · ${n('close')} hampir · ${n('miss')} coba lagi · ${n('silent')} diam. Hanya jumlah ini yang disimpan, bukan suara atau kata yang terdengar.',
          ),
          style: TextStyle(
            fontSize: 14,
            color: WophDesign.ink.withValues(alpha: .7),
          ),
        ),
      ],
    );
  }
}

/// Today's goal as three suns that light up — countable without reading.
const _sun = Icon(Icons.wb_sunny_rounded, size: 34, color: Color(0xffff9f1c));

class DailyGoal extends StatelessWidget {
  final FamilyStore store;
  final DateTime now;

  /// Suns from this index on were lit since the child last saw home and
  /// pop in; null shows them still.
  final int? litFrom;
  const DailyGoal({
    super.key,
    required this.store,
    required this.now,
    this.litFrom,
  });
  @override
  Widget build(BuildContext context) {
    final done = Progress.lessonsToday(store, now);
    const goal = Progress.dailyGoal;
    return Semantics(
      label: store.t(
        'Today: ${done.clamp(0, goal)} of $goal',
        'Hari ini: ${done.clamp(0, goal)} dari $goal',
      ),
      excludeSemantics: true,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          for (var i = 0; i < goal; i++)
            Padding(
              padding: const EdgeInsets.only(right: 4),
              child: i < done
                  ? (litFrom != null && i >= litFrom!
                        ? PopIn(
                            delayMs: 300 + 250 * (i - litFrom!),
                            child: _sun,
                          )
                        : _sun)
                  : Icon(
                      Icons.wb_sunny_outlined,
                      size: 30,
                      color: WophDesign.ink.withValues(alpha: .3),
                    ),
            ),
          if (done >= goal) ...[
            const SizedBox(width: 6),
            Text(
              store.t('Done today!', 'Hebat hari ini!'),
              style: Theme.of(context).textTheme.titleMedium,
            ),
          ],
        ],
      ),
    );
  }
}
