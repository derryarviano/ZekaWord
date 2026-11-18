# Struktur internal dan pola interaksi

Pengamatan lokal 18 Oktober 2026, paket Android 1.26.0 (96). Sumber: isi ZIP APK terpasang, string identifier DEX, JSON bawaan, dan layar HP. Belum ada dekompilasi body metode. Nama kelas yang masih terbaca bukan source Kotlin/Java asli.

## Struktur yang benar-benar terbaca

- APK utama berisi tiga berkas DEX dan 7.954 entri assets. Tidak ditemukan pustaka `.so` dalam APK utama. DEX memuat kelas Android UI, binding layout, coroutine Kotlin, dan model pelajaran dalam namespace aplikasi. Ini mendukung adanya implementasi Android/Kotlin; tidak cukup untuk menyatakan seluruh arsitektur aplikasi.
- `assets/letters.json`: 47 entri, bukan berarti 47 huruf alfabet dasar. Field mencakup grapheme, capitalGrapheme, phonemes, strokes, capitalStrokes, serta ukuran koordinat.
- Goresan ditulis sebagai string path vektor dengan perintah move/line/curve. Definisi kapital M terdiri dari dua path: garis kiri turun, kemudian diagonal turun, diagonal naik, dan garis kanan turun. Ini cocok dengan perpindahan panduan setelah swipe pertama pada layar sebelumnya.
- `assets/lessons.json`: 563 definisi pelajaran; `units.json`: 71 unit; `words.json`: 1.766 entri. Angka ini adalah isi berkas paket, bukan jumlah yang dapat diakses pengguna atau jumlah seluruh konten layanan.
- Jenis pelajaran mencakup letter, tracing_intro, tracing_cumulative_review, capital_letter_intro, decoding_intro, sight_word_intro, words_practice, story_intro, review, serta latihan affix/pattern. Model menghubungkan level, unit, letterID, wordIDs, storyID, dan phoneme melalui ID.
- Contoh hubungan: unit bunyi m memiliki kata contoh dan storyID; pengenalan decoding lain menunjuk kata at dan mat. Ini menunjukkan materi disusun dengan hubungan bunyi–huruf–kata–cerita dalam data; urutan dan perilaku runtime belum seluruhnya diuji.
- `stories.json` berisi 62 entri dengan sentenceIDs dan comprehensionQuestions; `story_listings.json` memiliki 70 entri. Kedua katalog berbeda, jangan menjumlahkannya sebagai jumlah cerita unik.

## Animasi dan tracing

DEX menyebut `com.duolingo.shared.ui.animation.LottieAnimationView`, dan paket berisi JSON animasi dengan komposisi/layer/frame. Bukti ini mendukung penggunaan Lottie untuk sebagian animasi; belum menetapkan engine setiap animasi di layar.

- `res/raw/duo_walking.json`: frame rate komposisi 60, rentang frame 0–576, kanvas 194×224. Durasi komposisi nominal 9,6 detik; bukan pengukuran playback nyata atau frame rate perangkat.
- `res/raw/trace_sparkles.json`: 60 frame/detik, rentang 0–73, kanvas 218×218, 11 layer. Durasi nominal sekitar 1,22 detik.
- Identifier tracing yang terbaca mencakup StrokeDemoView, StrokeGridView, StrokePromptFlow, serta challenge tracing untuk huruf, nama, bentuk, dan kata, dengan varian intro/review.
- Berkas instruksi audio memiliki nama yang berkaitan dengan memulai dari titik awal dan mengikuti garis lebih dekat. Keberadaannya menunjukkan materi umpan balik tersedia; pemicu, toleransi, dan suara sebenarnya belum diuji/didengar.

Belum diketahui: algoritme jarak ke path, ambang keberhasilan, penanganan goresan terbalik, batas waktu bantuan, pembangkitan distraktor, dan aturan penempatan huruf.

## Soal huruf berserakan yang sedang dibuka

Bukti layar: `11-scattered-letters.png`.

- Gambar ratu menjadi konteks makna untuk kata queen.
- q sudah gelap/terisi; ueen masih samar sebagai petunjuk bentuk dan urutan.
- Empat huruf u/e/e/n tersebar, berwarna berbeda, dengan sedikit variasi orientasi. Dua e menunjukkan soal mempertahankan jumlah kemunculan huruf, bukan hanya kumpulan huruf unik.
- Progress bar terlihat hampir penuh. Belum diuji apakah input memakai tap, drag, urutan wajib, atau bagaimana aplikasi menangani kesalahan.

## Rancangan independen untuk Zeka Word

Pola yang layak diprototipekan: gambar + kata sasaran samar + sebagian huruf terisi + token huruf yang tersebar. Pisahkan identitas token dari karakter agar huruf berulang dapat diproses tepat. Gunakan area sebar dengan jarak minimum, target sentuh besar, dan rotasi kecil yang tetap menjaga keterbacaan. Parameter bantuan dapat mencakup huruf awal terisi, bayangan kata, dan penyorotan slot aktif. Ini usulan implementasi kita, bukan algoritme Duolingo yang berhasil dibaca.

Untuk tracing, pisahkan data path dari komponen rendering, validasi input, panduan gerakan, dan umpan balik. Struktur data APK sudah memberi bukti pemisahan materi dan tampilan, tetapi mekanisme validasi perlu pengamatan lebih lanjut.

APK dan aset adalah bahan inspeksi lokal; rancangan Zeka Word dibuat dengan kode, materi, ilustrasi, dan animasi sendiri.
