# Peta fitur Giggle Academy untuk arah Zeka Word

Tanggal riset: 18 Oktober 2026. Status: pemetaan referensi produk dan contoh interaksi selesai pada cakupan sesi tamu. Hasil audit langsung terbaru ada di bagian 8; bagian 1 adalah catatan layar awal.

## Bukti dan batas pemeriksaan

- Aplikasi Android terdeteksi: `com.giggleacademy.app`, versi 1.40.0 (1804).
- Halaman utama dibaca langsung melalui ADB. Bukti: `screen-01.png` dan `screen-03.png` di folder ini.
- Kendala `INJECT_EVENTS` telah teratasi. Ketuk, geser, dan pembacaan layar berhasil dipakai untuk audit langsung.
- Label **Layar** berarti terlihat langsung, **Resmi** berarti dijelaskan pengembang tetapi belum diuji di HP ini, **Belum diuji** berarti fungsi belum diketahui. Ikon saja tidak dianggap bukti fungsi.
- Ini pemetaan pengalaman dan produk, bukan pemeriksaan kode internal, server, atau algoritme aplikasi.

## 1. Inventaris yang terlihat di HP

| Area | Bukti layar | Arti untuk pemetaan | Yang belum diketahui |
|---|---|---|---|
| Pusat Pembelajaran | Judul dan Lv 1 | Ada konteks level belajar | Pemilihan level, asesmen awal, syarat naik level |
| Unit tematik | Unit 1: Warna - Pemula | Pelajaran dikelompokkan berdasarkan tema | Jumlah unit dan struktur seluruh level |
| Jalur aktivitas | Susunan horizontal dengan beberapa lingkaran aktivitas | Pelajaran ditampilkan sebagai perjalanan | Apakah bebas dipilih atau terkunci berurutan |
| Pengenalan | Aktivitas Hello! | Ada aktivitas pembuka | Isi, durasi, jenis interaksi |
| Variasi aktivitas | Percikan Warna 1, Permainan Memori, Warna 1 | Satu tema memiliki beberapa jenis aktivitas | Aturan permainan dan cara menilai jawaban |
| Pencapaian visual | Tiga bintang di atas Hello! | Ada indikator pencapaian | Bintang berarti selesai, akurasi, atau penilaian lain |
| Navigasi perjalanan | Deretan titik, bendera, ikon piala | Ada representasi posisi/tujuan | Hubungan titik dengan unit atau level |
| Akun | Tombol Daftar | Jalur registrasi tersedia | Penyimpanan progres tamu, login dan sinkronisasi |
| Identitas anak | Avatar anak pada jalur | Ada representasi pengguna | Kustomisasi dan dukungan beberapa anak |
| Menu tambahan | Ikon gabungan buku/kartu/balok | Ada pintu menuju area tambahan | Nama menu dan daftar fitur di dalamnya |
| Ikon podium | Podium 1-2-3 | Fungsi belum diuji | Belum boleh disimpulkan sebagai leaderboard |
| Ikon globe dan angka 40 | Globe dengan penanda angka | Ada informasi tambahan | Belum diketahui apakah poin, koleksi, atau hal lain |
| Karakter pendamping | Kelinci dan karakter kuning | Identitas visual memakai karakter | Apakah karakter memberi instruksi atau berinteraksi |
| Tata layar | Landscape, ilustrasi besar, teks ringkas | Interaksi dirancang sangat visual | Audio, ukuran sentuh efektif, aksesibilitas |

## 2. Cakupan produk dari sumber resmi

Fitur berikut perlu diverifikasi terhadap versi dan akun di HP ini.

