import 'package:flutter/material.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screens.dart';
import 'premium.dart';
import 'parent_settings.dart';
import 'legacy_migration.dart';

/// Stable controllers: IME/viewport resizing never reconstructs an input field.
class AuthScreen extends StatefulWidget {
  final FamilyStore store;
  final bool createAccount;
  const AuthScreen({
    super.key,
    required this.store,
    this.createAccount = false,
  });
  @override
  State<AuthScreen> createState() => _AuthState();
}

class _AuthState extends State<AuthScreen> {
  void showError(Object e) {
    if (mounted) notice(context, e);
  }

  final email = TextEditingController(), password = TextEditingController();
  final form = GlobalKey<FormState>();
  late bool register = widget.createAccount;
  bool busy = false;
  String? error;
  FamilyStore get s => widget.store;
  @override
  void dispose() {
    email.dispose();
    password.dispose();
    super.dispose();
  }

  Future<void> submit() async {
    if (!form.currentState!.validate() || busy) return;
    setState(() {
      busy = true;
      error = null;
    });
    try {
      await s.api.call(register ? 'register' : 'login', {
        'email': email.text.trim(),
        'password': password.text,
      });
      s.account = await s.api.call('me');
      password.clear();
      if (mounted) openPage(context, ProfileScreen(store: s));
    } catch (e) {
      if (mounted) setState(() => error = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageFrame(
    adult: true,
    title: s.t('Parent account', 'Akun orang tua'),
    child: Form(
      key: form,
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          const Art('woph-logotype.svg', height: 70),
          const SizedBox(height: 32),
          TextFormField(
            controller: email,
            keyboardType: TextInputType.emailAddress,
            autofillHints: const [AutofillHints.email],
            textInputAction: TextInputAction.next,
            decoration: InputDecoration(labelText: s.t('Email', 'Email')),
            validator: (v) =>
                v != null &&
                    RegExp(r'^[^\s@]+@[^\s@]+\.[^\s@]+$').hasMatch(v.trim())
                ? null
                : s.t('Enter your email', 'Isi email Anda'),
          ),
          const SizedBox(height: 20),
          TextFormField(
            controller: password,
            obscureText: true,
            autofillHints: [
              register ? AutofillHints.newPassword : AutofillHints.password,
            ],
            onFieldSubmitted: (_) => submit(),
            decoration: InputDecoration(
              labelText: s.t('Password', 'Kata sandi'),
            ),
            validator: (v) => (v?.length ?? 0) >= 8
                ? null
                : s.t('At least 8 characters', 'Minimal 8 karakter'),
          ),
          if (error != null)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 16),
              child: Semantics(
                liveRegion: true,
                child: Text(
                  error!,
                  style: const TextStyle(color: Color(0xff9b2537)),
                ),
              ),
            ),
          const SizedBox(height: 20),
          BigAction(
            busy
                ? s.t('Connecting…', 'Menghubungkan…')
                : register
                ? s.t('Create account', 'Buat akun')
                : s.t('Sign in', 'Masuk'),
            busy ? null : submit,
          ),
          TextButton(
            onPressed: busy ? null : () => setState(() => register = !register),
            child: Text(
              register
                  ? s.t('I have an account', 'Sudah punya akun')
                  : s.t('Create account', 'Buat akun'),
            ),
          ),
          TextButton(
            onPressed: busy
                ? null
                : () async {
                    try {
                      await s.api.call('password/forgot', {
                        'email': email.text.trim(),
                      });
                      if (context.mounted) {
                        notice(
                          context,
                          s.t(
                            'Check your email for the reset link.',
                            'Periksa tautan pemulihan di email.',
                          ),
                        );
                      }
                    } catch (e) {
                      showError(e);
                    }
                  },
            child: Text(s.t('Forgot password?', 'Lupa kata sandi?')),
          ),
        ],
      ),
    ),
  );
}

class ProfileScreen extends StatefulWidget {
  final FamilyStore store;
  const ProfileScreen({super.key, required this.store});
  @override
  State<ProfileScreen> createState() => _ProfilesState();
}

class _ProfilesState extends State<ProfileScreen> {
  void showError(Object e) {
    if (mounted) notice(context, e);
  }

