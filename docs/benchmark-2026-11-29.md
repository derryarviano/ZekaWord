# WOPH vs aplikasi belajar anak teratas — 29 November 2026

Ruang lingkup: aplikasi Flutter (`flutter/`). Pembanding: Khan Academy Kids, Lingokids, Duolingo ABC, Endless Alphabet, Teach Your Monster to Read, ABCmouse, dan Marbel (pasar Indonesia).

**Catatan data:** riset web tidak menemukan peringkat unduhan 2026 yang bisa diverifikasi. Angka "30 juta+ unduhan" untuk Khan Academy Kids berasal dari satu situs ulasan orang tua. Data Marbel di Play Store juga tidak ditemukan. Untuk angka pasti, cek AppBrain atau Play Console.

## 1. Pola yang membuat mereka berhasil

| Pola | Contoh | Bukti |
|---|---|---|
| Jalur belajar yang menyesuaikan diri (adaptif) | Khan Academy Kids: tombol panah besar memulai jalur personal yang menyesuaikan level dan hasil anak | [Khan Kids help](https://khankids.zendesk.com/hc/en-us/articles/360006764812), [ulasan educator](https://www.educatorstechnology.com/2026/09/khan-academy-kids-review.html) |
| Satu karakter pemandu yang selalu ada | Kodi di Khan Kids; karakter yang bertanya dan menyemangati | [Khan Kids ELA](https://www.khanacademy.org/kids/ela) |
| Bintang harian yang ditukar stiker | Lingokids: bintang di-reset setiap hari, stiker bisa diklaim kapan saja | [Lingokids Rewards](https://help.lingokids.com/hc/en-us/articles/18393545177874-Rewards) |
| Belajar lewat bermain dan rutinitas | Lingokids Playlearning™, batas waktu layar | [Playlearning](https://help.lingokids.com/hc/en-us/articles/23532720590610-What-is-Playlearning) |
| Fonik pendek, huruf yang bersuara | Duolingo ABC, Endless Alphabet | [ringkasan 2026](https://brighterly.com/blog/best-reading-apps-for-kids/) |
| Perpustakaan dan konten offline | Khan Kids: buku, video, mewarnai, "Kodi's Suitcase" offline | [Common Sense](https://www.commonsensemedia.org/app-reviews/khan-academy-kids) |
| Lagu dan video | Lingokids "Games & Shows" | [App Store](https://apps.apple.com/us/app/lingokids-play-learn-english/id1002043426) |

## 2. Peta celah WOPH

| Pola | Sebelum hari ini | Sekarang |
|---|---|---|
| Jalur per dunia, bintang, Wopi di node berikutnya | ✅ (28–29 Nov) | ✅ |
| Jalur adaptif | ❌ hanya memilih aktivitas yang paling lama tidak dimainkan | ✅ setiap pelajaran ke-3 di hari itu mengulang aktivitas yang masih lemah (rata-rata 3 pelajaran terakhir < 2,5 bintang) |
| Panah besar di hari pertama | ❌ | ✅ tangan menunjuk tombol main dan Wopi mengucapkan ajakan, sampai anak menekannya pertama kali |
| Pemandu selalu ada | ✅ Wopi di setiap aktivitas, ketuk untuk mendengar ulang | ✅ |
| Bintang harian → stiker | ✅ target 3 matahari, stiker setiap 5 pelajaran | ✅ |
| Huruf bersuara | ❌ | ✅ (sebagian) huruf diucapkan saat masuk slot dan bisa diketuk ulang; rekaman ada untuk 20/26 huruf EN dan 17/26 huruf ID, sisanya memakai TTS perangkat |
| Laporan orang tua | ✅ laporan bicara | ✅ ditambah peta kemampuan per bidang dan daftar "bagus dimainkan lagi" |
| Avatar atau peliharaan | ✅ hewan peliharaan dengan baju | ✅ |
| Perpustakaan dan offline | ✅ buku dan aset lokal | ✅ |
| Lagu dan video | ❌ | ❌ butuh produksi konten |
| Animasi karakter (mulut, kedip) | ❌ | ❌ butuh aset Rive/Lottie dari desainer |

## 3. Skor (Flutter)

| Dimensi | Bobot | 28 Nov | 29 Nov |
|---|---|---|---|
| Visual & aset | 10% | 8,5 | 8,5 |
| Navigasi untuk anak belum bisa membaca | 10% | 8,0 | 8,5 |
| *Game feel* | 15% | 8,0 | 8,5 |
| Umpan balik & reward | 15% | 8,5 | 8,5 |
| Latihan bicara | 15% | 7,5* | 7,5* |
| Audio & narasi | 10% | 8,0* | 8,0* |
| Keamanan & area orang tua | 10% | 8,5 | 8,5 |
| Aksesibilitas | 5% | 7,5 | 7,5 |
| Motivasi jangka panjang | 10% | 8,5 | 8,5 |
| **Total** | | **8,1** | **8,3** |

\* Belum diuji di HP sungguhan dengan anak.

Penilaian sendiri dan belum diuji pengguna. Selisih 0,2 menuju 8,5 bergantung pada uji di HP dengan anak (bicara, audio) dan animasi karakter profesional.

## 4. Roadmap menuju setara aplikasi teratas

1. **Uji lapangan** (paling penting): 5+ anak dan 3 HP. Kalibrasi ambang bicara dan volume audio dari data tingkat yang sudah dicatat secara lokal.
2. **Lengkapi rekaman suara huruf**: 6 huruf EN dan 9 huruf ID yang belum ada. Tambahkan rekaman bunyi fonik (/b/, bukan "bi").
3. **Animasi karakter Wopi** (Rive): mulut bergerak saat narasi, mata berkedip, reaksi.
4. **Lagu pendek per dunia** (30–60 detik): pola utama Lingokids. Butuh komposer dan hak cipta yang jelas.
5. **Tingkat kesulitan di dalam aktivitas** — SELESAI 29 Nov: 2 pilihan untuk anak yang kesulitan, 4 pilihan untuk anak yang mahir, langsung menyesuaikan di dalam sesi.
6. **Ringkasan mingguan untuk orang tua** lewat email (layanan email sudah ada di backend).
