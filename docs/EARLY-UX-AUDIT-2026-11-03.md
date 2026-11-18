# WOPH: audit pengalaman anak sebelum bisa membaca

Tanggal: 3 November 2026. Revisi web setelah APK My Pet tanggal yang sama; APK lama belum memuat revisi ini.

## Yang sudah diubah

- Empat ilustrasi kontrol My Pet: sayuran, wortel, tidur, bangun. Label pendek tetap disediakan untuk pendamping dan aksesibilitas. Tombol suara menjelaskan cara bermain. Saat kenyang atau koin belum cukup, aplikasi memberi penjelasan suara, bukan tombol yang tampak tidak merespons. Sayuran gratis tetap tersedia.
- Tiga lingkungan: ruang bermain hangat, kebun cerah, dan piknik di taman. Pemilihan acak terjadi sekali ketika wardrobe/pet dibuka. Makan, tidur, bangun, mencoba pakaian, dan berpindah Store/My Pet mempertahankan lingkungan. Masuk ulang menghindari lingkungan sebelumnya dalam sesi aplikasi. Tidak ada penyimpanan data baru.
- Header beranda mendapat ruang atas, tombol musik dan orang tua 56 px, ilustrasi di dalam tombol 40 px, serta gutter konsisten. Ilustrasi kegiatan memakai contain dan ruang aman di dalam kartu. Jarak kartu 12 px. Pilihan kesiapan belajar dipindahkan ke bawah agar pilihan bermain lebih cepat ditemukan.
- Android WebView dibungkus area yang mengikuti system bars dan display cutout. Kompilasi Java berhasil; belum divalidasi pada HP fisik dalam revisi ini.
- Tiga alternatif nyata yang menjalankan beranda yang sama: A dua kolom (default sementara), B tiga kolom, C satu kartu lebar per baris. Halaman pembanding sengaja hanya memperlihatkan bagian kegiatan untuk perbandingan yang adil. Beranda lengkap tetap memiliki profil, rekomendasi, My Pet, dan dunia tematik.

## Audit arahan soal

| Interaksi | Perbaikan untuk anak yang belum membaca |
| --- | --- |
| Tracing, termasuk jalur uppercase/lowercase | Instruksi awal titik kuning dan panah dibacakan. |
| Uppercase/lowercase: kuis | Target dibacakan secara eksplisit: Find the big/little letter X. Tombol suara mengulang target, bukan kata dari tahap sebelumnya. |
| Twin Connect | Instruksi jalur menuju pasangan huruf dibacakan dan dapat diulang lewat tombol speaker. Demonstrasi visual tetap ada. |
| Number Hop | Instruksi mengurutkan angka dibacakan. Tombol suara angka berikutnya tetap tersedia. |
| Spelling | Instruksi menyusun huruf dibacakan sebelum kata target. Ilustrasi kata tetap tampil. |
| Shapes dan speaking | Arahan pertama dibacakan sebelum target. |
| Syllable Beats | Arahan ketukan suku kata dibacakan sebelum kata. |
| Sentence Studio | Kalimat dibacakan; setiap potongan kata memiliki tombol speaker terpisah sebelum dipilih. Kata yang berhasil diletakkan juga dibacakan. |
| Word Transformer | Instruksi pergantian huruf dibacakan. Pilihan satu huruf diucapkan dengan awalan Letter/Huruf agar a tidak dibaca sebagai artikel. |
| Little Reader, Story Detective | Pembacaan otomatis dipertahankan. Pilihan berbasis teks memiliki speaker masing-masing. |
| My Little Book | Arahan memilih tempat, karakter, dan benda dibacakan; pilihan tetap bergambar. |

Ada 71 klip petunjuk bahasa Inggris lokal melalui Piper, termasuk 52 target kuis huruf. Manifest terpisah menghindari perlombaan pemuatan dengan bank audio sebelumnya. Instruksi umum tidak menyimpulkan jawaban dari DOM. Petunjuk yang terinterupsi tidak boleh memulai callback soal lama.

## Pemeriksaan yang dilakukan

- Seluruh 29 berkas tes JavaScript lulus. Tes tambahan memeriksa pemilihan latar, ketersediaan gambar, petunjuk satu kali per sesi, rekaman lokal, dan penghentian callback audio terinterupsi.
- Delapan engine literasi diperiksa pada EN/ID dan konfigurasi starter + 12 dunia: 208 konfigurasi, bukan 208 bank unik. Tidak ada referensi gambar soal/pilihan yang hilang. Laporan mentah: `artifacts/early-ux/content-audit.json`. Sejumlah materi memang berbasis teks; laporan tidak menyatakan semuanya dapat digunakan mandiri oleh anak usia 2 tahun.
- Browser: beranda 390 px tidak mengalami overflow horizontal; tombol header berada 16 px dari atas. Twin Connect 320 px tidak overflow dan tiga tombol header berada di dalam layar. Sel permainan Twin Connect lebih kecil dari 72 px karena bentuk papan; ini masih perlu uji motorik dengan anak dan pendamping.
- Browser: My Pet diuji kenyang, tidur, bangun, buka Store, kembali ke My Pet, keluar dan masuk lagi. Latar teramati tetap sunny-garden selama tindakan dan berubah ke picnic-park saat masuk ulang. Hasil: `artifacts/early-ux/scene-check.json`.
- Dua putaran tinjauan visual: putaran pertama memeriksa beranda dan kontrol pet; perbaikan lanjutan merapikan bubble pet, menambah speaker tiap token kalimat, serta memeriksa ulang pada layar 320/390 px. Screenshot hasil di `artifacts/early-ux/`.
- Kompilasi Android `compileDebugJavaWithJavac` berhasil. Tidak membuat APK baru pada revisi ini.

## Batas dan tindak lanjut yang tetap diperlukan

1. Bahasa Indonesia masih memakai rekaman lama/fallback perangkat untuk petunjuk yang belum direkam lokal. Jangan menjanjikan semua audio Indonesia offline.
2. Klip Piper adalah suara sementara yang lebih dapat diandalkan secara lokal; belum merupakan penilaian akhir kualitas narator karakter. Pemutaran nyata, pelafalan, volume, dan jeda perlu didengar pada beberapa HP.
3. Bunyi fonem terisolasi memerlukan rekaman yang ditinjau pendidik. Sound Slide tetap meminta pendamping mencontohkan bunyi; nama huruf TTS tidak boleh diperlakukan sebagai bunyi fonem.
4. Perubahan inset Android perlu uji pada HP dengan notch, navigasi gesture/tiga tombol, dan tablet landscape. Kompilasi bukan bukti visual pada perangkat.
5. Browser sampling dan audit bank bukan uji bermain setiap soal atau uji pengguna anak. Kalimat, transformasi kata, dan pemahaman cerita perlu pengarahan menurut kesiapan anak, terutama usia 2–3 tahun.

## Dasar keputusan

Pilihan visual, audio yang dapat diulang, dan ruang sentuh dibuat lebih konsisten. Ukuran 72 px adalah keputusan desain WOPH untuk aksi utama anak, bukan klaim bahwa WCAG mewajibkan 72 px. Rujukan primer:

- [W3C: target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum)
- [Khan Academy Kids: pendekatan literasi dan read-to-me](https://www.khanacademy.org/kids/ela)
- [Lingokids: Playlearning](https://lingokids.com/playlearning)

Tidak menyalin aset atau tampilan merek rujukan. Tidak menambahkan cloud sync, unggahan rekaman suara, atau data pribadi anak.