  FamilyStore get s => widget.store;
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => refresh());
  }

  Future<void> refresh() async {
    try {
      final value = await s.api.call('me');
      if (mounted) setState(() => s.account = value);
      await s.refreshServices();
      if (value['emailVerified'] == true &&
          value['parentalConsent']?['accepted'] == true) {
        try {
          await LegacyMigration(s).run();
        } catch (e) {
          if (mounted) notice(context, e);
        }
      }
    } catch (e) {
      showError(e);
    }
  }

  @override
  Widget build(BuildContext context) {
    final profiles = (s.account?['profiles'] ?? []) as List,
        consent = s.account?['parentalConsent'] as Map?;
    final verified = s.account?['emailVerified'] == true;
    return PageFrame(
      title: s.t('Who is playing?', 'Siapa yang bermain?'),
      actions: [
        IconButton(
          onPressed: refresh,
          tooltip: s.t('Refresh', 'Perbarui'),
          icon: const WophIcon(Icons.refresh_rounded),
        ),
      ],
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          if (!verified) ...[
            Text(
              s.t(
                'Verify your email, then refresh.',
                'Verifikasi email Anda, lalu perbarui.',
              ),
            ),
            BigAction(
              s.t('Send verification email', 'Kirim email verifikasi'),
              () async {
                try {
                  await s.api.call('email/verification/request', {});
                  if (context.mounted) {
                    notice(context, s.t('Email sent', 'Email terkirim'));
                  }
                } catch (e) {
                  showError(e);
                }
              },
            ),
          ],
          if (consent?['required'] == true && consent?['accepted'] != true)
            BigAction(
              s.t('Review child data notice', 'Tinjau pemberitahuan data anak'),
              () => openPage(context, ConsentScreen(store: s, onDone: refresh)),
            ),
          ...profiles.map(
            (p) => BigAction(p['nickname'], () {
              if (!verified ||
                  (consent?['required'] == true &&
                      consent?['accepted'] != true)) {
                notice(
                  context,
                  s.t(
                    'Complete email verification and parent permission first.',
                    'Selesaikan verifikasi email dan persetujuan orang tua dahulu.',
                  ),
                );
                return;
              }
              s.select(Map<String, dynamic>.from(p));
              final key = 'family-offer:${s.account?['id']}';
              if (s.preferences.getBool(key) == true) {
                openPage(context, HomeScreen(store: s));
              } else {
                openPage(
                  context,
                  PremiumScreen(
                    store: s,
                    onContinue: () {
                      s.preferences.setBool(key, true);
                      Navigator.pushReplacement(
                        context,
                        MaterialPageRoute(builder: (_) => HomeScreen(store: s)),
                      );
                    },
                  ),
                );
              }
            }, icon: Icons.face_rounded),
          ),
          if (profiles.length < 3 &&
              verified &&
              consent?['accepted'] == true &&
              s.pendingPreferences != null)
            BigAction(
              s.t(
                'Save ${s.pendingPreferences!['nickname']} and play',
                'Simpan ${s.pendingPreferences!['nickname']} dan main',
              ),
              () async {
                try {
                  final result = await parentRequest(
                    context,
                    s,
                    'profiles',
                    s.pendingPreferences!,
                  );
                  if (result == null) return;
                  s.pendingPreferences = null;
                  await refresh();
                  if (!context.mounted) return;
                  final child = (s.account!['profiles'] as List).firstWhere(
                    (p) => p['id'] == result['id'],
                  );
                  await s.select(child);
                  if (!context.mounted) return;
                  openPage(
                    context,
                    PremiumScreen(
                      store: s,
                      onContinue: () {
                        s.preferences.setBool(
                          'family-offer:${s.account?['id']}',
                          true,
                        );
                        Navigator.pushReplacement(
                          context,
                          MaterialPageRoute(
                            builder: (_) => HomeScreen(store: s),
                          ),
                        );
                      },
                    ),
                  );
                } catch (e) {
                  showError(e);
                }
              },
            ),
          if (profiles.length < 3 && verified && consent?['accepted'] == true)
            BigAction(
              s.t('Add a child', 'Tambah anak'),
              () => openPage(context, ChildSetup(store: s, onDone: refresh)),
            ),
        ],
      ),
    );
  }
}

class ConsentScreen extends StatefulWidget {
  final FamilyStore store;
  final VoidCallback onDone;
  const ConsentScreen({super.key, required this.store, required this.onDone});
  @override
  State<ConsentScreen> createState() => _ConsentState();
}

class _ConsentState extends State<ConsentScreen> {
  void showError(Object e) {
    if (mounted) notice(context, e);
  }

