# Audit dan perbaikan area orang tua WOPH

Tanggal: 25 November 2026. Cakupan: akun/gerbang orang tua, pengaturan keluarga,
penawaran awal, langganan Google Play, pemulihan, bantuan dan akses pengaturan
backup/privasi. Tidak memulai migrasi Flutter atau mengirim rilis produksi.

## Dasar penilaian

Audit memakai screenshot HP pada sesi ini, kode aplikasi, status transaksi uji
yang telah dikonfirmasi Google, dan pratinjau browser dengan akun sintetis.
Impeccable dan UI/UX Pro Max digunakan untuk ketahanan error, hierarki, ukuran
sentuh, navigasi dan tipografi. Skill tambahan tidak dipasang: kemampuan yang
dibutuhkan sudah tersedia, dan penambahan skill tidak menggantikan pengujian.

Implementasi Zeka123 yang dibaca: `flutter_app/lib/screens/entry_premium_page.dart`
dan `entry_premium_offer.dart`. Pola yang diadaptasi adalah satu komponen
penawaran bersama, pilihan paket eksplisit, serta trial berdasarkan kelayakan
Google Play. Harga/trial Zeka123 tidak disalin: WOPH tetap7hari, Rp10.000/bulan,
Rp30.000/6bulan dan Rp49.000/tahun di Indonesia, jika ditawarkan Google.

## Temuan dan tindakan

| Prioritas | Temuan terverifikasi | Perbaikan/status |
| --- | --- | --- |
| P1 | Restore pada HP terus menampilkan Checking tanpa hasil yang terlihat | Watchdog30detik mengembalikan kontrol dan menjelaskan coba pulihkan lagi, bukan membeli ulang. Permintaan API dibatasi20detik. Uji ulang nyata masih diperlukan. |
| P1 | Jalur awal hanya mengarahkan ke parents area, berbeda dari pemilihan paket | Satu halaman `familyOffer` dan satu renderer Google checkout dipakai dari kedua jalur. Tes membandingkan isi checkout keduanya. |
| P1 | Paket bulanan biasa dan trial muncul sebagai dua pilihan bulanan | Tiga pilihan base plan. Trial eligible Google diprioritaskan; pilihan eksplisit yang sudah dipilih dijaga. Tidak menyatakan trial tersedia bila tidak dikembalikan Google. |
| P1 | Callback verifikasi yang gagal dapat menampilkan pesan teknis dan meminta password untuk semua403 | Pesan pemulihan terarah; password diminta ulang hanya untuk `Parent gate required`. Respons akun lama tidak boleh mengganti akun baru. |
| P2 | Ukuran UI orang tua terlalu besar sehingga membaca harga membutuhkan banyak guliran | Stylesheet khusus orang tua, judul25–26px, isi16px, bantuan13–14px, kontrol48px, radio24px di dalam label besar. Gaya permainan anak tidak diubah. |
| P2 | Premium, backup dan bantuan sulit ditemukan di halaman panjang | Pintasan di atas untuk profil, premium, backup dan bantuan. Premium membuka halaman bersama; bagian lain dibuka dan fokus diarahkan. |
| P2 | Pesan trial/perpanjangan berulang pada setiap kartu | Harga per periode ditampilkan pada kartu; rangkuman terpilih dan penjelasan perpanjangan/pembatalan dikelompokkan dekat CTA. |
| P2 | Tombol lanjut terlihat dapat ditekan sebelum paket dipilih | Dinonaktifkan sampai ada pilihan valid. Tidak ada pilihan paket default. |
| P2 | Pengguna dapat merasa harus membeli agar bisa melanjutkan | Lanjut gratis tersedia di bagian atas dan bawah penawaran; laporan/backup dan kegiatan gratis dijelaskan tetap tersedia. |
| P2 | Status aktif kurang membedakan akses yang dikonfirmasi dari tanggal penagihan | Tanggal dan waktu akses terkonfirmasi ditampilkan, tanpa mengklaim sebagai tanggal tagihan. Rincian perpanjangan/pembatalan diarahkan ke Google Play. |
| P2 | Kode penguji masih memenuhi panel ketika pengguna ingin membeli | Disimpan dalam disclosure terpisah dan tidak ditampilkan untuk premium aktif. |
| P2 | Koneksi billing native dapat putus; receipt yang sudah acknowledged dikonfirmasi lagi | Auto-service reconnection dan pelacakan acknowledgement dalam memori; null-list restore ditangani. Kompilasi berhasil, belum dikirim dalam APK baru. |
| P2 | Salah kata sandi tidak memberi pemulihan yang cukup jelas | Patch sebelumnya tetap dipertahankan: pesan lokal, fokus koreksi, loading, timeout, kontrol aktif kembali. |

