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
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addObserver(this);
    s.audio.setHome(true);
  }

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
    if (!s.access.activity(id, s.premium)) {
      await parent();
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
                              BigAction(
                                s.t('Let’s discover', 'Ayo temukan'),
                                () => activity(s.nextActivity()),
                                icon: Icons.play_arrow_rounded,
                              ),
                              const SizedBox(height: 6),
                              DailyGoal(
                                store: s,
                                now: (widget.clock ?? DateTime.now)(),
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
                              Text(
                                '${s.pet.coins}',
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
    );
  }
}

/// A world as a learning path: one picture node per mission, stars on the
/// nodes already played, Wopi waiting at the next one and a gift at the end.
/// Every node stays tappable, so no activity becomes harder to reach.
class WorldScreen extends StatefulWidget {
  final FamilyStore store;
  final Json world;
  const WorldScreen({super.key, required this.store, required this.world});
  @override
  State<WorldScreen> createState() => _WorldState();
}

class _WorldState extends State<WorldScreen> {
  FamilyStore get store => widget.store;
  Json get world => widget.world;

  Future<void> play(String id, bool open) async {
    if (!open) {
      notice(
        context,
        store.t(
          'Ask a parent about Premium',
          'Tanyakan Premium kepada orang tua',
        ),
      );
      return;
    }
    await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) =>
            LessonScreen(store: store, engine: id, world: world['id']),
      ),
    );
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    final missions = (world['missions'] as List).cast<String>();
    final stars = Progress.worldStars(store, world);
    final current = Progress.currentIndex(stars);
    final open = store.access.world(world['id'], store.premium);
    final names = {
      for (final e in store.data['catalog']['engines'] as List)
        e['id']: e['name'][store.language],
    };
    const lanes = [-.55, 0.0, .55, 0.0];
    return PageFrame(
      title: world['name'][store.language],
      child: ListView(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 40),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(32),
            child: Art('worlds/${world['id']}-3d-v1.webp', height: 170),
          ),
          const SizedBox(height: 10),
          // Pre-readers navigate by pictures: tap the line to hear it.
          InkWell(
            borderRadius: BorderRadius.circular(20),
            onTap: () => store.audio.speak(
              world['line'][store.language],
              store.language,
            ),
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: Row(
                children: [
                  const WophIcon(Icons.volume_up_rounded, size: 34),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      world['line'][store.language],
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          for (final (i, id) in missions.indexed) ...[
            if (i > 0) _PathDots(from: lanes[(i - 1) % 4], to: lanes[i % 4]),
            Align(
              alignment: Alignment(lanes[i % 4], 0),
              child: _PathNode(
                art: activityArt(id),
                label: '${names[id] ?? id}',
                stars: stars[i],
                current: i == current && open,
                locked: !open,
                store: store,
                onTap: () => play(id, open),
              ),
            ),
          ],
          _PathDots(from: lanes[(missions.length - 1) % 4], to: 0),
          Center(
            child: _WorldGift(
              store: store,
              done: current >= missions.length,
              stars: stars.fold<int>(0, (a, b) => a + b),
              max: missions.length * 3,
            ),
          ),
        ],
      ),
    );
  }
}