| Kelompok | Fitur yang dijelaskan pengembang | Sumber |
|---|---|---|
| Siklus unit | Satu tema, beberapa permainan singkat, pengulangan kata, latihan mengucapkan, ulasan akhir, perayaan, streak dan hadiah | [Struktur pelajaran](https://www.giggleacademy.com/blog/what-a-ten-minute-giggle-academy-lesson-actually-looks-like) |
| Aktivitas tambahan | Sebagian unit memakai cerita; tersedia tutor Mai, lagu, podcast, flashcard, seni dan worksheet | [Struktur pelajaran](https://www.giggleacademy.com/blog/what-a-ten-minute-giggle-academy-lesson-actually-looks-like) |
| Fondasi bahasa | Fonik; kosakata; buku bergambar; flashcard dengan pengulangan terjadwal | [Tentang produk](https://giggleacademy.com/id/about-us) |
| Fitur lanjutan | Tutor percakapan AI, suara orang tua untuk cerita, platform kreator, PlayZone, video dan latihan berbicara | [Tentang produk](https://giggleacademy.com/id/about-us) |
| Kurikulum | Level awal bertema warna, emosi, keluarga, kebersihan dan benda sehari-hari; keterampilan asosiasi gambar-kata, memori, mencocokkan, lalu bunyi huruf | [Kurikulum](https://giggleacademy.com/learning-course) |
| Akses belajar | Ketuk/seret, animasi, menggambar/mewarnai, panduan berbicara, laporan belajar dan mode offline | [Beranda Indonesia](https://giggleacademy.com/id) |

Keterangan: daftar resmi adalah klaim produk, bukan jaminan seluruh fitur bisa dipakai offline atau tersedia untuk semua pengguna. Latihan berbicara juga belum membuktikan adanya penilaian pelafalan otomatis yang akurat.

## 3. Model pengalaman yang dapat dijadikan referensi

Sintesis untuk desain Zeka Word, bukan urutan layar yang seluruhnya sudah diuji:

Pilih tema → kenali kata melalui gambar dan audio → praktik dengan beberapa permainan → ucapkan kata → ulasan → lihat pencapaian → kembali belajar atau eksplorasi materi tambahan.

Pelajaran desain yang dapat diambil:

1. Satu tema menjadi pengikat aktivitas agar anak tidak berpindah konteks terus-menerus.
2. Kata yang sama bisa dipakai oleh beberapa bentuk latihan. Variasi permainan tidak harus berarti membuat materi baru setiap kali.
3. Progres perlu mudah dipahami anak, sedangkan hasil keterampilan perlu bisa dipahami pendamping.
4. Karakter, suara, animasi, dan materi adalah bagian dari biaya produksi; daftar fitur saja tidak cukup untuk memperkirakan usaha.

## 4. Pilihan arah Zeka Word

Semua isi bagian ini adalah usulan, belum keputusan pengguna dan belum estimasi berdasarkan kode repo.

| Pilihan | Fokus | Keunggulan | Kebutuhan terbesar |
|---|---|---|---|
| A. Petualangan kata | Kosakata lewat gambar, audio dan permainan tematik | Ruang lingkup jelas; cocok untuk menguji pengalaman belajar | Materi tematik, ilustrasi, audio, mesin aktivitas, progres |
| B. Perjalanan membaca | Bunyi huruf, suku kata/kata, membaca bertahap dan pemahaman | Hasil belajar dapat dirumuskan lebih spesifik | Urutan pedagogis, konten bertingkat, asesmen dan ulasan |
| C. Dunia belajar luas | Kata, membaca, cerita, lagu, seni dan tutor | Banyak jalur eksplorasi | Tim konten besar, navigasi lebih kompleks dan biaya operasional |

Saran sementara: mulai dengan A, lalu tambahkan B apabila tujuan Zeka Word memang literasi. Pilih bahasa sasaran sebelum merancang fonik; struktur belajar membaca bahasa Indonesia tidak bisa sekadar memakai urutan fonik Inggris.

## 5. Kandidat prioritas jika memilih fokus kata/literasi

| Tahap | Kandidat fitur | Alasan |
|---|---|---|
| Prototipe | Satu tema, gambar dan audio asli, dengar-pilih gambar, mencocokkan, permainan memori, ulasan, progres tersimpan | Membuktikan siklus belajar dengan jumlah materi kecil |
| Versi awal | Beberapa unit, pengulangan kata yang belum dikuasai, hadiah sederhana, lanjutkan pelajaran, ringkasan untuk pendamping | Menguji keberlanjutan belajar dan keterbacaan hasil |
| Sesudah validasi | Cerita yang memakai kata yang sudah dipelajari, unduh materi, profil anak, sinkronisasi | Memperluas penggunaan setelah fondasinya bekerja |
| Eksperimen terpisah | Latihan suara dengan penilaian otomatis, tutor AI, dunia virtual, peringkat | Memerlukan pembuktian manfaat, biaya dan kualitas tersendiri |

Prioritas ini bukan penilaian kompleksitas kode Zeka Word. Workspace saat pemeriksaan baru berisi folder riset; kode repo belum ditinjau.

## 6. Rencana pemeriksaan awal (hasil pelaksanaannya di bagian 8)

| Urutan | Area yang dibuka | Hal yang dicatat |
|---|---|---|
| 1 | Menu tambahan dan pemilihan level | Struktur navigasi dan daftar konten |
| 2 | Satu aktivitas pengenalan | Instruksi, audio, animasi, kontrol dan durasi |
| 3 | Permainan memori dan latihan lain | Jawaban benar/salah, bantuan, percobaan ulang |
| 4 | Penyelesaian aktivitas/unit | Bintang, hadiah, nilai, streak, perubahan progres |
| 5 | Podium, globe dan karakter | Fungsi nyata masing-masing ikon |
| 6 | Area akun/pendamping | Laporan, pengaturan bahasa, profil dan penyimpanan progres |
| 7 | Cerita/flashcard/fonik jika tersedia | Kedalaman konten dan hubungan dengan pelajaran |
| 8 | Unduhan/offline jika tersedia | Materi yang bisa dipakai tanpa koneksi dan batasnya |

Menjalankan latihan untuk riset dapat menambah progres akun; setiap hasil perlu dicatat sebagai aktivitas riset agar tidak disalahartikan sebagai kemampuan anak.

## 7. Keputusan yang perlu dibuat sesudah penelusuran

- Siapa pengguna utama: rentang usia dan kemampuan awal?
- Hasil belajar utama: mengenal kata, memahami kata, membaca, atau berbicara?
- Bahasa sasaran dan bahasa instruksi?
- Dipakai mandiri atau dengan orang tua/guru?
- Platform utama dan kebutuhan offline?
- Seberapa banyak konten orisinal yang realistis dibuat dan dipelihara?
- Ukuran keberhasilan: kata yang tetap dikuasai setelah beberapa hari, kebutuhan bantuan, penyelesaian sesi, dan kemampuan menerapkan materi baru.

Gunakan pola pengalaman sebagai referensi; bangun identitas Zeka Word melalui materi, karakter, visual, audio dan implementasi sendiri.

## 8. Hasil audit langsung setelah izin USB aktif

Bagian ini memperbarui ketidakpastian pada catatan awal. Nama berkas merupakan bukti lokal dalam folder ini; nama berkas eksplorasi yang dibuat sebelum layar terbuka terkadang tidak sesuai isi, jadi gunakan indeks di bawah.

### Struktur navigasi yang terkonfirmasi

```text
Pusat Pembelajaran
├─ Ringkasan progres → Ganti Level → Kursus Utama / Fonik
├─ Jalur unit → pengenalan → memori → pelajaran interaktif → ulasan
├─ Eksplorasi Lainnya
│  ├─ Buku Cerita
│  ├─ Kartu Flash
│  ├─ Rencana mini
│  ├─ Fonik
│  ├─ Podcast
│  ├─ StudyBuddy
│  ├─ Seni
│  ├─ Giggle TV
│  ├─ Lembar Kerja
│  ├─ Arena
│  ├─ Kiki Talk
│  └─ Cari
├─ Podium → Top Pelajar / Tantangan Beruntun
├─ Globe → Homeland / Square / Arena
├─ Menu akun → Masuk / Daftar / ikon Google / ikon sekolah
└─ Karakter kuning → pendamping suara + My Sticker Book / ABC Story Island / M Town Talk
```

### Inventaris fitur dan kebutuhan implementasi

Kolom implementasi adalah usulan untuk Zeka Word, bukan hasil membaca kode Giggle Academy.

| Modul | Pengamatan langsung | Kebutuhan implementasi Zeka Word | Bukti |
|---|---|---|---|
| Kurikulum | Daftar Lv 1–8 terlihat. Lv 1 berlabel Pre-A1; Lv 8 berlabel A1, Berbicara di Sekolah, 16 unit/76 kata. Ada tab kursus utama dan fonik | Definisi kursus, level, tujuan, unit dan prasyarat di data | 73-levels.png, 74-change-level.png, 77-level-eight.png |
| Penguncian/progres | Unit selanjutnya menampilkan gembok. Ringkasan memuat medali, penghargaan dan penanda hadiah +200 menuju level berikutnya | Kebijakan unlock dan hadiah yang eksplisit; jangan hardcode di layar | 73-levels.png |
| Tujuan unit | Kartu Warna-Pemula menjelaskan empat kata target: green, blue, red, yellow, beserta gambar dan tombol suara | Daftar target kata serta tujuan belajar per unit | 11-flashcards.png (isinya ringkasan unit) |
| Pengenalan warna | Anak mengetuk percikan warna; teks target, ilustrasi dan empat titik progres berubah | Mesin aktivitas pengenalan dengan item bergantian dan kontrol transisi | 81-colors-exercise.png, 83-colors-step.png, 85-colors-step.png |
| Memori | Delapan kartu, empat pasangan gambar/kata warna. Pasangan cocok tetap terbuka. Saat salah, pada percobaan ini kartu pertama tetap terbuka dan kartu pembanding ditutup kembali | Status kartu, pasangan, input terkunci selama animasi, umpan balik dan kriteria selesai | 89-memory-pair.png sampai 96-memory-complete.png |
| Pelajaran Warna 1 | Adegan karakter, instruksi bertahap, pilihan warna dan objek katak. Setelah memilih hijau, muncul kuas/panduan mewarnai | Pemutar adegan dengan langkah interaktif; pilihan jawaban dan aktivitas mewarnai | 100-speaking-panel.png, 103-lesson-pause.png, 104-color-answer.png |
| Bahasa instruksi | Ada pilihan Hanya Inggris atau Inggris lalu bahasa Anda; keterangan bisa diubah kapan saja. Mode kedua dipilih dalam riset | Pisahkan bahasa UI, bahasa instruksi dan bahasa sasaran; urutan audio per bahasa | 100-speaking-panel.png |
| Ulasan | Memilih kendaraan lalu permainan bergerak, tombol lompat, penghitung koin 0/30 dan penanda 0/4 | Mesin permainan terpisah dari penilaian keterampilan; hubungkan melalui hasil aktivitas | 36-review.png, 38-review-game.png, 40-review-pause.png |
| Flashcard | Rekomendasi kata baru +20; tombol Kata; kategori kartu. Contoh alur: ketuk kartu → cek kecocokan house/gambar → repeat the word → konfeti → penghitung kata dipelajari menjadi 1 | Urutan tahap per kata, aset gambar/audio, jawaban, latihan suara, penyimpanan progres kata | 14-flashcards.png sampai 20-exit-activity.png |
| Fonik | Alfabet dan kelompok bunyi; per huruf ada lagu, menghubungkan titik, buku dan permainan terkait | Inventaris fonem/huruf dan beberapa jenis aktivitas yang memakai data target sama | 22-phonics.png |
| Menghubungkan titik | Jalur huruf a dengan titik bernomor dan panduan arah/gerak tangan | Data lintasan, urutan titik, toleransi sentuhan dan demonstrasi gerak | 24-phonics-exercise.png |
| Buku cerita | Katalog sesuai level/tema, filter A–E, seri rekomendasi, Dengarkan Saja. Pembaca memuat nomor halaman, Baca, Rekam, Main, putar otomatis, Manual/Auto, Giggle Cast, favorit dan berbagi | Katalog + buku + halaman + audio + reader state + rekaman + progres baca | 06-storybooks.png, 07-book-detail.png, 08-book-reading.png, 10-book-exit.png |
| Rencana mini | Paket rekomendasi Animals 1/2, All About Me. Detail Animals 1 memuat tujuan, kategori Kata pertama, Pra-sekolah dan 66 kata | Paket belajar dapat memakai ulang materi/kata lintas unit; simpan tujuan dan kelompok sasaran | 60-mini-plan.png, 61-mini-plan-detail.png |
| Podcast | Kategori lagu klasik, gerak ceria, waktu tidur dan tombol Unduh | Katalog audio, playlist, pemutar dan pengelolaan unduhan | 34-podcast.png |
| StudyBuddy | Pilihan Acak, Undang teman saya, Gabung Teman dengan kode | Jika dipilih: sesi bersama dan penghubung kode; kebutuhan server berbeda dari belajar mandiri | 43-studybuddy.png |
| Seni | Kategori hewan, kendaraan, orang, rumah, pakaian, makanan, bangunan dan huruf; Unduhan luring. Editor memuat warna, pensil, isi warna, penghapus, undo dan hapus | Kanvas mewarnai, aset garis, alat gambar dan draft karya | 45-art.png, 47-art-editor.png |
| Giggle TV | Layar Lagu berisi video dengan thumbnail, tab dan Unduhan luring | Katalog video, pemutar dan unduhan aset | 50-tv.png |
| Lembar Kerja | Kategori dan paket; Menebalkan Huruf menampilkan 26 halaman cetak dan Unduh | Katalog sumber cetak dan file unduhan; modul berbeda dari latihan digital | 52-worksheets.png, 53-worksheet-detail.png |
| Arena | Pemain Tunggal: Duel Kata, Memancing Kata, Pencocokan Nama dan kartu lain sebagian terlihat. Multiplayer Lokal: Pesawat Kata, Pertarungan Bel | Registry permainan, mode pemain, data soal dan hasil yang seragam | 55-arena.png, 56-arena-local.png |
| Kiki Talk | Deskripsi beo meniru ucapan, ramuan suara, kartu/kodeks dan Mulai | Perekaman, pemutaran ulang/efek suara, koleksi; jangan disamakan dengan tutor AI percakapan | 58-kiki.png |
| Pencarian | Cari pelajaran; kelompok Kosakata dan Berbicara, tema Alam/Tentang Aku/Rumah/Makanan dengan jumlah konten | Indeks konten lintas modul, tag tema/keterampilan dan filter | 59-search.png |
| Peringkat | Top Pelajar, aturan mingguan UTC+8, top 10 mendapat 100 Giggles; layar saat audit menyatakan babak final dan belum menerima pemain baru | Jika dipilih: periode kompetisi, aturan skor, penutupan dan penyaluran hadiah | 63-ranking.png, 64-ranking-rules.png |
| Streak | Hari beruntun, penanda hari 1–7, perbandingan dengan pelajar lain dan daftar peringkat | Catatan hari belajar dan kalender/zona waktu; terpisah dari penguasaan kata | 65-streak.png |
| Dunia/hadiah | Globe membuka Homeland, Square dan Arena. Saldo memakai simbol Giggles. Homeland menampilkan pakaian/barang berharga 10–100 pada contoh yang terlihat | Dompet virtual, inventaris, avatar dan katalog barang opsional | 69-homeland.png (peta), 70-homeland.png (katalog) |
| Square | Area berisi banyak avatar dan tombol karakter. Interaksi antar-avatar tidak diuji | Kehadiran avatar terlihat; belum ada bukti teknis apakah pemain nyata, bot atau real-time | 72-square.png |
| Akun | Menu tamu menawarkan Masuk, Daftar, ikon Google, ikon sekolah dan bantuan | Progres tamu dulu; migrasi akun/sinkronisasi hanya setelah kebutuhan jelas | 67-home.png (menu akun) |
| Pendamping suara | Karakter kuning, balon teks, visual gelombang suara, mikrofon, tombol riwayat percakapan dan indikator karakter | Pengelolaan giliran audio, teks, status listening/speaking dan konteks aktivitas; model AI internal belum diketahui | 107-companion-ready.png, 109-companion.png |
| My Sticker Book | Buku koleksi 0/601 dan petunjuk membuat stiker melalui kamera | Jika dipilih: kamera, pengenalan objek bila dibutuhkan, pembuatan aset dan koleksi; kemampuan pengenalan belum diuji | 108-stickers.png |
| ABC Story Island | Katalog cerita berbasis bunyi seperti Cat And Rat, Dog and Frog, Bug/Jug/Mug/Rug dengan notasi bunyi | Hubungan cerita dengan fonem dan kata target | 111-abc-ready.png |
| M Town Talk | Skenario pesta, toko, restoran dan lainnya. Contoh toko memuat dialog permintaan apel, audio, sorotan teks, lanjut dan skip | Mesin skenario percakapan terarah, giliran dialog dan teks tersinkron audio | 113-town-ready.png sampai 115-town-interaction.png |
| Jeda/keluar | Dialog konsisten berisi Keluar dan Lanjutkan pada beberapa aktivitas | Lapisan session state dan pause/resume bersama | 25-return.png, 40-review-pause.png, 48-art-exit.png |

### Hasil percobaan dan batas interpretasi

- Pengenalan empat warna selesai; aplikasi kemudian memuat permainan memori. Memori juga diselesaikan.
- Sesudahnya, dua aktivitas itu menampilkan tiga bintang; saldo yang sebelumnya 40 menjadi 100. Ini membuktikan progres dan hadiah diperbarui, tetapi belum membuktikan formula bintang atau pembagian hadiah per aktivitas.
- Flashcard menampilkan indikator mikrofon dan perayaan pada tahap repeat the word. Riset ini tidak menguji suara terkontrol, kebisingan, variasi pelafalan atau akurasi penilaian.
- Sampel cerita cukup untuk memetakan modul; tidak diperlukan membaca seluruh koleksi.
- Menu StudyBuddy diperiksa sampai pilihan metode bergabung. Tidak dilakukan pencarian pasangan acak atau pengiriman undangan.
- Tombol unduh terlihat pada beberapa modul. Tidak dilakukan pengujian tanpa jaringan, pengunduhan besar, atau pembuktian semua fitur offline.
- Registrasi, sinkronisasi lintas perangkat, laporan orang tua setelah login, kualitas tutor AI percakapan bebas dan kloning suara belum terverifikasi langsung. Antarmuka pendamping suara dan contoh skenario percakapan terarah sudah dilihat; keduanya tidak membuktikan kemampuan percakapan bebas atau jenis model yang digunakan.
- Warna 1 adalah pelajaran adegan dengan interaksi warna/mewarnai pada sampel yang diperiksa. Nama berkas yang mengandung `speaking` tidak berarti seluruh aktivitas itu adalah latihan berbicara.
- Pemilihan mode instruksi bilingual dan penyelesaian latihan menambah/mengubah progres tamu di HP. Data sesi ini merupakan aktivitas riset, bukan asesmen kemampuan anak.

## 9. Kesimpulan untuk pembandingan aplikasi berikutnya

Pemetaan Giggle Academy sudah cukup untuk referensi struktur produk dan rancangan alur implementasi. Kedalaman audit adalah sampel interaksi lintas modul, bukan pengujian seluruh isi atau sistem internal.

Hal paling berguna untuk dibandingkan berikutnya:

| Dimensi | Baseline Giggle Academy | Pertanyaan untuk referensi kedua |
|---|---|---|
| Hasil belajar | Kosakata, bunyi huruf, pemahaman dan berbicara bertahap | Apakah lebih kuat pada membaca, mengeja atau produksi bahasa? |
| Navigasi | Jalur terarah dan katalog eksplorasi terpisah | Lebih mudah dipahami anak atau lebih banyak pilihan? |
| Aktivitas | Banyak format memakai tema/kata yang sama | Aktivitas mana memberi latihan bermakna paling jelas? |
| Bantuan | Karakter, demonstrasi tangan, teks dan tombol suara | Bagaimana anak yang belum bisa membaca mendapat bantuan? |
| Pengulangan | Flashcard dan materi tematik lintas format | Apakah kata yang salah muncul lagi dengan aturan yang jelas? |
| Progres | Kata dipelajari, bintang, level dan streak | Apakah hasil menunjukkan kemampuan atau terutama penyelesaian? |
| Motivasi | Giggles, avatar, barang, peringkat, dunia dan arena | Seberapa banyak motivasi tambahan yang diperlukan Zeka Word? |
| Konten | Cerita, video, audio, permainan dan sumber cetak | Berapa besar beban produksi konten untuk manfaat yang diperoleh? |
| Infrastruktur | Belajar mandiri plus fitur sosial dan unduhan | Apa yang benar-benar perlu server/AI dan apa yang bisa lokal? |

Keputusan fitur final Zeka Word ditunda sampai referensi kedua dipetakan. Lihat `implementation-blueprint.md` untuk rancangan kode yang bisa digunakan sebagai kerangka pembahasan.
