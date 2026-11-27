import 'package:flutter/material.dart';
import 'backup.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'screens.dart';

/// Math gate protects child navigation; the server separately authenticates changes.
Future<bool> confirmParentAccount(BuildContext context, FamilyStore s) async {
  final controller = TextEditingController();
  String? error;
  bool busy = false;
  final accepted = await showDialog<bool>(
    context: context,
    builder: (context) => StatefulBuilder(
      builder: (context, setDialogState) => AlertDialog(
        title: Text(s.t('Confirm your account', 'Konfirmasi akun')),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: controller,
              obscureText: true,
              autofillHints: const [AutofillHints.password],
              decoration: InputDecoration(
                labelText: s.t('Parent password', 'Kata sandi orang tua'),
              ),
            ),
            if (error != null) Text(error!),
          ],
        ),
        actions: [
          TextButton(
            onPressed: busy ? null : () => Navigator.pop(context, false),
            child: Text(s.t('Back', 'Kembali')),
          ),
          FilledButton(
            onPressed: busy
                ? null
                : () async {
                    setDialogState(() => busy = true);
                    try {
                      await s.api.call('parent/unlock', {
                        'password': controller.text,
                      });
                      if (context.mounted) Navigator.pop(context, true);
                    } catch (e) {
                      if (context.mounted) {
                        setDialogState(
                          () => error = s.t(
                            'Check your password and try again.',
                            'Periksa kata sandi dan coba lagi.',
                          ),
                        );
                      }
                    } finally {
                      if (context.mounted) setDialogState(() => busy = false);
                    }
                  },
            child: Text(s.t('Confirm', 'Konfirmasi')),
          ),
        ],
      ),
    ),
  );
  controller.dispose();
  return accepted == true;
}

Future<Json?> parentRequest(
  BuildContext c,
  FamilyStore s,
  String path,
  Json? body,
) async {
  try {
    return await s.api.call(path, body);
  } on ApiException catch (e) {
    if (e.status != 403 || e.message != 'Parent gate required') rethrow;
    if (!c.mounted || !await confirmParentAccount(c, s)) return null;
    return s.api.call(path, body);
  }
}

Future<Json?> parentSecretRequest(
  BuildContext context,
  FamilyStore s,
  String path,
  Json body,
  String title,
) async {
  final password = TextEditingController();
  bool confirmed = false, busy = false;
  String message = '';
  final result = await showDialog<Json>(
    context: context,
    builder: (context) => StatefulBuilder(
      builder: (context, update) => AlertDialog(
        title: Text(title),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(
              controller: password,
              obscureText: true,
              decoration: InputDecoration(
                labelText: s.t('Parent password', 'Kata sandi orang tua'),
              ),
            ),
            CheckboxListTile(
              value: confirmed,
              onChanged: busy
                  ? null
                  : (v) => update(() => confirmed = v ?? false),
              title: Text(
                s.t(
                  'I confirm this removal.',
                  'Saya mengonfirmasi penghapusan ini.',
                ),
              ),
            ),
            if (message.isNotEmpty) Text(message),
          ],
        ),
        actions: [
          TextButton(
            onPressed: busy ? null : () => Navigator.pop(context),
            child: Text(s.t('Back', 'Kembali')),
          ),
          FilledButton(
            onPressed: !confirmed || busy
                ? null
                : () async {
                    update(() => busy = true);
                    try {
                      await s.api.call('parent/unlock', {
                        'password': password.text,
                      });
                      final response = await s.api.call(path, {
                        ...body,
                        'password': password.text,
                      });
                      if (context.mounted) Navigator.pop(context, response);
                    } catch (_) {
                      if (context.mounted) {
                        update(
                          () => message = s.t(
                            'Check your password and connection, then retry.',
                            'Periksa kata sandi dan koneksi, lalu coba lagi.',
                          ),
                        );
                      }
                    } finally {
                      if (context.mounted) update(() => busy = false);
                    }
                  },
            child: Text(s.t('Confirm removal', 'Konfirmasi penghapusan')),
          ),
        ],
      ),
    ),
  );
  password.clear();
  password.dispose();
  return result;
}

class ParentSettings extends StatefulWidget {
  final FamilyStore store;
  const ParentSettings({super.key, required this.store});
  @override
  State<ParentSettings> createState() => _SettingsState();
}

