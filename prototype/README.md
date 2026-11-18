# WOPH — prototipe UI interaktif

## Versi aktif — lima layar sesuai brief

Versi aktif hanya memuat **Home → pilih huruf → phonics → cocokkan kata–gambar → reward bintang**, dengan modal orang tua terkunci. Struktur aktif: tokens.css, ui.css, icons.js, illustrations.js, app.js. Tidak mengimpor stylesheet eksplorasi lama.

Logotype kiri atas sekarang SVG path yang digambar ulang, tidak lagi crop raster. Huruf/kata memakai Andika, judul memakai Fredoka, ikon hanya Phosphor duotone resmi. Tombol minimum 72 px. Lihat [DESIGN-REVIEW.md](DESIGN-REVIEW.md) untuk kaitan riset Giggle/Duolingo/ABC Kids, dua putaran screenshot/kritik/perbaikan, pengukuran, dan batas audio.

Pratinjau: http://127.0.0.1:4173/review.html. Alur utama: http://127.0.0.1:4173/?lang=id. Screenshot: screenshots/round-1/, screenshots/round-2/, screenshots/final/.

Bagian di bawah adalah riwayat desain lama dan tidak mendeskripsikan versi aktif saat ini.

## Pembaruan 04 — Wopi dan identitas visual

Nama maskot pada seluruh layar aktif diganti menjadi **Wopi**. Header kini merender gambar logotype dari aset logo oranye yang dipilih pemilik, dengan viewport crop CSS yang mengambil bagian WOPH/by zeka dari gambar asli. Tidak memakai tulisan WOPH dari font. Sumber gambar penuh dipertahankan di assets/woph-approved-logo.png.

Ikon kegiatan memakai SVG berwarna yang digambar khusus di assets/icons/: buku cerita, balok huruf, pengeras suara, taman, dan orang tua. Ketebalan bentuk, warna, dan lapisan dirancang sekeluarga. Ikon bukan emoji atau glyph font. Kartu jawaban, kontrol suara, token huruf, navigasi, dan tombol utama disesuaikan lewat styles-v4.css, yang menjadi stylesheet aktif.

Repo lokal kini memiliki origin https://github.com/derryarviano/ZekaWord.git. Ini tidak berarti berkas sudah diunggah; lihat git status/log untuk status aktual. Paket hasil inspeksi pihak ketiga dikecualikan dari Git.

Pratinjau terbaru disimpan di screenshots/woph-mobile-v4.png. Bagian versi 03 dan 02 berikut merupakan riwayat, sehingga masih menyebut Woyo dan stylesheet lama.

Versi visual **03 — Taman Kata** · 18 Oktober 2026. Prototipe HTML/CSS/JavaScript lokal; belum aplikasi Android atau build siap Play Console.

## Arah visual terbaru: Taman Kata

Pemilik mempertahankan font tetapi meminta komposisi aplikasi yang lebih menarik. Beranda kini menjadi taman bergambar dengan Woyo di lingkungan, tiga node kegiatan yang dapat diketuk, dan tombol mulai utama. Navigasi bawah berada dalam satu dock Duniaku/Buku kecil. Lebar aplikasi dibatasi 480 px agar tampil sebagai pengalaman mobile juga ketika dibuka di desktop.

Layar latihan menghilangkan taman: judul dan tombol audio berada di balon percakapan, dua objek jawaban memiliki bidang lembut dan efek tekan, token huruf memakai warna berbeda dengan glyph lebih gelap, serta feedback singkat tampil bersama karakter kecil. Tombol lanjut memenuhi lebar layar. Tidak ada musik otomatis, gerak berulang, countdown, atau penalti.

`index.html` sekarang memakai styles-v3.css (yang mengimpor dasar styles-v2.css). `app-v2.js`, styles-v2.css, dan screenshots/woph-mobile-v2.png menyimpan bagian eksplorasi sebelumnya; review-v2.html adalah salinan layout papan sebelumnya, bukan build lama yang terisolasi.

`assets/garden.png` dibuat dengan built-in image_gen: latar beranda portrait berupa taman buku cerita tenang, langit ivory/aprikot, bukit lavender, padang mint, jalan krem berkelok, pohon bulat di tepi dan pintu kecil; tanpa teks, karakter, UI, atau logo, area tengah lapang. Woyo dan node UI ditambahkan melalui HTML/CSS, bukan tertanam dalam gambar. Aset berasal dari exec-61a95a60-8b5e-476a-a189-fc772a02233d.png di keluaran image_gen.

Pemeriksaan ulang versi 03: syntax JavaScript; node Kenali kata menuju latihan; jawaban salah tetap belum membuka lanjut; jawaban benar; pasangan huruf; susun BOLA termasuk membatalkan token; cerita Bipi; hasil empat aktivitas. Tidak ada warning/error console pada alur tersebut. Papan 390×844 diperiksa secara visual. Uji usia/sensorik pada anak dan aksesibilitas menyeluruh tetap diperlukan.

Pratinjau terbaru: screenshots/woph-mobile-v3.png. Catatan versi 02 di bawah dipertahankan sebagai riwayat desain dan rincian prototipe.

## Membuka

Dari folder ini jalankan `python -m http.server 4173 --bind 127.0.0.1`, lalu buka http://127.0.0.1:4173/. Alternatif tanpa server: buka index.html di browser; penyimpanan lokal dapat berbeda pada URL file. Tidak perlu npm/build atau API key.

- index.html: aplikasi interaktif, responsif mobile/desktop.
- review.html: papan tiga layar dengan iframe berukuran 390×844; tampil diperkecil untuk perbandingan. Setiap layar tetap interaktif.
- `?screen=lesson&step=0&lang=id`: langsung ke latihan gambar.
- `?screen=lesson&step=2&lang=id`: langsung ke susun kata.
- `?screen=library`: koleksi.
- screenshots/woph-mobile-v2.png: tangkapan browser nyata, bukan mockup hasil generasi.

