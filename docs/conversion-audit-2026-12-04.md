# Audit Konversi WOPH: dari Install sampai Berlangganan

**Tanggal:** 4 Desember 2026
**Cakupan:** splash screen, sambutan & onboarding, login/akun, penawaran di awal, Parents Area, dan halaman pembayaran.
**Tujuan:** mengurangi orang tua yang berhenti di tengah jalan, lalu mengubah lebih banyak pengguna yang baru install menjadi pelanggan WOPH Family.

---

## 1. Ringkasan untuk manajemen

| | Sebelum | Sesudah |
|---|---|---|
| Layar pertama | Teks polos "Loading…" | Splash berlogo dengan Wopi bergerak |
| Bahasa onboarding di HP berbahasa Indonesia | Selalu Inggris | Otomatis Bahasa Indonesia |
| Sambutan | Tidak ada; langsung formulir | Layar "Halo! Aku Wopi." + janji "1 menit" |
| Langkah setup sebelum akun | 9 langkah | 4 langkah inti (umur, nama panggilan, bahasa, akun) |
| Paywall | Generik, 2 manfaat, belum ada paket terpilih, tombol nonaktif di bawah layar, uji coba tersembunyi | Judul uji coba 7 hari, 4 manfaat, paket dengan uji coba terpilih otomatis, harga per bulan & persen hemat, tombol menempel di bawah |
| Jalan upgrade dari Parents Area | Harus cari bagian paket di bawah | Kartu Premium bergambar Wopi di bawah laporan anak |
| Muat ulang aplikasi (kunjungan kedua) | 2,9 MB, DOMContentLoaded 1.974 ms | 159 KB, DOMContentLoaded 186 ms |

Semua perubahan ada di sisi web/server, jadi berlaku tanpa update APK setelah deploy. Beberapa perbaikan besar lain butuh APK atau backend baru; daftarnya ada di bagian 5 (roadmap).

---

## 2. Peta funnel

```
Install → Splash → Sambutan → Setup singkat → Buat akun → Penawaran keluarga
        → Anak bermain (gratis) → Tap konten premium → Gate orang tua → Paywall → Google Play
                                → Parents Area → Kartu Premium → Paywall → Google Play
```

Ada dua jalan menuju pembayaran:

1. **Saat masuk:** penawaran keluarga muncul sekali.
2. **Setelah bermain:** lewat konten premium yang disentuh anak (selalu melalui gate perkalian orang tua), atau lewat Parents Area.

Anak tidak pernah langsung melihat layar pembayaran.

---

## 3. Temuan per tahap

Tingkat: 🔴 tinggi (langsung menghilangkan pengguna) · 🟠 sedang · 🟢 rendah.

### 3.1 Splash & kecepatan muat

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| S1 | Layar pertama hanya teks "Loading…" di latar polos, sehingga aplikasi terasa rusak di jaringan lambat. | 🔴 | ✅ Diganti splash bermerek (logo, Wopi melayang, 3 titik warna, "Menyiapkan petualangan…"). Inline di `index.html`, jadi tampil sebelum file lain dimuat. |
| S2 | Semua file dikirim `no-store` dan tanpa kompresi. Setiap pembukaan mengunduh ulang ±3 MB dalam ±90 request. | 🔴 | ✅ File ber-versi (`?v=`) di-cache 1 tahun, gambar/suara di `/assets/` 1 minggu, dan teks dikompres gzip. Halaman HTML & manifest tetap `no-store`, jadi deploy baru langsung terlihat. |
| S3 | Splash native Android dan halaman offline masih bawaan WebView. | 🟠 | ⏭ Roadmap (butuh APK). |

### 3.2 Sambutan & onboarding

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| W1 | Onboarding selalu berbahasa Inggris, termasuk di HP berbahasa Indonesia (mayoritas pasar). | 🔴 | ✅ Bahasa awal mengikuti bahasa perangkat (id/ms/jv/su → Indonesia, lainnya → Inggris). |
| W2 | Tidak ada sambutan; orang tua langsung diberi formulir tanpa tahu nilai aplikasinya. | 🟠 | ✅ Layar sambutan Wopi: belajar huruf & bunyi, suara Indonesia & Inggris, tanpa iklan, dan "Persiapan hanya 1 menit". Ada tautan "Sudah punya akun? Masuk". |
| W3 | 9 langkah setup sebelum akun dibuat. Setiap langkah tambahan menurunkan penyelesaian. | 🔴 | ✅ Default menjadi 4 langkah inti. Pertanyaan lain tetap opsional. |

### 3.3 Login & akun

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| L1 | Daftar memakai email + kata sandi dalam 2 langkah; tidak ada Google Sign-In. | 🟠 | ⏭ Roadmap (butuh APK + backend). |
| L2 | Tidak bisa mencoba sebelum membuat akun (mode tamu). | 🟠 | ⏭ Roadmap. |
| L3 | Lupa kata sandi dan tampilkan kata sandi sudah ada. Verifikasi email tidak menghalangi pembelian. | 🟢 | Sudah baik, tidak diubah. |

