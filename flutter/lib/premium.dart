import 'dart:async';
import 'dart:convert';
import 'package:crypto/crypto.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'design.dart';
import 'domain.dart';
import 'services.dart';
import 'parent_settings.dart';

/// Shared by entry offer and Parent area. Entitlement is always server-owned.
class PremiumScreen extends StatefulWidget {
  final FamilyStore store;
  final VoidCallback? onContinue;
  const PremiumScreen({super.key, required this.store, this.onContinue});
  @override
  State<PremiumScreen> createState() => _PremiumState();
}

class _PremiumState extends State<PremiumScreen> {
  static const channel = MethodChannel('woph/billing');
  static const events = EventChannel('woph/billing/events');
  StreamSubscription<dynamic>? subscription;
  Timer? watchdog;
  final List<Json> offers = [];
  Json? selected;
  bool busy = false;
  String message = '';
  FamilyStore get s => widget.store;
  @override
  void initState() {
    super.initState();
    if (!kIsWeb) {
      subscription = events.receiveBroadcastStream().listen(
        onEvent,
        onError: (e) => finish(
          s.t(
            'Google Play is unavailable. Try again.',
            'Google Play belum tersedia. Coba lagi.',
          ),
        ),
      );
    }
    catalog();
  }

  @override
  void dispose() {
    subscription?.cancel();
    watchdog?.cancel();
    super.dispose();
  }

  void finish(String text) {
    watchdog?.cancel();
    if (mounted) {
      setState(() {
        busy = false;
        message = text;
      });
    }
  }

  Future<void> invoke(String method, [Json? args]) async {
    if (kIsWeb) {
      finish(
        s.t(
          'Open WOPH from Google Play to manage purchases.',
          'Buka WOPH dari Google Play untuk mengelola pembelian.',
        ),
      );
      return;
    }
    setState(() => busy = true);
    watchdog?.cancel();
    watchdog = Timer(
      const Duration(seconds: 30),
      () => finish(
        s.t(
          'Still waiting. Check your connection and try Restore purchases. Do not buy again.',
          'Masih menunggu. Periksa koneksi dan coba Pulihkan pembelian. Jangan membeli ulang.',
        ),
      ),
    );
    try {
      await channel.invokeMethod<void>(method, args);
    } on PlatformException catch (e) {
      finish(
        e.code == 'preview-package'
            ? s.t(
                'Purchases are disabled in the isolated Flutter preview. Your current subscription is unchanged.',
                'Pembelian dinonaktifkan di preview Flutter terpisah. Langganan Anda tetap sama.',
              )
            : s.t(
                'Google Play could not connect. Please retry.',
                'Google Play belum terhubung. Silakan coba lagi.',
              ),
      );
    } on MissingPluginException {
      finish(
        s.t(
          'Purchases need an Android build.',
          'Pembelian memerlukan versi Android.',
        ),
      );
    }
  }

  Future<void> catalog() => invoke('catalog');
  String period(String value) =>
      {
        'P1M': s.t('month', 'bulan'),
        'P6M': s.t('6 months', '6 bulan'),
        'P1Y': s.t('year', 'tahun'),
        'P7D': s.t('7 days', '7 hari'),
        'P1W': s.t('week', 'minggu'),
      }[value] ??
      value;
  Future<void> manage() async {
    try {
      await channel.invokeMethod<void>('manage');
    } on PlatformException {
      finish(
        s.t(
          'Manage the current app subscription in Google Play.',
          'Kelola langganan aplikasi saat ini di Google Play.',
        ),
      );
    } on MissingPluginException {
      finish(
        s.t('Open Google Play on Android.', 'Buka Google Play di Android.'),
      );
    }
  }

  Future<void> onEvent(dynamic raw) async {
    if (!mounted) return;
    final event = jsonDecode(raw as String) as Json;
    switch (event['type']) {
      case 'catalog':
        final valid = (event['offers'] as List? ?? [])
            .where(
              (v) =>
                  [
                    'monthly',
                    'six-months',
                    'annual',
                  ].contains(v['basePlanId']) &&
                  (v['offerToken'] as String? ?? '').isNotEmpty &&
                  (v['phases'] as List? ?? []).isNotEmpty,
            )
            .cast<Json>();
        setState(() {
          offers
            ..clear()
            ..addAll(valid);
          selected = null;
        });
        finish('');
      case 'purchase':
        final accountId = s.account?['id'];
        if (accountId == null) {
          finish(
            s.t(
              'Sign in to link this purchase.',
              'Masuk untuk menautkan pembelian.',
            ),
          );
          return;
        }
        try {
          final verified = await parentRequest(context, s, 'billing/verify', {
            'purchaseToken': event['purchaseToken'],
          });
          if (verified == null) {
            finish(
              s.t(
                'Verification paused. Restore purchases when ready.',
                'Verifikasi ditunda. Pulihkan pembelian saat siap.',
              ),
            );
            return;
          }
          if (s.account?['id'] != accountId) return;
          final me = await s.api.call('me');
          if (me['id'] != accountId || s.account?['id'] != accountId) return;
          s.account = me;
          if (me['premium'] == true) {
            await channel.invokeMethod<void>('acknowledge', {
              'token': event['purchaseToken'],
            });
          }
          finish(
            s.t('Subscription status updated.', 'Status langganan diperbarui.'),
          );
        } catch (e) {
          finish(
            s.t(
              'Verification is not complete. Restore purchases to retry; do not buy again.',
              'Verifikasi belum selesai. Coba Pulihkan pembelian; jangan membeli ulang.',
            ),
          );
        }
      case 'pending':
        finish(
          s.t(
            'Google Play is processing payment. Premium opens after confirmation.',
            'Google Play sedang memproses pembayaran. Premium terbuka setelah dikonfirmasi.',
          ),
        );
      case 'canceled':
        finish(s.t('Purchase canceled.', 'Pembelian dibatalkan.'));
      case 'restore-empty':
        finish(
          s.t(
            'No subscription found on this Google Play account.',
            'Tidak ada langganan di akun Google Play ini.',
          ),
        );
      case 'acknowledged':
        break;
      default:
        finish(
          s.t(
            'Google Play could not finish. Try again.',
            'Google Play belum menyelesaikan. Coba lagi.',
          ),
        );
    }
  }

