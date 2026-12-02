import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screen_time.dart';
import 'lesson.dart';
import 'pets.dart';
import 'account.dart';
import 'premium.dart';
import 'parent_settings.dart';
import 'achievement.dart';
import 'play_fx.dart';
import 'progress.dart';
import 'rewards.dart';
import 'world_path.dart';

void openPage(BuildContext c, Widget page) =>
    Navigator.of(c).push(MaterialPageRoute(builder: (_) => page));
void notice(BuildContext c, Object text) =>
    ScaffoldMessenger.of(c).showSnackBar(SnackBar(content: Text('$text')));

class WelcomeScreen extends StatefulWidget {
  final FamilyStore store;
  const WelcomeScreen({super.key, required this.store});
  @override
  State<WelcomeScreen> createState() => _WelcomeState();
}

class _WelcomeState extends State<WelcomeScreen> {
  FamilyStore get store => widget.store;
  @override
  void initState() {
    super.initState();
    if (store.api.hasSession) {
      WidgetsBinding.instance.addPostFrameCallback((_) async {
        try {
          final value = await store.api.call('me');
          if (!mounted || ModalRoute.of(context)?.isCurrent != true) return;
          store.account = value;
          openPage(context, ProfileScreen(store: store));
        } catch (_) {
          /* Sign-in and local preview remain available. */
        }
      });
    }
  }

  @override
  Widget build(BuildContext context) => PageFrame(
    title: 'WOPH',
    child: ListView(
      padding: const EdgeInsets.all(24),
      children: [
        const Art('woph-logotype.svg', height: 90),
        const SizedBox(height: 24),
        const Art('wopi-professor-v1.webp', height: 270),
        Text(
          store.t(
            'Little words, big discoveries',
            'Kata kecil, penemuan besar',
          ),
          style: Theme.of(context).textTheme.headlineLarge,
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 24),
        BigAction(
          store.t('Let’s begin', 'Ayo mulai'),
          () => openPage(
            context,
            ChildSetup(store: store, onDone: () {}, beforeAccount: true),
          ),
        ),
        TextButton(
          onPressed: () => openPage(context, AuthScreen(store: store)),
          child: Text(
            store.t(
              'Already have an account? Sign in',
              'Sudah punya akun? Masuk',
            ),
          ),
        ),
        if (kDebugMode || const bool.fromEnvironment('WOPH_PREVIEW'))
          TextButton(
            onPressed: () {
              store.select({
                'id': 'local-preview',
                'nickname': 'Little reader',
                'settings': {'language': store.language},
              });
              openPage(context, HomeScreen(store: store));
            },
            child: Text(
              store.t(
                'Explore Flutter preview · on this device',
                'Jelajahi preview Flutter · di perangkat ini',
              ),
            ),
          ),
        TextButton(
          onPressed: () {
            store.language = store.language == 'en' ? 'id' : 'en';
            store.preferences.setString('language', store.language);
            Navigator.pushReplacement(
              context,
              MaterialPageRoute(builder: (_) => WelcomeScreen(store: store)),
            );
          },
          child: const Text('English / Bahasa Indonesia'),
        ),
      ],
    ),
  );
}

class HomeScreen extends StatefulWidget {
  final FamilyStore store;

  /// Defaults to the device clock. Tests inject a fixed local calendar date.
  final DateTime Function()? clock;
  const HomeScreen({super.key, required this.store, this.clock});
  @override
  State<HomeScreen> createState() => _HomeState();
}

class _HomeState extends State<HomeScreen> with WidgetsBindingObserver {
  FamilyStore get s => widget.store;

  // What home last showed, so coins and suns earned in a lesson animate
  // once when the child comes back (and stay still otherwise).
  int? shownCoins, shownToday;

