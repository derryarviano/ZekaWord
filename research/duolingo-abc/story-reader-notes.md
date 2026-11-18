# Reader cerita — sampel langsung dan data internal

18 Oktober 2026. Sampel layar: `17-story-open.png` sampai `25-story-step.png`.

## Observasi

Cuplikan awal menunjukkan judul The Snack Museum. Cuplikan berikutnya sudah menampilkan adegan kedai limun yang cocok dengan data Fresh Lemonade. Pengguna juga mengoperasikan HP; jangan menganggap seluruh perpindahan berasal dari ketukan ADB atau menggabungkan kedua judul sebagai satu cerita.

- Ilustrasi besar di atas, dialog singkat di bawah, avatar pembicara di samping dialog, progress bar di atas.
- Kata mendapat sorotan hijau selama tampilan berjalan. Mengetuk kata lemon kembali menghasilkan sorotan pada kata tersebut (`21-word-tap.png`). Belum ada audio yang didengarkan/diukur melalui sambungan ini.
- Tombol panah lanjut tidak terlihat pada cuplikan awal segmen dan terlihat setelah jeda. Belum dibuktikan apakah pemicunya selesai audio, timer, atau kondisi lain.
- Beberapa giliran dialog menggunakan ilustrasi adegan yang sama, sementara teks/avatar berubah.
- Pertanyaan pemahaman disisipkan di tengah cerita: pertanyaan tentang siapa yang mengaduk limun, dengan dua pilihan berupa wajah karakter (`24-story-step.png`). Cuplikan selanjutnya sudah kembali ke dialog; respons pengguna dan feedback jawaban tidak tertangkap, sehingga tidak diklaim telah diuji.
- Gerak animasi karakter secara kontinu belum direkam. Cuplikan statis tidak cukup untuk menyimpulkan animasi mulut atau sinkronisasi bibir.

## Struktur cerita yang terbaca langsung

`assets/story_editor_stories.json` berisi 70 entri dengan field type, id, scenes, title, version. Pada cerita Fresh Lemonade, type bernilai read-to-me.

Setiap scene memiliki imageId dan daftar segments. Segmen kalimat yang diperiksa memiliki:

- type dan sentenceType: jenis segmen/kalimat;
- text: teks tampilan;
- audioId: identitas audio kalimat;
- characterId: identitas pembicara pada dialog;
- syncPoints: pasangan startTime dan text untuk token kata;
- wordsWithIpa: entri kata yang pada sampel memiliki text dan wordTtsId.

Ini menjelaskan adanya data untuk mengoordinasikan teks, ilustrasi, pembicara, audio, dan waktu sorotan kata. Satuan waktu dan cara player mengeksekusi data belum diverifikasi dari body metode. Nama wordsWithIpa tidak berarti setiap entri sampel benar-benar menyimpan IPA.

## Implikasi implementasi Zeka Word

Buat reader berbasis urutan scene/segment. Renderer memilih ilustrasi dan avatar, menampilkan teks, lalu menggunakan penanda waktu audio untuk sorotan kata. Pisahkan audio per kalimat dari audio kata yang dapat diketuk. Sisipkan segmen pertanyaan pemahaman di antara dialog, dengan pilihan gambar yang mudah disentuh.

Ini rancangan independen berdasarkan struktur yang teramati, bukan salinan source Duolingo. Observasi sampel sudah menjelaskan alur utama; seluruh halaman dan akhir cerita belum ditelusuri.
