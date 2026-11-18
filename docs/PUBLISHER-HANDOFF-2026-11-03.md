# WOPH — persiapan penerbit Don Yaku Studio

3 November 2026. Dokumen koordinasi; belum ada AAB yang diunggah atau aplikasi yang dirilis.

## Identitas yang dapat diinformasikan

| Isian | Nilai |
| --- | --- |
| Nama aplikasi | WOPH |
| Package ID produksi | **com.zeka.woph** |
| ID preview pengembangan | com.zeka.woph.dev — jangan digunakan untuk listing produksi |
| Penerbit | Don Yaku Studio |
| Pengembang dan pengelola data | Zeka Edu Studio |
| Akun pengelola Console | zekaeduplay@gmail.com |
| Kontak publik dukungan/privasi | admin@zeka.co.id |
| Sasaran | Anak 2–5 tahun; kategori Console Ages 5 & Under |
| Bahasa | English utama; Bahasa Indonesia tersedia |
| Iklan | Tidak ada pada konfigurasi saat ini |
| Model akses | Empat permainan huruf gratis; modul lain dan My Pet premium |
| Langganan yang disepakati | Rp30.000/6 bulan; Rp49.000/tahun, seluruh profil dalam akun orang tua |
| Rencana ID subscription | woph_family; base plan six-months dan annual |

Package ID di atas sudah konsisten dalam source Android dan konfigurasi rilis, tetapi belum diverifikasi
ketersediaan/registrasinya di Console. Setelah dipakai di Play, perlakukan ID ini sebagai identitas tetap.
Produk dan base plan masih rencana; belum dibuat atau diaktifkan di Console. Harga checkout harus
menggunakan nilai lokal aktual dari Google Play, termasuk informasi periode dan perpanjangan.

Pemeriksaan Console terbaru: dashboard Don Yaku Studio berhasil dibuka dan menampilkan akun personal.
Daftar aplikasi yang dapat diakses saat pemeriksaan hanya memperlihatkan Zeka123; ini bukan bukti
bahwa tidak ada draft lain yang tersembunyi oleh pembatasan akses. Saat tombol Buat aplikasi ditekan,
Console menyatakan: "Anda tidak memiliki izin untuk membuat aplikasi baru". Tidak ada aplikasi baru,
perubahan Zeka123 atau perluasan izin yang dilakukan. User memilih meminta pemilik Don Yaku Studio
membuat wadah WOPH. Setelah dibuat, berikan akses WOPH kepada zekaeduplay@gmail.com.
Nama tampilan disarankan WOPH: Words & Phonics; bahasa default English (United States), jenis Game,
unduhan gratis dengan langganan dalam aplikasi nanti. Gratis pada listing tidak menghapus akses premium.
Persetujuan perjanjian Console dilakukan oleh pemilik akun.

## Tindakan penerbit yang dapat disiapkan sekarang

1. Pastikan dashboard merupakan akun penerbit Don Yaku Studio dan aplikasi yang dibuka benar WOPH,
   bukan Zeka123. Pastikan undangan zekaeduplay@gmail.com memiliki akses aplikasi/track yang diperlukan.
2. Periksa apakah listing WOPH sudah ada sebelum membuat yang baru. Gunakan ID com.zeka.woph
   ketika registrasi/paket pertama diminta; nama tampilan bukan bukti registrasi package ID.
3. Konfirmasikan upload key yang akan digunakan dan Play App Signing. Jangan menimpa atau membuat
   pengganti untuk key yang sudah terdaftar. Pilih versionCode di atas semua versi yang pernah diunggah.
4. Siapkan subscription/base plan dan license testers; pengaktifan pembayaran menunggu integrasi dan
   uji lisensi, restore, refund, pembatalan, masa tenggang, expiry serta isolasi antar akun.
5. Siapkan App access untuk reviewer secara privat di Console. Email pengelola Console bukan akun
   reviewer aplikasi; jangan memublikasikan password atau memasukkannya ke dokumen/repository ini.