  Json? info;
  bool accepted = false, busy = false;
  @override
  void initState() {
    super.initState();
    widget.store.api
        .call('parent/consent/status')
        .then((v) {
          if (mounted) setState(() => info = v);
        })
        .catchError((Object e) {
          showError(e);
        });
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.store;
    return PageFrame(
      adult: true,
      title: s.t('Parent permission', 'Persetujuan orang tua'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(
            s.t(
              'Zeka Edu Studio stores account and child learning data in Indonesia. No child photos or voice recordings are uploaded. Parent email messages use Resend.',
              'Zeka Edu Studio menyimpan akun dan data belajar anak di Indonesia. Foto dan rekaman suara anak tidak diunggah. Email orang tua dikirim melalui Resend.',
            ),
          ),
          if (info?['notice']?[s.language] is List)
            ...(info!['notice'][s.language] as List).map(
              (paragraph) => Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: Text('$paragraph'),
              ),
            ),
          if (info == null) const LinearProgressIndicator(),
          CheckboxListTile(
            value: accepted,
            onChanged: busy
                ? null
                : (v) => setState(() => accepted = v ?? false),
            title: Text(
              s.t(
                'I am the parent or guardian and agree to the child data notice.',
                'Saya orang tua/wali dan menyetujui pemberitahuan data anak.',
              ),
            ),
          ),
          BigAction(
            s.t('Agree and continue', 'Setuju dan lanjut'),
            info == null || !accepted || busy
                ? null
                : () async {
                    setState(() => busy = true);
                    try {
                      await s.api.call('parent/consent', {
                        'noticeVersion': info!['noticeVersion'],
                        'accepted': true,
                      });

                      widget.onDone();
                      if (context.mounted) Navigator.pop(context);
                    } catch (e) {
                      showError(e);
                    } finally {
                      if (mounted) setState(() => busy = false);
                    }
                  },
          ),
        ],
      ),
    );
  }
}

class ChildSetup extends StatefulWidget {
  final FamilyStore store;
  final VoidCallback onDone;
  final bool beforeAccount;
  const ChildSetup({
    super.key,
    required this.store,
    required this.onDone,
    this.beforeAccount = false,
  });
  @override
  State<ChildSetup> createState() => _ChildSetupState();
}

class _ChildSetupState extends State<ChildSetup> {
  void showError(Object e) {
    if (mounted) notice(context, e);
  }