  void remember(int coins, int today) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      shownCoins = coins;
      shownToday = today;
    });
  }

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    s.audio.setHome(true);
    // First visit: a hand points at the play button and Wopi says where to
    // tap — the wordless "big arrow" pre-readers need on day one.
    coach =
        s.preferences.getBool(_coachKey) != true &&
        !s.sessions.any((r) => r['profileId'] == s.profileId);
    if (coach) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && coach) {
          s.audio.speak(
            s.t(
              'Hello! Tap the big play button to start.',
              'Halo! Ketuk tombol main yang besar untuk mulai.',
            ),
            s.language,
          );
        }
      });
    }
  }

  static const _coachKey = 'home-coach-done-v1';
  bool coach = false;

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    s.audio.setHome(false);
    super.dispose();
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    s.audio.setHome(
      state == AppLifecycleState.resumed &&
          ModalRoute.of(context)?.isCurrent == true,
    );
  }

  Future<void> activity(String id) async {
    if (coach) {
      setState(() => coach = false);
      s.preferences.setBool(_coachKey, true);
    }
    if (!s.access.activity(id, s.premium)) {
      if (await askGrownUp(context, s) && mounted) await parent();
      return;
    }
    await s.audio.setHome(false);
    if (!mounted) return;
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => LessonScreen(store: s, engine: id),
      ),
    );
    if (mounted) {
      setState(() {});
      s.audio.setHome(true);
    }
  }

  Future<void> openWorld(Json world) async {
    await s.audio.setHome(false);
    if (!mounted) return;
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => WorldScreen(store: s, world: world),
      ),
    );
    if (mounted) {
      setState(() {});
      s.audio.setHome(true);
    }
  }

  Future<void> parent() async {
    if (await parentGate(context, s) && mounted) {
      await s.audio.setHome(false);
      if (!mounted) return;
      await Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => ParentsScreen(store: s)),
      );
      if (mounted) s.audio.setHome(true);
    }
  }

  @override
  Widget build(BuildContext context) {
    final now = (widget.clock ?? DateTime.now)();
    final today = Progress.lessonsToday(s, now);
    remember(s.pet.coins, today);
    final names = {
      for (final e in s.data['catalog']['engines'])
        e['id']: e['name'][s.language],
    };
    names.addAll({
      'uppercase': s.t('Uppercase', 'Huruf besar'),
      'lowercase': s.t('Lowercase', 'Huruf kecil'),
      'twins': s.t('Twin Connect', 'Pasangan huruf'),
      'shapes': s.t('Shape Studio', 'Studio bentuk'),
      'digits': s.t('Number Hop', 'Lompat angka'),
    });
    const groups = [
      [
        'uppercase',
        'lowercase',
        'twins',
        'sound-hunt',
        'blending',
        'syllables',
      ],
      [
        'syllable-read',
        'spelling',
        'reader',
        'transform',
        'sentences',
        'comprehension',
        'my-book',
        'read-picture',
        'story-first',
      ],
      [
        'word-board',
        'tracing',
        'speech',
        'shapes',
        'digits',
        'listen-point',
        'word-endings',
      ],
    ];
    final titles = [
      s.t('Sounds & Letters', 'Bunyi & Huruf'),
      s.t('Words & Stories', 'Kata & Cerita'),
      s.t('Little Hands, Little Voices', 'Tangan Kecil, Suara Kecil'),
    ];
    return ChildTimeGate(
      store: s,
      child: Scaffold(
        backgroundColor: WophDesign.banana,
        body: Container(
          decoration: const BoxDecoration(
            image: DecorationImage(
              image: AssetImage(
                'assets/art/ornaments/word-world-reference-v2.webp',
              ),
              fit: BoxFit.fitWidth,
              alignment: Alignment.topCenter,
            ),
          ),
          child: SafeArea(
            child: CustomScrollView(
              slivers: [
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 14, 20, 8),
                  sliver: SliverToBoxAdapter(
                    child: Row(
                      children: [
                        const Art('woph-logotype.svg', width: 116, height: 56),
                        const Spacer(),
                        IconButton(
                          tooltip: s.t('Music', 'Musik'),
                          onPressed: () async {
                            await s.audio.toggle();
                            await s.preferences.setBool(
                              'music-enabled',
                              s.audio.enabled,
                            );
                            if (mounted) setState(() {});
                          },
                          icon: WophIcon(
                            s.audio.enabled
                                ? Icons.music_note_rounded
                                : Icons.music_off_rounded,
                            size: 28,
                          ),
                        ),
                        IconButton(
                          tooltip: s.t('Parent area', 'Area orang tua'),
                          onPressed: parent,
                          icon: const WophIcon(Icons.lock_rounded, size: 28),
                        ),
                      ],
                    ),
                  ),
                ),
                SliverPadding(
                  padding: const EdgeInsets.all(20),
                  sliver: SliverToBoxAdapter(
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                s.t(
                                  'Hello, ${s.nickname}!',
                                  'Halo, ${s.nickname}!',
                                ),
                                style: Theme.of(
                                  context,
                                ).textTheme.headlineMedium,
                              ),
                              const SizedBox(height: 12),
                              HintGlow(
                                active: coach,
                                child: BigAction(
                                  s.t('Let’s discover', 'Ayo temukan'),
                                  () => activity(s.nextActivity()),
                                  icon: Icons.play_arrow_rounded,
                                ),
                              ),
                              const SizedBox(height: 6),
                              DailyGoal(
                                store: s,
                                now: now,
                                litFrom:
                                    shownToday != null && today > shownToday!
                                    ? shownToday
                                    : null,
                              ),
                            ],
                          ),
                        ),
                        LiveWopi(
                          height: 160,
                          semanticLabel: s.t('Wopi says hello', 'Wopi menyapa'),
                          onTap: () => s.audio.speak(
                            s.t(
                              'Hello, ${s.nickname}! Let’s play!',
                              'Halo, ${s.nickname}! Ayo bermain!',
                            ),
                            s.language,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                if (Progress.continueWorld(s) case final world?)
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(20, 0, 20, 16),
                    sliver: SliverToBoxAdapter(
                      child: ContinueCard(
                        store: s,
                        world: world,
                        onOpen: () async {
                          await openWorld(world);
                        },
                      ),
                    ),
                  ),
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    child: Row(
                      children: [
                        Expanded(
                          child: BigAction(s.t('My pet', 'Hewanku'), () {
                            s.audio.setHome(false);
                            Navigator.push(
                              context,
                              MaterialPageRoute(
                                builder: (_) => PetScreen(store: s),
                              ),
                            ).then((_) {
                              if (mounted) {
                                setState(() {});
                                s.audio.setHome(true);
                              }
                            });
                          }, icon: Icons.pets_rounded),
                        ),
                        const SizedBox(width: 8),
                        Semantics(
                          label: s.t(
                            '${s.pet.coins} coins',
                            '${s.pet.coins} koin',
                          ),
                          excludeSemantics: true,
                          child: Row(
                            children: [
                              const Icon(
                                Icons.monetization_on_rounded,
                                color: Color(0xffe9a100),
                                size: 30,
                              ),
                              CountUp(
                                value: s.pet.coins,
                                from: shownCoins,
                                style: Theme.of(context).textTheme.titleLarge,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                        StickerButton(
                          store: s,
                          onTap: () => openPage(context, StickerBook(store: s)),
                        ),
                      ],
                    ),
                  ),
                ),
                SliverToBoxAdapter(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(20, 16, 20, 0),
                    child: _DailyWord(
                      store: s,
                      now: (widget.clock ?? DateTime.now)(),
                    ),
                  ),
                ),
                for (var g = 0; g < groups.length; g++) ...[
                  SliverPadding(
                    padding: const EdgeInsets.fromLTRB(20, 28, 20, 14),
                    sliver: SliverToBoxAdapter(
                      child: Text(
                        titles[g],
                        style: Theme.of(context).textTheme.headlineMedium,
                      ),
                    ),
                  ),
                  SliverPadding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    sliver: SliverLayoutBuilder(
                      builder: (context, c) => SliverGrid(
                        gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount:
                              MediaQuery.textScalerOf(context).scale(17) > 22
                              ? (c.crossAxisExtent > 700 ? 4 : 2)
                              : (c.crossAxisExtent > 700 ? 5 : 3),
                          mainAxisSpacing: 16,
                          crossAxisSpacing: 12,
                          childAspectRatio:
                              MediaQuery.textScalerOf(context).scale(17) > 22
                              ? .65
                              : .76,
                        ),
                        delegate: SliverChildBuilderDelegate((context, i) {
                          final id = groups[g][i];
                          return GameTile(
                            id: id,
                            label: names[id] ?? id,
                            locked: !s.access.activity(id, s.premium),
                            index: i,
                            onTap: () => activity(id),
                          );
                        }, childCount: groups[g].length),
                      ),
                    ),
                  ),
                ],
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 32, 20, 14),
                  sliver: SliverToBoxAdapter(
                    child: Text(
                      s.t('Where shall we go?', 'Mau ke mana hari ini?'),
                      style: Theme.of(context).textTheme.headlineMedium,
                    ),
                  ),
                ),
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 40),
                  sliver: SliverList.builder(
                    itemCount: (s.data['catalog']['worlds'] as List).length,
                    itemBuilder: (context, i) {
                      final w = s.data['catalog']['worlds'][i] as Json;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 16),
                        child: InkWell(
                          borderRadius: BorderRadius.circular(28),
                          onTap: () => openWorld(w),
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(28),
                            child: Stack(
                              alignment: Alignment.bottomLeft,
                              children: [
                                Art(
                                  'worlds/${w['id']}-3d-v1.webp',
                                  height: 170,
                                  width: double.infinity,
                                  fit: BoxFit.cover,
                                ),
                                Container(
                                  color: WophDesign.cream.withValues(
                                    alpha: .95,
                                  ),
                                  padding: const EdgeInsets.all(14),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: Text(
                                          w['name'][s.language],
                                          style: Theme.of(
                                            context,
                                          ).textTheme.titleLarge,
                                        ),
                                      ),
                                      if (!s.access.world(w['id'], s.premium))
                                        const WophIcon(Icons.lock_rounded),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _DailyWord extends StatelessWidget {
  final FamilyStore store;
  final DateTime now;
  const _DailyWord({required this.store, required this.now});
  @override
  Widget build(BuildContext context) {
    final bank = store.data['spelling'][store.language] as List,
        word = bank[now.difference(DateTime(2026)).inDays % bank.length];
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: WophDesign.cream,
        borderRadius: BorderRadius.circular(28),
      ),
      child: Row(
        children: [
          Art(learningArt(word['picture']), width: 80, height: 90),
          const SizedBox(width: 16),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  store.t('One word today', 'Satu kata hari ini'),
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                BigAction(
                  word['word'],
                  () => store.audio.speak(word['word'], store.language),
                  icon: Icons.volume_up_rounded,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Picture for an activity, shared by tiles and learning-path nodes.
String activityArt(String id) {
  const category = [
    'uppercase',
    'lowercase',
    'twins',
    'spelling',
    'tracing',
    'shapes',
    'digits',
  ];
  if (category.contains(id)) {
    return ['shapes', 'digits', 'tracing'].contains(id)
        ? 'category-icons/$id-v1.png'
        : 'category-icons/$id-3d-v2.webp';
  }
  if (id == 'letters') return 'category-icons/uppercase-3d-v2.webp';
  if (id == 'speech') return 'wopi-professor-v1.webp';
  if (id == 'word-board' || id == 'syllable-read') {
    return 'words/book-3d-v2.webp';
  }
  return {
        'read-picture': 'words/book-3d-v2.webp',
        'story-first': 'words/ant-3d-v2.webp',
        'listen-point': 'words/cup-3d-v2.webp',
        'word-endings': 'words/zebra-3d-v2.webp',
      }[id] ??
      'engine-icons/$id-3d-v1.webp';
}

class GameTile extends StatelessWidget {
  final String id, label;
  final bool locked;
  final int index;
  final VoidCallback onTap;
  const GameTile({
    super.key,
    required this.id,
    required this.label,
    required this.locked,
    required this.index,
    required this.onTap,
  });
  @override
  Widget build(BuildContext context) {
    final path = activityArt(id);
    return Semantics(
      button: true,
      label: '$label${locked ? ' · Premium' : ''}',
      child: PressFeedback(
        child: Material(
          color: WophDesign.colors[index % 4],
          borderRadius: BorderRadius.circular(28),
          child: InkWell(
            onTap: onTap,
            borderRadius: BorderRadius.circular(28),
            child: Padding(
              padding: const EdgeInsets.all(10),
              child: Column(
                children: [
                  Expanded(child: Art(path)),
                  const SizedBox(height: 6),
                  Text(
                    label,
                    textAlign: TextAlign.center,
                    maxLines: 3,
                    style: const TextStyle(fontFamily: 'Fredoka', fontSize: 17),
                  ),
                  if (locked) const WophIcon(Icons.lock_rounded, size: 18),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

Future<bool> parentGate(BuildContext context, FamilyStore s) async {
  final random = Random(),
      a = 2 + random.nextInt(7),
      b = 2 + random.nextInt(7),
      controller = TextEditingController();
  const words = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
  ];
  final result = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(s.t('For grown-ups', 'Untuk orang tua')),
      content: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            s.t('${words[a]} times ${words[b]}', '$a × $b'),
            style: Theme.of(context).textTheme.titleLarge,
          ),
          const SizedBox(height: 16),
          TextField(
            controller: controller,
            keyboardType: TextInputType.number,
            decoration: InputDecoration(labelText: s.t('Answer', 'Jawaban')),
            onSubmitted: (v) {
              if (int.tryParse(v) == a * b) Navigator.pop(context, true);
            },
          ),
        ],
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: Text(s.t('Back', 'Kembali')),
        ),
        FilledButton(
          onPressed: () {
            if (int.tryParse(controller.text) == a * b) {
              Navigator.pop(context, true);
            } else {
              controller.clear();
            }
          },
          child: Text(s.t('Continue', 'Lanjut')),
        ),
      ],
    ),
  );
  controller.dispose();
  return result == true;
}

class ParentsScreen extends StatelessWidget {
  final FamilyStore store;
  const ParentsScreen({super.key, required this.store});
  @override
  Widget build(BuildContext context) {
    final rows = store.sessions
            .where((s) => s['profileId'] == store.profileId)
            .toList(),
        // Count finished lessons, the same unit as the skill map below;
        // minutes still include unfinished play.
        finished = rows
            .where((r) => r['status'] == 'completed')
            .length,
        minutes =
            rows.fold<int>(0, (n, r) => n + (r['durationMs'] as int)) ~/ 60000;
    return PageFrame(
      adult: true,
      title: store.t('Parent area', 'Area orang tua'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(
            store.nickname,
            style: Theme.of(context).textTheme.headlineMedium,
          ),
          const SizedBox(height: 20),
          Text(
            store.t(
              '$finished lessons finished · $minutes minutes played',
              '$finished pelajaran selesai · $minutes menit bermain',
            ),
          ),
          const SizedBox(height: 12),
          Text(
            store.t(
              'Practice reflects attempts and support, not a diagnosis or formal mastery score.',
              'Latihan mencerminkan usaha dan bantuan, bukan diagnosis atau skor penguasaan resmi.',
            ),
          ),
          const SizedBox(height: 20),
          SkillMap(store: store),
          const SizedBox(height: 20),
          SpeechReport(store: store),
          const SizedBox(height: 24),
          SummaryEmailButton(store: store),
          BigAction(
            store.t('Little discovery card', 'Kartu penemuan kecil'),
            () => openPage(context, AchievementScreen(store: store)),
          ),
          BigAction(
            store.t('Family settings', 'Pengaturan keluarga'),
            () => openPage(context, ParentSettings(store: store)),
          ),
          BigAction(
            store.t('Switch child', 'Ganti anak'),
            () => openPage(context, ProfileScreen(store: store)),
          ),
          BigAction(
            store.t('Family Premium', 'Premium Keluarga'),
            () => openPage(context, PremiumScreen(store: store)),
          ),
          BigAction(store.t('Sign out', 'Keluar'), () async {
            try {
              await store.api.logout();
              store.account = null;
              store.profile = null;
              if (context.mounted) {
                Navigator.of(context).popUntil((r) => r.isFirst);
              }
            } catch (e) {
              if (context.mounted) notice(context, e);
            }
          }),
        ],
      ),
    );
  }
}