6. Isi Target audience, IARC, Data safety dan kebijakan sesuai perilaku build final. Backup mengirim
   email, nickname dan riwayat belajar ke server ketika orang tua memilihnya; jangan deklarasikan
   tidak ada pengumpulan data. Tidak ada foto/rekaman anak dalam backup.
7. Setelah kandidat lolos gate build, unggah ke internal testing untuk pemeriksaan artefak dan pre-launch.
   Perbaiki hasilnya, kemudian distribusikan melalui closed testing. Produksi mengikuti akses dan
   persyaratan yang benar-benar muncul pada akun penerbit.

## Penghambat yang belum selesai

| Penghambat | Langkah penyelesaian berikut |
| --- | --- |
| Console menolak izin membuat aplikasi baru | Pemilik Don Yaku Studio membuat wadah WOPH dan memberikan akses aplikasi kepada zekaeduplay@gmail.com |
| SSH Biznet menolak identitas yang sebelumnya diizinkan | Operator memperbaiki akses melalui console Biznet; jangan mencoba key lain atau menonaktifkan verifikasi host |
| Backend Indonesia, DNS/TLS dan SMTP belum terbukti aktif | Deploy layanan WOPH terpisah, verifikasi wilayah dan email, uji login/reset/backup dua perangkat |
| Retensi salinan pemulihan/penghapusan belum ditetapkan operasional | Tetapkan dan uji penghapusan pada salinan backup sebelum kebijakan dipublikasikan |
| Audio Indonesia preview berlisensi nonkomersial | Ganti dengan sumber yang boleh didistribusikan secara komersial dan tinjau pelafalan EN/ID |
| Ledger audio belum disetujui per file | Inventaris terbaru 1.800 MP3, 0 persetujuan tercatat; ini ketiadaan bukti, bukan kesimpulan semua file melanggar |
| Billing belum lengkap | Lengkapi pilihan plan/harga aktual, verifikasi server, acknowledgement dan pembaruan status otomatis; uji melalui Play |
| Signing dan versionCode belum disediakan | Gunakan identitas upload resmi penerbit dan versi yang dikonfirmasi Console |
| Uji Android fisik kandidat final belum dilakukan | Ponsel/tablet, EN/ID, semua engine, audio, pembatasan waktu, drag/brushing, profil, backup dan penghapusan |

Jangan mengubah flag readiness menjadi true untuk melewati penghambat. Jangan menyertakan audio
preview yang belum berizin ke kandidat yang dibagikan di Play. Kebijakan privasi dan penghapusan
di source belum menjadi bukti URL publik berfungsi.

## Bukti dan pemeriksaan lokal

- config/release.json: identitas, scope paket dan status bukti.
- artifacts/closed-testing/production-preflight.json dan preflight.json: hasil audit lokal terbaru.
- scripts/play-preflight.py --track closed-testing --phase build: syarat kandidat awal.
- scripts/play-preflight.py --track closed-testing --phase publish: termasuk bukti pre-launch artefak.
- scripts/play-preflight.py --track production --phase publish: tambahan syarat produksi berlangganan.
- docs/PET-FIT-AND-CARE-AUDIT-2026-11-03.md: audit pemasangan dan gesture pet.

## Rujukan resmi

- [Target API level](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en):
  source menargetkan API 36 sesuai persyaratan aplikasi baru saat pemeriksaan ini.
- [Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en):
  deklarasi anak dan pengumpulan data harus cocok dengan aplikasi yang benar-benar didistribusikan.
- [Testing akun personal baru](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en):
  12 tester selama 14 hari berkelanjutan berlaku bagi akun personal yang memenuhi kondisi tanggal;
  jangan menerapkan aturan ini otomatis ke akun organisasi.
- [Billing](https://developer.android.com/google/play/billing/integrate): pembelian perlu diverifikasi
  dan di-acknowledge; integrasi source yang belum diuji tidak berarti langganan sudah berfungsi.

Tidak ada jaminan persetujuan otomatis Google. Dokumen ini tidak menyertakan kredensial atau data anak.