class _SettingsState extends State<ParentSettings> {
  FamilyStore get s => widget.store;
  late final name = TextEditingController(text: s.nickname);
  late String language = s.language;
  late double minutes = (s.preferences.getInt('screen-time-minutes') ?? 30)
      .toDouble();
  late bool limit = s.preferences.getBool('screen-time-enabled') ?? true;
  late bool microphone = s.profile?['settings']?['microphone'] == true;
  bool busy = false;
  String message = '';
  @override
  void dispose() {
    name.dispose();
    super.dispose();
  }

  Future<void> save() async {
    if (name.text.trim().isEmpty || busy) return;
    setState(() => busy = true);
    try {
      if (s.account != null) {
        final result = await parentRequest(context, s, 'settings', {
          'profileId': s.profile!['id'],
          'nickname': name.text.trim(),
          'language': language,
          'uiLanguage': language,
          'minutes': minutes.round(),
          'microphone': microphone,
        });
        if (result == null) return;
        final me = await s.api.call('me');
        s.account = me;
        await s.select(
          (me['profiles'] as List).firstWhere(
            (p) => p['id'] == s.profile!['id'],
          ),
        );
      } else {
        await s.select({
          ...s.profile!,
          'nickname': name.text.trim(),
          'settings': {
            ...s.profile!['settings'],
            'language': language,
            'minutes': minutes.round(),
            'microphone': microphone,
          },
        });
      }
      await s.preferences.setBool('screen-time-enabled', limit);
      await s.preferences.setInt('screen-time-minutes', minutes.round());
      await s.preferences.setDouble('music-volume', s.audio.volume);
      if (mounted) setState(() => message = s.t('Saved', 'Tersimpan'));
    } catch (e) {
      if (mounted) setState(() => message = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageFrame(
    adult: true,
    title: s.t('Family settings', 'Pengaturan keluarga'),
    child: ListView(
      padding: const EdgeInsets.all(24),
      children: [
        TextField(
          controller: name,
          maxLength: 30,
          decoration: InputDecoration(
            labelText: s.t('Child nickname', 'Nama panggilan anak'),
          ),
        ),
        const SizedBox(height: 16),
        DropdownButtonFormField<String>(
          isExpanded: true,
          initialValue: language,
          decoration: InputDecoration(
            labelText: s.t('Learning language', 'Bahasa belajar'),
          ),
          items: const [
            DropdownMenuItem(value: 'en', child: Text('English')),
            DropdownMenuItem(value: 'id', child: Text('Bahasa Indonesia')),
          ],
          onChanged: busy ? null : (value) => setState(() => language = value!),
        ),
        const SizedBox(height: 20),
        SwitchListTile(
          title: Text(s.t('Play-time limit', 'Batas waktu bermain')),
          value: limit,
          onChanged: busy ? null : (v) => setState(() => limit = v),
        ),
        Text(s.t('${minutes.round()} minutes', '${minutes.round()} menit')),
        Slider(
          min: 5,
          max: 60,
          divisions: 11,
          label: '${minutes.round()}',
          value: minutes.clamp(5, 60),
          onChanged: busy ? null : (v) => setState(() => minutes = v),
        ),
        const SizedBox(height: 16),
        SwitchListTile(
          value: microphone,
          onChanged: busy ? null : (v) => setState(() => microphone = v),
          title: Text(
            s.t('Optional microphone practice', 'Latihan mikrofon opsional'),
          ),
          subtitle: Text(
            s.t(
              'On-device recognition only. No recording or transcript is uploaded. Availability varies by device.',
              'Pengenalan hanya di perangkat. Rekaman dan transkrip tidak diunggah. Ketersediaan bergantung pada perangkat.',
            ),
          ),
        ),
        Text(s.t('Background music volume', 'Volume musik latar')),
        Slider(
          value: s.audio.volume,
          onChanged: busy ? null : (v) => setState(() => s.audio.volume = v),
        ),
        if (message.isNotEmpty)
          Semantics(liveRegion: true, child: Text(message)),
        BigAction(
          busy
              ? s.t('Saving…', 'Menyimpan…')
              : s.t('Save settings', 'Simpan pengaturan'),
          busy ? null : save,
        ),
        const SizedBox(height: 20),
        BigAction(
          s.t('Account backup', 'Backup akun'),
          () => openPage(context, BackupScreen(store: s)),
        ),
        BigAction(
          s.t('Privacy and data', 'Privasi dan data'),
          () => openPage(context, PrivacyScreen(store: s)),
        ),
      ],
    ),
  );
}

class BackupScreen extends StatefulWidget {
  final FamilyStore store;
  const BackupScreen({super.key, required this.store});
  @override
  State<BackupScreen> createState() => _BackupScreenState();
}

class _BackupScreenState extends State<BackupScreen> {
  FamilyStore get s => widget.store;
  Json? cloud;
  bool consent = false, busy = false;
  String message = '';
  @override
  void initState() {
    super.initState();
    refresh();
  }

  Future<void> refresh() async {
    try {
      final status = await parentRequest(context, s, 'backup/status', null);
      if (status == null) return;
      if (mounted) setState(() => cloud = status);
    } catch (e) {
      if (mounted) setState(() => message = e.toString());
    }
  }

  Future<void> action(bool restore) async {
    if (busy || cloud == null) return;
    final accountId = s.account?['id'];
    if (accountId == null) return;
    setState(() => busy = true);
    try {
      final expected = cloud!['revision'];
      if (restore) {
        final downloaded = await parentRequest(
          context,
          s,
          'backup/latest',
          null,
        );
        if (downloaded == null) return;
        if (downloaded['revision'] != expected) {
          throw StateError(
            s.t(
              'Backup changed. Reload it first.',
              'Backup berubah. Muat ulang dahulu.',
            ),
          );
        }
        if (!mounted) return;
        final confirmed = await showDialog<bool>(
          context: context,
          builder: (context) => AlertDialog(
            title: Text(
              s.t('Restore account progress?', 'Pulihkan progres akun?'),
            ),
            content: Text(
              s.t(
                'This replaces the matching child progress on this device.',
                'Ini mengganti progres anak yang sesuai pada perangkat ini.',
              ),
            ),
            actions: [
              TextButton(
                onPressed: () => Navigator.pop(context, false),
                child: Text(s.t('Back', 'Kembali')),
              ),
              FilledButton(
                onPressed: () => Navigator.pop(context, true),
                child: Text(s.t('Restore', 'Pulihkan')),
              ),
            ],
          ),
        );
        if (confirmed != true) return;
        if ((await s.api.call('backup/status'))['revision'] != expected ||
            s.account?['id'] != accountId) {
          throw StateError('Backup or account changed');
        }
        await FamilyBackup(s).restore(downloaded['snapshot']);
      } else {
        if (!consent) return;
        if (cloud!['available'] == true &&
            s.preferences.getInt('backup-revision:$accountId') != expected) {
          throw StateError(
            s.t(
              'Restore the newer account backup before saving.',
              'Pulihkan backup akun yang lebih baru sebelum menyimpan.',
            ),
          );
        }
        if (s.account?['id'] != accountId) throw StateError('Account changed');
        final result = await parentRequest(context, s, 'backup/save', {
          'expectedRevision': expected,
          'consentVersion': 'full-history-v1',
          'snapshot': FamilyBackup(s).export(),
        });
        if (result == null) return;
        cloud = result;
      }
      await s.preferences.setInt(
        'backup-revision:$accountId',
        (cloud!['revision'] as num).toInt(),
      );
      if (mounted) setState(() => message = s.t('Done', 'Selesai'));
      await refresh();
    } catch (e) {
      if (mounted) setState(() => message = e.toString());
    } finally {
      if (mounted) setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) => PageFrame(
    adult: true,
    title: s.t('Account backup', 'Backup akun'),
    child: ListView(
      padding: const EdgeInsets.all(24),
      children: [
        Text(
          s.t(
            'Save learning answers, time, books, coins and pet items on your account in Indonesia. No photos, voice recordings, passwords, PINs or login sessions are included. Backup happens only when you choose Save.',
            'Simpan jawaban latihan, waktu, buku, koin, dan perlengkapan hewan pada akun di Indonesia. Tanpa foto, rekaman suara, kata sandi, PIN, atau sesi masuk. Backup hanya dilakukan saat Anda memilih Simpan.',
          ),
        ),
        const SizedBox(height: 20),
        CheckboxListTile(
          value: consent,
          onChanged: busy ? null : (v) => setState(() => consent = v ?? false),
          title: Text(
            s.t(
              'I choose to back up full learning history',
              'Saya memilih menyimpan riwayat belajar lengkap',
            ),
          ),
        ),
        if (busy) const LinearProgressIndicator(),
        if (message.isNotEmpty)
          Semantics(liveRegion: true, child: Text(message)),
        BigAction(
          s.t('Save account backup', 'Simpan backup akun'),
          !consent || busy || cloud == null ? null : () => action(false),
        ),
        BigAction(
          s.t('Restore account backup', 'Pulihkan backup akun'),
          busy || cloud?['available'] != true ? null : () => action(true),
        ),
        TextButton(
          onPressed: busy ? null : refresh,
          child: Text(s.t('Reload', 'Muat ulang')),
        ),
        TextButton(
          onPressed: busy || cloud?['available'] != true
              ? null
              : () async {
                  final result = await parentSecretRequest(
                    context,
                    s,
                    'backup/delete',
                    {'expectedRevision': cloud!['revision']},
                    s.t('Delete account backup?', 'Hapus backup akun?'),
                  );
                  if (result != null && mounted) {
                    setState(() {
                      cloud = result;
                      message = s.t(
                        'Account backup deleted. Device learning was kept.',
                        'Backup akun dihapus. Latihan di perangkat tetap tersimpan.',
                      );
                    });
                    await s.preferences.setInt(
                      'backup-revision:${s.account?['id']}',
                      result['revision'],
                    );
                  }
                },
          child: Text(s.t('Delete account backup', 'Hapus backup akun')),
        ),
      ],
    ),
  );
}

class PrivacyScreen extends StatelessWidget {
  final FamilyStore store;
  const PrivacyScreen({super.key, required this.store});
  @override
  Widget build(BuildContext context) => PageFrame(
    adult: true,
    title: store.t('Privacy and data', 'Privasi dan data'),
    child: ListView(
      padding: const EdgeInsets.all(24),
      children: [
        FutureBuilder<Json>(
          future: store.api.call('parent/consent/status'),
          builder: (context, snapshot) {
            final paragraphs = snapshot.data?['notice']?[store.language];
            return paragraphs is List
                ? Column(
                    children: paragraphs
                        .map(
                          (p) => Padding(
                            padding: const EdgeInsets.only(bottom: 14),
                            child: Text('$p'),
                          ),
                        )
                        .toList(),
                  )
                : const SizedBox.shrink();
          },
        ),
        Text(
          store.t(
            'Zeka Edu Studio manages data. Don Yaku Studio publishes WOPH. Contact admin@zeka.co.id. Child data stays in Indonesia; parent transactional email uses Resend in the United States.',
            'Zeka Edu Studio mengelola data. Don Yaku Studio menerbitkan WOPH. Hubungi admin@zeka.co.id. Data anak tetap di Indonesia; email transaksional orang tua menggunakan Resend di Amerika Serikat.',
          ),
        ),
        const SizedBox(height: 24),
        BigAction(
          store.t(
            'Withdraw child-data permission',
            'Tarik persetujuan data anak',
          ),
          () async {
            final result = await parentSecretRequest(
              context,
              store,
              'parent/consent/revoke',
              {'confirmDelete': true},
              store.t(
                'Remove child cloud profiles and backup?',
                'Hapus profil cloud anak dan backup?',
              ),
            );
            if (result == null) return;
            final ids = (store.account?['profiles'] as List? ?? [])
                .map((p) => p['id'].toString())
                .toSet();
            await store.removeLocalProfiles(ids);
            store.profile = null;
            store.pendingPreferences = null;
            store.account = await store.api.call('me');
            if (context.mounted) {
              Navigator.popUntil(context, (route) => route.isFirst);
            }
          },
        ),
        BigAction(store.t('Delete my account', 'Hapus akun saya'), () async {
          final confirm = await showDialog<bool>(
            context: context,
            builder: (context) => AlertDialog(
              title: Text(
                store.t(
                  'Delete this family account?',
                  'Hapus akun keluarga ini?',
                ),
              ),
              content: Text(
                store.t(
                  'This permanently removes cloud profiles and backups. Cancel any Google Play subscription separately.',
                  'Ini menghapus profil cloud dan backup secara permanen. Batalkan langganan Google Play secara terpisah.',
                ),
              ),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context, false),
                  child: Text(store.t('Keep account', 'Pertahankan akun')),
                ),
                FilledButton(
                  onPressed: () => Navigator.pop(context, true),
                  child: Text(store.t('Delete', 'Hapus')),
                ),
              ],
            ),
          );
          if (confirm != true || !context.mounted) return;
          try {
            final result = await parentRequest(
              context,
              store,
              'account/delete',
              {},
            );
            if (result == null) return;
            final ids = (store.account?['profiles'] as List? ?? [])
                .map((p) => p['id'].toString())
                .toSet();
            await store.removeLocalProfiles(ids);
            await store.api.clearSession();
            await store.preferences.remove(
              'backup-revision:${store.account?['id']}',
            );
            await store.preferences.remove(
              'legacy-imported:${store.account?['id']}',
            );
            store.pendingPreferences = null;
            store.account = null;
            store.profile = null;
            if (context.mounted) Navigator.popUntil(context, (r) => r.isFirst);
          } catch (e) {
            if (context.mounted) notice(context, e);
          }
        }),
      ],
    ),
  );
}
