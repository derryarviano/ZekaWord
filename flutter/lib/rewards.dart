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

/// Child-facing activity name in the current language.
String activityName(FamilyStore s, String id) {
  const own = {
    'uppercase': ['Uppercase', 'Huruf besar'],
    'lowercase': ['Lowercase', 'Huruf kecil'],
    'twins': ['Twin Connect', 'Pasangan huruf'],
    'shapes': ['Shape Studio', 'Studio bentuk'],
    'digits': ['Number Hop', 'Lompat angka'],
  };
  final pair = own[id];
  if (pair != null) return s.t(pair[0], pair[1]);
  for (final e in s.data['catalog']['engines'] as List) {
    if (e['id'] == id) return '${e['name'][s.language]}';
  }
  return id;
}

/// Parent skill map: how much of each area the child has explored, how it
/// went (recent stars) and which activities are worth revisiting.
class SkillMap extends StatelessWidget {
  final FamilyStore store;
  const SkillMap({super.key, required this.store});
  @override
  Widget build(BuildContext context) {
    final s = store;
    final titles = {
      'sounds': s.t('Sounds & Letters', 'Bunyi & Huruf'),
      'words': s.t('Words & Stories', 'Kata & Cerita'),
      'hands': s.t('Little Hands, Little Voices', 'Tangan Kecil, Suara Kecil'),
    };
    final practice = Progress.needsPractice(s).take(4).toList();
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          s.t('Skill map', 'Peta kemampuan'),
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 8),
        for (final e in titles.entries) ...[
          Builder(
            builder: (context) {
              final a = Progress.area(s, e.key);
              return Semantics(
                label: s.t(
                  '${e.value}: ${a.played} of ${a.total} activities tried, '
                      '${a.stars.toStringAsFixed(1)} stars on average',
                  '${e.value}: ${a.played} dari ${a.total} kegiatan dicoba, '
                      'rata-rata ${a.stars.toStringAsFixed(1)} bintang',
                ),
                excludeSemantics: true,
                child: Padding(
                  padding: const EdgeInsets.symmetric(vertical: 6),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Expanded(
                            child: Text(
                              e.value,
                              style: const TextStyle(
                                fontFamily: 'Fredoka',
                                fontSize: 18,
                              ),
                            ),
                          ),
                          Text('${a.played}/${a.total}'),
                          const SizedBox(width: 10),
                          const Icon(
                            Icons.star_rounded,
                            size: 20,
                            color: Color(0xffffb81c),
                          ),
                          Text(
                            a.played == 0 ? '–' : a.stars.toStringAsFixed(1),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(8),
                        child: LinearProgressIndicator(
                          value: a.total == 0 ? 0 : a.played / a.total,
                          minHeight: 10,
                          backgroundColor: WophDesign.ink.withValues(
                            alpha: .08,
                          ),
                          color: const Color(0xff4cc9b5),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
        if (practice.isNotEmpty) ...[
          const SizedBox(height: 10),
          Text(
            s.t(
              'Worth playing again (Wopi mixes these into “Let’s discover”):',
              'Bagus dimainkan lagi (Wopi menyelipkannya di “Ayo temukan”):',
            ),
          ),
          const SizedBox(height: 6),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final id in practice)
                Chip(
                  avatar: const Icon(Icons.replay_rounded, size: 18),
                  label: Text(activityName(s, id)),
                ),
            ],
          ),
        ],
      ],
    );
  }
}

/// "Email me this week's summary": shown only when the server says the
/// feature is enabled for this account (off by default). Sends aggregate
/// counts built on this device to the account's own address.
class SummaryEmailButton extends StatefulWidget {
  final FamilyStore store;
  const SummaryEmailButton({super.key, required this.store});
  @override
  State<SummaryEmailButton> createState() => _SummaryEmailButtonState();
}

class _SummaryEmailButtonState extends State<SummaryEmailButton> {
  FamilyStore get s => widget.store;
  bool enabled = false, sending = false;

  @override
  void initState() {
    super.initState();
    if (s.account == null) return;
    s.api
        .call('parent/summary/status')
        .then((v) {
          if (mounted) setState(() => enabled = v['enabled'] == true);
        })
        .catchError((_) {});
  }

  Future<bool> unlock() async {
    final controller = TextEditingController();
    final password = await showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(
          s.t('Confirm with your password', 'Konfirmasi dengan kata sandi'),
        ),
        content: TextField(
          controller: controller,
          obscureText: true,
          autofocus: true,
          decoration: InputDecoration(labelText: s.t('Password', 'Kata sandi')),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(s.t('Back', 'Kembali')),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, controller.text),
            child: Text(s.t('Continue', 'Lanjut')),
          ),
        ],
      ),
    );
    controller.dispose();
    if (password == null || password.isEmpty) return false;
    try {
      await s.api.call('parent/unlock', {'password': password});
      return true;
    } catch (_) {
      return false;
    }
  }

  Future<void> send({bool retried = false}) async {
    setState(() => sending = true);
    String message;
    try {
      await s.api.call('parent/summary/send', {
        'summary': Progress.weeklySummary(s, DateTime.now()),
      });
      message = s.t(
        'Sent to ${s.account?['email'] ?? 'your email'}.',
        'Terkirim ke ${s.account?['email'] ?? 'email Anda'}.',
      );
    } on ApiException catch (e) {
      if (e.status == 403 && !retried && '$e'.contains('Parent gate')) {
        if (mounted) setState(() => sending = false);
        if (await unlock()) return send(retried: true);
        return;
      }
      message = e.status == 429
          ? s.t(
              'A summary was already sent today.',
              'Ringkasan sudah dikirim hari ini.',
            )
          : s.t(
              'Could not send. Please try again later.',
              'Belum terkirim. Coba lagi nanti.',
            );
    } catch (_) {
      message = s.t(
        'Could not send. Please try again later.',
        'Belum terkirim. Coba lagi nanti.',
      );
    }
    if (!mounted) return;
    setState(() => sending = false);
    ScaffoldMessenger.of(
      context,
    ).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    if (!enabled) return const SizedBox.shrink();
    return BigAction(
      s.t(
        'Email me this week\'s summary',
        'Kirim ringkasan minggu ini ke email saya',
      ),
      sending ? null : send,
      icon: Icons.mail_rounded,
    );
  }
}

/// Child-facing step before the parent gate: Wopi explains, in words and
/// voice, that this one is for Premium and offers to call a grown-up or
/// keep playing. Returns true when the child asks for a grown-up.
Future<bool> askGrownUp(BuildContext context, FamilyStore s) async {
  final line = s.t(
    'This adventure is in Premium. Ask a grown-up, or play another one!',
    'Petualangan ini ada di Premium. Ajak Ayah atau Bunda, atau main yang lain!',
  );
  s.audio.speak(line, s.language);
  final result = await showModalBottomSheet<bool>(
    context: context,
    backgroundColor: WophDesign.cream,
    showDragHandle: true,
    builder: (context) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(24, 0, 24, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                const LiveWopi(mood: WopiMood.think, height: 110),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    line,
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            BigAction(
              s.t('Call a grown-up', 'Panggil orang tua'),
              () => Navigator.pop(context, true),
              icon: Icons.lock_open_rounded,
            ),
            BigAction(
              s.t('Play another one', 'Main yang lain'),
              () => Navigator.pop(context, false),
              icon: Icons.sports_esports_rounded,
            ),
          ],
        ),
      ),
    ),
  );
  return result == true;
}