### 3.4 Penawaran & paywall

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| P1 | Uji coba gratis 7 hari, pesan terkuat, tersembunyi di teks kecil. | 🔴 | ✅ Badge "GRATIS 7 HARI", judul "Coba semua kegiatan gratis 7 hari", tombol "Mulai 7 hari gratis". |
| P2 | Tidak ada paket terpilih, sehingga tombol beli nonaktif dan orang tua harus memilih dulu. | 🔴 | ✅ Paket yang punya uji coba gratis terpilih otomatis (saat ini bulanan, karena hanya paket itu yang punya penawaran `trial-seven-days` di Play). Judul, tombol, dan ketentuan selalu mengikuti paket yang dipilih, jadi tidak pernah menjanjikan gratis untuk paket tanpa uji coba. |
| P3 | Tombol beli berada di bawah lipatan layar. | 🟠 | ✅ Tombol menempel di bawah layar. |
| P4 | Hanya 2 manfaat dan harga tanpa pembanding. | 🟠 | ✅ 4 manfaat. Setiap paket menampilkan ≈ harga per bulan dan "hemat X%"; paket tahunan diberi label "Paling hemat". Format angka mengikuti harga Google Play (Rp 4.083, bukan Rp 4,083). |
| P5 | Ketentuan berlangganan harus jelas (kebijakan Google Play). | 🟢 | ✅ Kalimat ketentuan dinamis, contoh: "Gratis 7 hari, lalu Rp 49.000 / 1 tahun. Batalkan kapan saja di Google Play…". Teks perpanjangan otomatis, pulihkan pembelian, dan kelola langganan tetap ada. |
| P6 | Penawaran keluarga hanya muncul sekali di awal, sebelum anak sempat merasakan aplikasi. | 🟠 | ✅ Judul diperjelas: "Petualangan penuh bersama Wopi". ⏭ Waktu tampil setelah aktivitas pertama masuk roadmap. |

### 3.5 Parents Area

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| A1 | Masuk perlu kata sandi. | 🔴 | ✅ (deploy 3 Des) Cukup soal perkalian yang dicek server. |
| A2 | Tampilan kurang menarik. | 🟠 | ✅ (deploy 3 Des) Redesign: hero, chip, ikon 3D. |
| A3 | Tidak ada ajakan upgrade di tempat orang tua melihat progres anak. | 🔴 | ✅ Kartu Premium bergambar Wopi dengan nama anak, tepat setelah laporan belajar. Kartu hanya muncul untuk akun gratis di mode Google Play. |

---

## 4. Verifikasi

- **Alur pembayaran (lokal, mode Google Play, katalog Play tiruan dengan 3 paket + uji coba):**
  Parents Area → gate perkalian → kartu Premium → paywall (bulanan + uji coba terpilih; tahunan ≈ Rp 4.083/bulan hemat 59%, 6 bulan ≈ Rp 5.000/bulan hemat 50%) → "Mulai 7 hari gratis" → gate → `purchasePlan` terpanggil dengan paket yang dipilih. Saat paket tahunan (tanpa uji coba) dipilih, judul berubah menjadi "Buka semua kegiatan WOPH" dan tombol menjadi "Lanjut ke Google Play".
- **Paywall juga dicek untuk:** tanpa uji coba, mata uang USD, akun sudah premium, dan katalog sedang dimuat.
- **Onboarding:** sambutan → 4 langkah → akun, di HP berbahasa Indonesia.
- **Server:** 5 unit test baru untuk cache/gzip (`backend/tests/test_static_cache.py`) lulus. Seluruh test backend: 143 dijalankan; 2 kegagalan sudah ada sebelumnya dan tidak terkait (`test_verification_email` import path, bukti `test_release_gate`).

---

## 5. Roadmap (belum dikerjakan)

> **Keputusan bisnis terbuka:** di Play Console, uji coba 7 hari hanya ada di paket bulanan. Menambahkan penawaran uji coba ke paket tahunan memungkinkan paywall menonjolkan paket paling hemat sekaligus gratis 7 hari.


| Prioritas | Item | Butuh | Dampak yang diharapkan |
|---|---|---|---|
| 1 | **Penghitung funnel yang ramah privasi.** Hitungan agregat per tahap (install → sambutan → akun → paywall → trial), tanpa data pribadi anak. Tanpa ini, dampak perubahan tidak bisa diukur. | Backend | Bisa mengukur |
| 2 | **Google Sign-In** sebagai opsi daftar satu ketukan. | APK + backend | Akun ↑ |
| 3 | **Coba dulu sebelum akun** (mode tamu, progres dipindah saat daftar). | Backend + app | Penyelesaian onboarding ↑ |
| 4 | **Penawaran keluarga ditampilkan setelah aktivitas pertama**, bukan sebelum anak bermain. | App | Trial ↑ |
| 5 | **Pengingat akhir uji coba** (email hari ke-5) berisi ringkasan progres anak, memakai fitur ringkasan orang tua yang sudah ada. | Backend | Trial → bayar ↑, refund ↓ |
| 6 | **Splash native Android 12+ dan halaman offline bermerek.** | APK | Kesan pertama |

---

## 6. Catatan rilis

- File yang berubah: `app/app.js`, `app/index.html`, `app/parent-area.css`, `prototype/welcome.js`, `prototype/welcome.css`, `prototype/premium-access.js`, `backend/server.py`.
- Gambar di `/assets/` sekarang di-cache 1 minggu. Jika sebuah gambar diganti tanpa mengganti nama file, perangkat bisa melihat versi lama sampai 7 hari. Aturannya: **gambar baru = nama file baru**.
- Perubahan `app.js` berarti build APK berikutnya perlu atestasi ulang oleh pemilik.