## Keputusan desain versi 02

Versi pertama terlalu menyerupai website dewasa. Versi kedua mengganti tipografi dengan Fredoka untuk heading/huruf dan Nunito untuk petunjuk, menggunakan font lokal berlisensi OFL di assets/fonts. Glyph materi perlu ditinjau penulis kurikulum sebelum dipakai untuk tracing produksi.

Pada lebar mobile 390 px: margin luar 22 px, judul pertanyaan 34 px, instruksi 15 px, tombol utama 20–21 px, kartu pilihan sekitar 195 px tinggi, gap pilihan 16 px. Tombol audio minimal 55 px tinggi, tombol utama sekitar 58–62 px. Skala menggunakan CSS pixels pada prototipe web, bukan pengukuran dp native Android.

Warna: latar lavender sangat muda #F7F6FC; teks utama #343153; tombol utama ungu #6C55B3; area pendamping aprikot; putih untuk kartu jawaban; hijau lembut untuk jawaban berhasil. Warna berfungsi sebagai hierarki dan status, bukan klaim bahwa setiap warna menghasilkan efek psikologis universal. Perlu uji langsung bersama anak/orang tua, termasuk kebutuhan sensorik yang beragam.

Hasil hitung kontras contoh: teks utama/latar sekitar 11,4:1, teks putih/tombol utama sekitar 5,85:1, teks tombol audio/latar sekitar 4,86:1. Teks sekunder diperkuat setelah pemeriksaan. Ini belum audit aksesibilitas menyeluruh.

Woyo menjadi pusat perhatian di beranda. Pada latihan, karakter kecil dan diam; satu pertanyaan, dua pilihan, satu tombol audio, satu tombol lanjut. Tidak ada musik autoplay, gerakan berulang, konfeti, countdown, atau hukuman jawaban salah. Status juga memakai teks/ikon, bukan warna saja. Animasi singkat CSS menghormati prefers-reduced-motion.

## Alur yang dapat dicoba

1. Beranda → pilih gambar apel → cocokkan bentuk a → susun BOLA/BALL → pertanyaan cerita Bipi → hasil.
2. Salah pilih: petunjuk lembut; tombol lanjut tetap belum aktif. Benar: pilihan ditandai dan tombol lanjut terbuka.
3. Susun huruf: tap token berurutan mengikuti bayangan; urutan keliru diberi petunjuk. Token L berulang pada BALL memiliki identitas berbeda. Ketuk slot terisi untuk membatalkan huruf terakhir sebelum kata selesai.
4. Koleksi: cerita mini dan kata yang dapat diketuk untuk suara pratinjau.
5. Area orang tua: tahan 3 detik (pointer atau spasi keyboard), lalu ubah bahasa materi. UI utama tetap Indonesia. Progres per aktivitas disimpan terpisah per kursus pada localStorage.

Menjalankan satu cerita tidak dianggap menyelesaikan semua aktivitas. Hasil menampilkan jumlah kegiatan yang diselesaikan pada sesi tersebut. Memuat ulang aplikasi kembali ke beranda; resume posisi pertanyaan belum dibuat.

## Pemeriksaan

Lulus pemeriksaan sintaks `node --check app.js`. Diuji melalui UI browser: jawaban salah dan benar, empat aktivitas Indonesia sampai hasil, area orang tua dengan tahan keyboard, ganti bahasa Inggris, token L berulang pada BALL. Tidak ada warning/error console pada pemeriksaan alur tersebut. Ditinjau secara visual pada desktop dan iframe viewport 390×844. Uji pada HP Android fisik, screen reader, offline menyeluruh, serta uji anak belum dilakukan.

## Aset dan batas

assets/woyo.png dan assets/bipi.png adalah aset transparan baru dari built-in image_gen berdasarkan character sheets yang disetujui. Prompt Woyo: pertahankan kepala oranye dua lobus, mata navy/krem, belly peach; satu pose menyapa, tubuh lengkap, transparent background, no text/props/shadows. Prompt Bipi: pertahankan kepala lilac bertetesan/tuft, mata navy/krem dan belly lavender; pose tenang tangan bersama; transparent background, no text/props/shadows. Hasil masih memiliki shading ringan, bukan master vektor/rig.

Ilustrasi sederhana apel/ikan/bola dibuat sebagai SVG di kode. Mimo dan Lumi belum dimasukkan ke layar latihan agar jumlah elemen terjaga; lembar karakternya tetap tersedia di design/characters.

Suara memakai speechSynthesis perangkat untuk pratinjau, bukan rekaman fonik final. Dukungan suara/offline tergantung browser dan voice yang terpasang. Materi campuran ini memperlihatkan UI, bukan kurikulum final usia 2–5. Belum ada tracing engine, pembelian, backend, unduhan paket, cerita penuh, atau Android packaging. Berkas styles-v1.css/styles.css dipertahankan sebagai eksplorasi lama; index.html memakai styles-v2.css.

## Referensi desain yang dibaca

- Google Building for Kids: https://developers.google.com/building-for-kids/designing-engaging-apps — kesesuaian usia, instruksi, gestur sederhana.
- Apple, Cultural Impact Winner Pok Pok: https://apps.apple.com/us/iphone/story/id1705093997 — referensi pengalaman bermain yang tidak bergantung kemampuan membaca; tidak menyalin identitas visual.
- Pengamatan lokal ABC Kids, Duolingo ABC, Giggle Academy di folder research.

Penghargaan aplikasi referensi bukan bukti UI WOPH sudah sesuai bagi semua anak. Keputusan akhir ditentukan uji tugas dan pengamatan penggunaan.