class _PathNode extends StatelessWidget {
  final String art, label;
  final int stars;
  final bool current, locked;
  final FamilyStore store;
  final VoidCallback onTap;
  const _PathNode({
    required this.art,
    required this.label,
    required this.stars,
    required this.current,
    required this.locked,
    required this.store,
    required this.onTap,
  });
  @override
  Widget build(BuildContext context) {
    final done = stars > 0;
    final node = Semantics(
      button: true,
      label: [
        label,
        if (done) store.t('$stars stars', '$stars bintang'),
        if (current) store.t('play next', 'main berikutnya'),
        if (locked) 'Premium',
      ].join(' · '),
      excludeSemantics: true,
      child: GestureDetector(
        onTap: onTap,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              clipBehavior: Clip.none,
              alignment: Alignment.center,
              children: [
                Container(
                  width: current ? 124 : 108,
                  height: current ? 124 : 108,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: done
                        ? const Color(0xffe3f6ef)
                        : current
                        ? const Color(0xffffe9a8)
                        : Colors.white,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: done
                          ? const Color(0xff35b6a4)
                          : current
                          ? const Color(0xffff9f1c)
                          : WophDesign.ink.withValues(alpha: .12),
                      width: current ? 7 : 5,
                    ),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x22352b49),
                        blurRadius: 10,
                        offset: Offset(0, 6),
                      ),
                    ],
                  ),
                  child: Opacity(
                    opacity: done || current ? 1 : .7,
                    child: Art(art),
                  ),
                ),
                if (locked)
                  const Positioned(
                    right: 0,
                    bottom: 0,
                    child: WophIcon(Icons.lock_rounded, size: 30),
                  ),
                if (current)
                  const Positioned(
                    left: -82,
                    bottom: -6,
                    child: LiveWopi(height: 92),
                  ),
              ],
            ),
            const SizedBox(height: 6),
            if (done)
              StarRow(stars: stars, size: 26)
            else
              SizedBox(
                width: 150,
                child: Text(
                  label,
                  maxLines: 2,
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontFamily: 'Fredoka', fontSize: 16),
                ),
              ),
          ],
        ),
      ),
    );
    return current && !reduceMotion(context) ? _Pulse(child: node) : node;
  }
}

class _Pulse extends StatefulWidget {
  final Widget child;
  const _Pulse({required this.child});
  @override
  State<_Pulse> createState() => _PulseState();
}

class _PulseState extends State<_Pulse> with SingleTickerProviderStateMixin {
  late final c = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1100),
  )..repeat(reverse: true);
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ScaleTransition(
    scale: Tween(
      begin: 1.0,
      end: 1.05,
    ).animate(CurvedAnimation(parent: c, curve: Curves.easeInOut)),
    child: widget.child,
  );
}

class _PathDots extends StatelessWidget {
  final double from, to;
  const _PathDots({required this.from, required this.to});
  @override
  Widget build(BuildContext context) => SizedBox(
    height: 46,
    child: Stack(
      children: [
        for (var k = 1; k <= 3; k++)
          Align(
            alignment: Alignment(from + (to - from) * k / 4, -1 + k * .5),
            child: Container(
              width: 12,
              height: 12,
              decoration: BoxDecoration(
                color: WophDesign.ink.withValues(alpha: .18),
                shape: BoxShape.circle,
              ),
            ),
          ),
      ],
    ),
  );
}

class _WorldGift extends StatelessWidget {
  final FamilyStore store;
  final bool done;
  final int stars, max;
  const _WorldGift({
    required this.store,
    required this.done,
    required this.stars,
    required this.max,
  });
  @override
  Widget build(BuildContext context) => Semantics(
    label: done
        ? store.t('World complete', 'Dunia selesai')
        : store.t('$stars of $max stars', '$stars dari $max bintang'),
    excludeSemantics: true,
    child: Column(
      children: [
        Container(
          width: 110,
          height: 110,
          decoration: BoxDecoration(
            color: done ? const Color(0xffffe9a8) : Colors.white,
            shape: BoxShape.circle,
          ),
          child: Icon(
            done ? Icons.emoji_events_rounded : Icons.card_giftcard_rounded,
            size: 64,
            color: done
                ? const Color(0xffe9a100)
                : WophDesign.ink.withValues(alpha: .35),
          ),
        ),
        const SizedBox(height: 6),
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.star_rounded, color: Color(0xffffc533), size: 28),
            Text(
              '$stars / $max',
              style: Theme.of(context).textTheme.titleLarge,
            ),
          ],
        ),
      ],
    ),
  );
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
              '${rows.length} activities · $minutes minutes',
              '${rows.length} kegiatan · $minutes menit',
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
          SpeechReport(store: store),
          const SizedBox(height: 24),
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