  Future<void> buy() async {
    final offer = selected, account = s.account;
    if (offer == null || account == null || busy) return;
    await invoke('purchase', {
      'basePlanId': offer['basePlanId'],
      'offerToken': offer['offerToken'],
      'accountHash': sha256
          .convert(utf8.encode(account['id'].toString()))
          .toString(),
    });
  }

  @override
  Widget build(BuildContext context) => PageFrame(
    adult: true,
    title: s.t('Grow with WOPH', 'Tumbuh bersama WOPH'),
    child: ListView(
      padding: const EdgeInsets.all(24),
      children: [
        const Art('wopi-professor-v1.webp', height: 180),
        Text(
          s.t(
            'More little discoveries for your family',
            'Lebih banyak penemuan untuk keluarga',
          ),
          style: Theme.of(context).textTheme.headlineMedium,
          textAlign: TextAlign.center,
        ),
        const SizedBox(height: 16),
        Text(
          s.t(
            'More letter sounds, words, stories and pet outfits. One parent account, up to three children.',
            'Lebih banyak bunyi huruf, kata, cerita dan pakaian hewan. Satu akun orang tua, hingga tiga anak.',
          ),
        ),
        if (s.premium)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 20),
            child: Text(
              s.t('Family Premium is active', 'Premium Keluarga aktif'),
              style: Theme.of(context).textTheme.titleLarge,
            ),
          ),
        for (final offer in offers)
          Padding(
            padding: const EdgeInsets.only(top: 12),
            child: OutlinedButton(
              onPressed: busy ? null : () => setState(() => selected = offer),
              style: OutlinedButton.styleFrom(
                minimumSize: const Size(72, 88),
                side: BorderSide(
                  width: selected == offer ? 3 : 1,
                  color: WophDesign.purple,
                ),
              ),
              child: Column(
                children: [
                  Text(
                    {
                      'monthly': s.t('Monthly', 'Bulanan'),
                      'six-months': s.t('6 months', '6 bulan'),
                      'annual': s.t('Yearly', 'Tahunan'),
                    }[offer['basePlanId']]!,
                    style: const TextStyle(fontSize: 23, fontFamily: 'Fredoka'),
                  ),
                  Text(
                    (offer['phases'] as List)
                        .map(
                          (p) => p['priceMicros'] == 0
                              ? s.t(
                                  '${period(p['billingPeriod'])} free',
                                  'Gratis ${period(p['billingPeriod'])}',
                                )
                              : '${p['formattedPrice']} / ${period(p['billingPeriod'])}',
                        )
                        .join(' → '),
                  ),
                  if ((offer['phases'] as List).any(
                    (p) => p['priceMicros'] == 0,
                  ))
                    Text(
                      s.t(
                        'Trial available for eligible accounts',
                        'Trial tersedia untuk akun yang memenuhi syarat',
                      ),
                    ),
                ],
              ),
            ),
          ),
        if (busy)
          const Padding(
            padding: EdgeInsets.all(20),
            child: LinearProgressIndicator(),
          ),
        if (message.isNotEmpty)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 20),
            child: Semantics(liveRegion: true, child: Text(message)),
          ),
        BigAction(
          s.t('Continue to Google Play', 'Lanjut ke Google Play'),
          selected == null || busy || s.premium ? null : buy,
        ),
        Text(
          s.t(
            'Renews automatically at the Google Play price shown. An eligible trial becomes paid after the trial ends unless canceled. Cancel in Google Play before renewal. Uninstalling does not cancel a subscription.',
            'Diperpanjang otomatis dengan harga Google Play yang ditampilkan. Trial yang memenuhi syarat menjadi berbayar setelah berakhir jika tidak dibatalkan. Batalkan di Google Play sebelum perpanjangan. Menghapus aplikasi tidak membatalkan langganan.',
          ),
        ),
        if (s.premium)
          TextButton(
            onPressed: manage,
            child: Text(s.t('Manage subscription', 'Kelola langganan')),
          ),
        TextButton(
          onPressed: busy ? null : () => invoke('restore'),
          child: Text(s.t('Restore purchases', 'Pulihkan pembelian')),
        ),
        TextButton(
          onPressed: busy ? null : catalog,
          child: Text(s.t('Reload offers', 'Muat ulang penawaran')),
        ),
        BigAction(
          s.t('Continue with free activities', 'Lanjut dengan kegiatan gratis'),
          widget.onContinue ?? () => Navigator.pop(context),
        ),
      ],
    ),
  );
}