## Alur akhir

Setelah akun/email/persetujuan yang diperlukan siap, orang tua yang belum premium
melihat penawaran awal sebelum masuk kegiatan anak, jika Google billing tersedia
untuk akun tersebut dan penawaran belum dilewati. Penyiapan profil yang sedang
berlangsung tetap diselesaikan. Dari parents area, Premium membuka halaman yang
sama dengan navigasi kembali ke area orang tua. Checkout dilindungi sesi orang
tua; menampilkan harga tidak memberi hak membeli tanpa gerbang tersebut.

Harga dan kelayakan berasal dari Google Play. Tidak ada pembayaran otomatis dari
halaman WOPH. Pengguna memilih paket lalu melanjutkan ke konfirmasi Google.
Receipt tetap diverifikasi server sebelum akses diberikan. Tidak ada perubahan
persetujuan data, penyimpanan keluarga, izin mikrofon atau wilayah server.

## Bukti pengujian

- `scripts/parent-area-audit.cjs`:8kombinasi EN/ID ×320/390/768/1024px; tidak ada
  overflow horizontal, tiga pilihan, tanpa pilihan default, tombol lanjut sesuai
  pilihan, harga/rangkuman sesuai, halaman awal/parents identik.
- Simulasi native tanpa callback: tombol pemulihan pulih setelah30detik dan akses
  premium tidak dicabut oleh timeout. Simulasi receipt berhasil, API menggantung,
  penawaran kosong, canceled, pending, restore-empty dan store-unavailable lulus.
- `scripts/parent-password-retry-review.cjs`:403/429/401/offline/koreksi/sukses EN/ID
  lulus dengan kata sandi sintetis.
- Screenshot di `artifacts/parent-area-audit-20261125`; diperiksa pada lebar390 dan
  1024px. Ini pratinjau browser, bukan bukti screen reader atau semua perangkat.
- Detector Impeccable tidak melaporkan temuan mekanis pada file yang diubah.
- `compileDebugJavaWithJavac`:berhasil. Ini bukti kompilasi, bukan pengujian checkout
  native baru atau rilis APK/AAB.

## Pemasangan

UI sudah dipasang sebagai image `woph-account:parent-audit-20261125`, image
terpisah dengan health check dan rollback. Empat hashfile aktif cocok dengan
sumber lokal teruji. Backend dan volume keluarga tidak diganti. Pembelian publik
tetap tidak diaktifkan; mode Google QA tetap hanya akun pemilik yang disetujui.
UI termuat pada pembukaan ulang penuh WOPH, tanpa APK baru.

## Sisa penerimaan yang nyata

1. Hubungkan kembali HP untuk memeriksa ukuran/fokus halaman baru dan mengulang
   Restore purchases. ADB kosong pada pemeriksaan terakhir.
2. Perubahan Java billing memerlukan APK QA berikutnya, tanda tangan Google Play
   yang cocok, serta uji transaksi/restore/cancel/refund; belum dinyatakan selesai.
3. Tinjauan akun pembayaran Don Yaku Studio tetap perlu dilakukan pemilik.
4. Audit ini tidak menjadikan pengajuan produksi otomatis lulus atau membuktikan
   kepatuhan hukum/aksesibilitas penuh.

## Rujukan resmi

- https://support.google.com/googleplay/android-developer/answer/9900533/
  — kejelasan harga, konversi trial dan pembatalan.
- https://developer.android.com/google/play/billing/integrate
  — verifikasi dan acknowledgement sebelum menganggap pembelian tuntas.
- https://developer.android.com/google/play/billing/lifecycle/subscriptions
  — status langganan dan pemulihan akses.