  final name = TextEditingController();
  int age = 3, step = 0;
  String? gender;
  final Set<String> interests = {};
  String readiness = 'not-yet';
  String? emotions;
  bool busy = false, nameMissing = false;
  @override
  void dispose() {
    name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final s = widget.store;
    final titles = [
      s.t('How old is your child?', 'Berapa usia anak?'),
      s.t('About your child', 'Tentang anak'),
      s.t('A little nickname', 'Nama panggilan'),
      s.t('What do they enjoy?', 'Apa yang disukai?'),
      s.t('Do they know letters?', 'Sudah mengenal huruf?'),
      s.t('Recognising feelings', 'Mengenal emosi'),
      s.t('Little steps together', 'Langkah kecil bersama'),
      s.t('Choose your language', 'Pilih bahasa'),
    ];
    return PageFrame(
      title: titles[step],
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          LinearProgressIndicator(value: (step + 1) / 8),
          const SizedBox(height: 24),
          if (step == 0)
            Wrap(
              spacing: 12,
              runSpacing: 12,
              children: [2, 3, 4, 5, 6, 7]
                  .map(
                    (v) => ChoiceChip(
                      label: Padding(
                        padding: const EdgeInsets.all(16),
                        child: Text(v == 7 ? '7+' : '$v'),
                      ),
                      selected: age == v,
                      onSelected: (_) => setState(() => age = v),
                    ),
                  )
                  .toList(),
            ),
          if (step == 1)
            ChoiceRows(
              value: gender,
              onChanged: (v) => setState(() => gender = v),
              options: {
                'boy': s.t('Boy', 'Laki-laki'),
                'girl': s.t('Girl', 'Perempuan'),
                'prefer-not-to-say': s.t(
                  'Prefer not to say',
                  'Tidak menyebutkan',
                ),
              },
            ),
          if (step == 2)
            TextField(
              controller: name,
              autofocus: true,
              onChanged: (_) {
                if (nameMissing) setState(() => nameMissing = false);
              },
              decoration: InputDecoration(
                labelText: s.t('Nickname', 'Nama panggilan'),
                errorText: nameMissing
                    ? s.t(
                        'Please type a nickname first',
                        'Isi nama panggilan dulu, ya',
                      )
                    : null,
              ),
              maxLength: 20,
            ),
          if (step == 3)
            ...[
              'logic',
              'reading',
              'drawing',
              'puzzles',
              'stories',
              'quests',
            ].map(
              (v) => CheckboxListTile(
                value: interests.contains(v),
                title: Text(
                  {
                    'logic': s.t('Logic', 'Logika'),
                    'reading': s.t('Reading', 'Membaca'),
                    'drawing': s.t('Drawing', 'Menggambar'),
                    'puzzles': s.t('Puzzles', 'Puzzle'),
                    'stories': s.t('Stories', 'Cerita'),
                    'quests': s.t('Adventures', 'Petualangan'),
                  }[v]!,
                ),
                onChanged: (checked) => setState(
                  () =>
                      checked == true ? interests.add(v) : interests.remove(v),
                ),
              ),
            ),
          if (step == 4)
            ChoiceRows(
              value: readiness,
              onChanged: (v) => setState(() => readiness = v!),
              options: {
                'not-yet': s.t('Not yet', 'Belum mengenal huruf'),
                'some': s.t('A few letters', 'Mengenali beberapa huruf'),
                'most': s.t('Most letters', 'Mengenali sebagian besar huruf'),
                'reading': s.t('Already reading', 'Sudah bisa membaca'),
              },
            ),
          if (step == 5)
            ChoiceRows(
              value: emotions,
              onChanged: (v) => setState(() => emotions = v),
              options: {
                'independent': s.t('Recognises feelings', 'Mengenali emosi'),
                'with-help': s.t(
                  'With a little help',
                  'Dengan sedikit bantuan',
                ),
                'learning': s.t('Still learning', 'Masih belajar'),
              },
            ),
          if (step == 6) ...[
            const Art('wopi-professor-v1.webp', height: 190),
            Text(
              name.text.trim(),
              style: Theme.of(context).textTheme.headlineLarge,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            Text(
              s.t(
                'Discover letters, listen to sounds, build words and share little stories. We take one small step at a time.',
                'Kenali huruf, dengarkan bunyi, susun kata, dan berbagi cerita kecil. Kita melangkah sedikit demi sedikit.',
              ),
              style: Theme.of(context).textTheme.titleLarge,
              textAlign: TextAlign.center,
            ),
          ],
          if (step == 7)
            ChoiceRows(
              value: s.language,
              onChanged: (v) {
                setState(() => s.language = v!);
                // Remember the choice even before an account exists.
                s.preferences.setString('language', v!);
              },
              options: const {'en': 'English', 'id': 'Bahasa Indonesia'},
            ),
          const SizedBox(height: 24),
          BigAction(
            busy
                ? s.t('Saving…', 'Menyimpan…')
                : step < 7
                ? s.t('Next', 'Lanjut')
                : s.t('Save and play', 'Simpan dan main'),
            busy
                ? null
                : () async {
                    if (step == 2 && name.text.trim().isEmpty) {
                      setState(() => nameMissing = true);
                      return;
                    }
                    if (step < 7) {
                      setState(() => step++);
                      return;
                    }
                    setState(() => busy = true);
                    try {
                      final preferences = <String, dynamic>{
                        'nickname': name.text.trim(),
                        'ageBand': age < 4
                            ? '2-3'
                            : age < 6
                            ? '4-5'
                            : '6-7+',
                        'language': s.language,
                        'uiLanguage': s.language,
                        'startingPoint': readiness == 'reading'
                            ? 'words'
                            : readiness == 'not-yet'
                            ? 'unknown'
                            : 'letters',
                        'letterFamiliarity': readiness,
                        'interests': interests.toList(),
                        if (gender == 'boy' || gender == 'girl')
                          'gender': gender,
                        if (emotions != null) 'emotions': emotions,
                      };
                      if (widget.beforeAccount) {
                        s.pendingPreferences = preferences;
                        if (context.mounted) {
                          Navigator.pushReplacement(
                            context,
                            MaterialPageRoute(
                              builder: (_) =>
                                  AuthScreen(store: s, createAccount: true),
                            ),
                          );
                        }
                        return;
                      }
                      final saved =
                          await parentRequest(context, s, 'profiles', {
                            'nickname': name.text.trim(),
                            'ageBand': age < 4
                                ? '2-3'
                                : age < 6
                                ? '4-5'
                                : '6-7+',
                            'language': s.language,
                            'uiLanguage': s.language,
                            'startingPoint': readiness == 'reading'
                                ? 'words'
                                : readiness == 'not-yet'
                                ? 'unknown'
                                : 'letters',
                            'letterFamiliarity': readiness,
                            'interests': interests.toList(),
                            if (emotions != null) 'emotions': emotions,
                            if (gender == 'boy' || gender == 'girl')
                              'gender': gender,
                          });
                      if (saved == null) return;
                      widget.onDone();
                      if (context.mounted) Navigator.pop(context);
                    } catch (e) {
                      showError(e);
                    } finally {
                      if (mounted) setState(() => busy = false);
                    }
                  },
          ),
        ],
      ),
    );
  }
}

class ChoiceRows extends StatelessWidget {
  final String? value;
  final ValueChanged<String?> onChanged;
  final Map<String, String> options;
  const ChoiceRows({
    super.key,
    required this.value,
    required this.onChanged,
    required this.options,
  });
  @override
  Widget build(BuildContext context) => RadioGroup<String>(
    groupValue: value,
    onChanged: onChanged,
    child: Column(
      children: options.entries
          .map((e) => RadioListTile<String>(value: e.key, title: Text(e.value)))
          .toList(),
    ),
  );
}
