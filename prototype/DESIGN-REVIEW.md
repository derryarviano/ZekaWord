# WOPH — lima layar, dua putaran evaluasi

18 Oktober 2026. Brief: anak 2–5 tahun yang belum membaca, didampingi orang tua. Batas layar: Home, pilih huruf, phonics, cocokkan kata–gambar, reward bintang. Area orang tua berupa modal terkunci, bukan katalog atau layar fitur tambahan.

## Kaitan dengan riset perangkat

| Referensi | Bukti yang sudah diamati | Penerapan independen WOPH |
| --- | --- | --- |
| Giggle Academy | Kurikulum bertahap, aktivitas menggunakan materi yang berkaitan, hasil/hadiah terpisah | Satu sesi linear: pilih huruf → contoh kata → cocokkan → bintang. Materi tersimpan sekali di DATA dan dipakai layar phonics/game. |
| Duolingo ABC | Satu tugas sederhana; sorotan huruf dalam kata; panduan bertahap; feedback tanpa layar penuh | Huruf awal kata diberi penekanan, dua pilihan gambar, bantuan setelah salah, tombol lanjut setelah berhasil. |
| ABC Kids | Huruf besar, panduan visual, pilihan alfabet, interaksi sederhana | Andika 96 px untuk pilihan dan 132 px untuk huruf utama; tombol besar. Tracing tidak ditambahkan karena di luar lima layar yang diminta. |

Ini pemilihan pola interaksi dari catatan research/, bukan penyalinan UI atau source aplikasi referensi. Tidak membawa leaderboard, toko, library, cerita lengkap, streak, atau modul tambahan ke prototipe ini.

## Sistem desain

tokens.css dibuat terlebih dahulu, lalu diimpor ui.css. Warna utama ungu #7653C7; aksen peach/mint/sky; latar krem. Fredoka untuk judul/UI, Andika untuk huruf dan kata. Default glyph Andika dipakai, fitur ss01 yang mengganti bentuk tidak diaktifkan. a single-story diperiksa pada screenshot; g mengikuti bentuk default font, tidak masuk dua huruf contoh sesi ini.

Ikon berasal dari paket resmi @phosphor-icons/core, weight duotone. SVG asli dan lisensinya ada di assets/phosphor/; icons.js memuat path yang sama untuk penggunaan offline. Tidak memakai emoji, ikon library lain, atau ikon generatif. Ilustrasi materi/Wopi digambar sebagai SVG flat dengan outline 3 px dan warna token. Ikon Phosphor mempertahankan proporsi resmi; pada ukuran 48 px ketebalan nominalnya sekitar 3 px, ikon reward membesar secara proporsional.

Logotype assets/woph-logotype.svg dibuat ulang secara manual sebagai path W/O/P/H dan path atribusi, dengan ampersand kecil di ruang O–P. Tidak ada bitmap, crop, image element, atau live text di dalam SVG tersebut. Ini gambar ulang yang dapat diedit, bukan klaim tracing otomatis pixel-identik dengan raster lama.

## Putaran 1 — screenshot, kritik, perbaikan

Screenshot semua layar: screenshots/round-1/.

Temuan: terlalu banyak ruang kosong sebelum karakter Home; kontrol audio kurang menonjol dibanding huruf; dekorasi reward terbaca sebagai medali, bukan bintang; CTA Dengarkan masih berikon panah generik.

Perbaikan: memperpendek area taman dan memperbesar Wopi; memperbesar simbol Phosphor menjadi 48 px pada kontrol utama; mengganti dekorasi medali menjadi satu bintang pada bidang peach; mengganti simbol CTA sesuai tugas (speaker/hand tap). Tidak menambah animasi berulang.

## Putaran 2 — screenshot, kritik, perbaikan

Screenshot semua layar: screenshots/round-2/. measurements.json berisi pengukuran versi putaran itu.

Temuan: animasi translate pada seluruh screen memunculkan scrollbar sementara; tombol utama menjadi 80 px setelah simbol diperbesar sehingga ritme tinggi kurang konsisten; bagian P dan H logotype terlalu rapat; pemeriksaan font memberi false negative pada halaman yang tidak memakai Andika.

Perbaikan: menghapus animasi masuk keseluruhan screen; menyamakan padding tombol utama menjadi tinggi 72 px; merapikan bentuk P agar tidak menyatu dengan H; memperbaiki pemeriksaan font agar memeriksa Andika saat dipakai; merapikan sudut ilustrasi Home. Animasi scale singkat tetap ada pada penekanan tombol dan keberhasilan, serta menghormati prefers-reduced-motion.

## Verifikasi setelah dua perbaikan

Screenshot kelima layar dan hasil pengukuran: screenshots/final/.

- Kelima viewport: 390×844 CSS px. Lebar konten 390, tinggi 844; tidak ada overflow horizontal/vertikal pada ukuran itu.
- Seluruh kontrol aplikasi yang terukur minimal 72×72 CSS px; CTA 342×72, opsi huruf/gambar 163×188, tombol suara utama 88×88.
- Huruf pilihan 96 px, huruf phonics 132 px, font Andika terkonfirmasi termuat pada layar yang memakainya. Fredoka termuat di semua layar.
- Kontras hasil perhitungan: teks utama/krem 12,57:1; teks sekunder/krem 5,07:1; putih/tombol ungu 5,48:1; huruf pada pastel lebih dari 10:1. Rincian di contrast.json. Bukan audit aksesibilitas menyeluruh.
- Uji browser: pilih huruf wajib sebelum lanjut, jalur a/apel hingga reward, jawaban keliru tetap belum membuka lanjut, jawaban benar membuka lanjut, kembali ke Home, gate orang tua tahan 3 detik, ubah English, jalur m/moon dan jawaban benar. Console tidak menunjukkan error/warning pada alur yang diperiksa.
- Syntax JavaScript diperiksa dengan node --check.

Screenshot adalah tangkapan browser dari iframe 390×844; tampilannya diperkecil agar seluruh layar tertangkap pada viewport browser desktop. Ukuran sentuh dilaporkan dalam CSS px sebelum skala preview, bukan ukuran piksel gambar screenshot atau dp native.

## Batas yang belum selesai

Ini prototipe visual dan interaksi, belum APK produksi atau hasil uji anak. Tidak mengklaim sempurna untuk semua kebutuhan sensorik. Audio saat ini memakai suara perangkat untuk KATA, bukan rekaman fonem terisolasi. Karena itu label audio menyebut kata; belum dijadikan materi fonik final. Rekaman suara pendidik dan peninjauan pelafalan adalah gerbang produksi. Tidak ada media pihak ketiga hasil inspeksi APK yang dipakai pada UI ini.

## Sumber resmi aset

- Andika dan lisensi SIL OFL: https://software.sil.org/andika/ ; font lokal/lisensi ada di assets/fonts/.
- Phosphor core, MIT: https://github.com/phosphor-icons/core ; versi paket tercatat di assets/phosphor/source.json.
- Fredoka, SIL OFL: berkas font/lisensi lokal di assets/fonts/.
