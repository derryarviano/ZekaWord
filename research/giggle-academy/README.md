# Giggle Academy — paket referensi Zeka Word

Audit: 18 Oktober 2026, Android versi 1.40.0. Pemetaan struktur produk dan sampel interaksi selesai untuk tujuan perbandingan; bukan audit lengkap seluruh materi atau kode internal.

## Mulai dari sini

- [Peta fitur dan bukti layar](feature-map.md#8-hasil-audit-langsung-setelah-izin-usb-aktif): inventaris lintas modul dan batas verifikasi. Bagian 1–7 menyimpan catatan awal/proposal sebelum penelusuran; bagian 8–9 adalah hasil terbaru.
- [Rancangan alur kode](implementation-blueprint.md): pembagian modul, data, state aktivitas, progres, audio, cerita dan pilihan tahapan implementasi.

## Temuan utama

Giggle Academy mempunyai tiga lapisan yang bisa diputuskan secara terpisah untuk Zeka Word:

| Lapisan | Isi | Implikasi |
|---|---|---|
| Belajar terarah | Level, unit tematik, target kata, pengenalan, memori, pelajaran adegan dan ulasan | Fondasi yang paling relevan untuk prototipe belajar |
| Pengayaan/penerapan | Cerita, fonik, flashcard, podcast, video, seni, worksheet dan skenario percakapan | Menambah variasi sambil memakai materi yang berhubungan |
| Motivasi/sosial | Giggles, bintang, streak, peringkat, avatar/barang, dunia, Arena dan StudyBuddy | Memerlukan pekerjaan produk dan infrastruktur tambahan; manfaatnya dinilai tersendiri |

Prinsip kode yang layak dibawa: satu definisi kata dipakai banyak mesin aktivitas; satu kontrak hasil dipakai banyak permainan; progres belajar dipisahkan dari saldo/hadiah.

Contoh yang dicoba sampai selesai: pengenalan empat warna dan memori empat pasangan. Keduanya kemudian menampilkan tiga bintang; saldo berubah dari 40 menjadi 100 sepanjang percobaan. Satu alur kata di flashcard juga menambah penghitung kata dipelajari menjadi 1. Ini mencatat perilaku aplikasi, bukan hasil belajar anak.

## Tingkat cakupan

| Area | Cakupan audit |
|---|---|
| Menu eksplorasi | Seluruh 12 entri utama dibuka atau diidentifikasi; sampel konten ditinjau sesuai kebutuhan modul |
| Kurikulum | Daftar Lv 1–8, contoh uraian Lv 1 dan Lv 8, ringkasan unit dan status terkunci |
| Aktivitas | Pengenalan dan memori selesai; flashcard satu kata; tracing, mewarnai, runner dan percakapan disampel |
| Cerita | Katalog, pemilihan buku dan kontrol reader; tidak membaca seluruh koleksi |
| Hadiah | Bintang, saldo, katalog barang, aturan peringkat dan streak terlihat |
| Sosial | Pilihan StudyBuddy, daftar multiplayer lokal dan area Square terlihat; sesi bersama tidak diuji |
| Pendamping | Layar suara, katalog stiker, ABC Story Island dan satu skenario M Town Talk |
| Akun | Menu tamu terlihat; tidak membuat akun atau melakukan login |
| Offline | Tombol/pilihan unduh terlihat; operasi tanpa jaringan belum diuji |
| Audio/AI | Kontrol dan perubahan UI diperiksa; audio tidak direkam/didengar melalui ADB dalam audit ini dan akurasi/model tidak diuji |

## Keputusan sesudah referensi kedua

1. Sasaran utama: kosakata, membaca atau berbicara?
2. Usia, kemampuan awal, bahasa sasaran dan bahasa instruksi?
3. Jalur terarah versus eksplorasi bebas: mana yang menjadi pintu utama?
4. Jenis permainan minimum yang benar-benar melatih sasaran itu?
5. Materi pengayaan mana yang sanggup diproduksi secara konsisten?
6. Kebutuhan offline, akun, AI dan sosial yang memiliki alasan penggunaan jelas?

Belum dipilih stack baru, belum diubah kode aplikasi, dan belum ditetapkan daftar fitur final. Repository acuan yang diberikan pengguna adalah [derryarviano/ZekaWord](https://github.com/derryarviano/ZekaWord); kode repo belum ditinjau pada tahap riset ini.

## Sumber

Bukti utama adalah screenshot lokal yang diindeks pada peta fitur. Informasi resmi tambahan: [produk](https://giggleacademy.com/id/about-us), [struktur unit](https://www.giggleacademy.com/blog/what-a-ten-minute-giggle-academy-lesson-actually-looks-like), [kurikulum](https://giggleacademy.com/learning-course), [beranda Indonesia](https://giggleacademy.com/id). Klaim resmi yang belum terlihat langsung diberi batas verifikasi pada peta fitur.
