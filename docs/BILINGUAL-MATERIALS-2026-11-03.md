# WOPH: bank materi dan membaca suku kata

Tanggal: 3 November 2026. Implementasi di sumber dan preview web; belum membuat APK baru.

## Beranda

Susunan beranda awal dikembalikan: profil, sambutan, Wopi, dan kartu rekomendasi besar. Perubahan header dibatasi pada jarak atas agar logo, musik, dan akses orang tua tidak terlalu dekat tepi HP. Ukuran logo/tombol kembali mengikuti versi awal. Susunan B tiga kolom yang dipilih sebelumnya tetap dipakai untuk kegiatan. Tidak menambah navigasi bawah.

## Bank yang diperluas

Angka di bawah adalah ukuran bank, bukan jumlah soal yang harus diselesaikan dalam satu sesi. Setiap bahasa memiliki **425 butir** pada delapan kegiatan ini.

| Kegiatan | Sebelumnya EN / ID | Sekarang EN / ID |
| --- | --- | --- |
| Syllable Steps / Langkah Suku Kata | Belum ada | 32 / 32 |
| Syllable Beats / Irama Suku Kata | 19 / 20 | 52 / 52 |
| Sound Detective / Detektif Bunyi | 14 / 14 | 35 / 35 |
| Word Transformer / Ubah Kata | 12 / 12 | 36 / 36 |
| Sentence Studio / Studio Kalimat | 36 / 36 | 144 / 144 |
| Little Reader / Pembaca Kecil | 10 / 10 | 30 / 30 |
| Story Detective / Detektif Cerita | 3 / 3 | 56 / 56 |
| Word Workshop / Bengkel Kata | 28 / 24 | 40 / 40 |

Blending, alfabet, tracing, Twin Connect, angka, dan bentuk tetap tersedia dari bank yang sudah ada; jumlahnya tidak dimasukkan ke total 425. Bahasa Inggris dan Indonesia mempunyai variasi asli yang disesuaikan bahasa, bukan terjemahan potongan ejaan.

## Alur membaca suku kata

1. Anak melihat ilustrasi dan mendengar instruksi.
2. Anak mengetuk potongan kata berurutan. Potongan berikutnya terbuka setelah audio selesai; ketukan lompat tidak dihitung.
3. Setelah semua potongan, kata utuh diputar. Anak diajak mencoba mengucapkan, tanpa klaim penilaian pelafalan dari mikrofon.
4. Anak memilih gambar untuk kata yang didengar. Pilihan diacak dan tidak memakai gambar yang sama untuk dua opsi.
5. Satu sesi berisi tiga kata. Riwayat lokal membantu mendahulukan kata yang belum dicoba. Penyelesaian mendapat hadiah 5 koin melalui sistem yang sama dengan engine lain, satu kali per sesi.

Contoh Inggris: he–llo, mor–ning, rab–bit, ba–na–na. Contoh Indonesia: bu–ku, pi–sang, an–jing, ke–lin–ci. Masing-masing bank berisi 27 kata dua suku kata dan 5 kata tiga suku kata. Bentuk jamak Inggris ditampilkan dengan dua ilustrasi agar gambar mendukung makna jamak.

Ini latihan suku kata dan pengenalan kata dengan bantuan audio; bukan bukti bahwa anak sudah bisa membaca mandiri. Bunyi berbahasa Inggris tidak disamakan dengan cara melafalkan ejaan Indonesia. Pendidik tetap perlu meninjau pemenggalan, bunyi, tekanan kata, dan urutan pengenalan sebelum kurikulum produksi dikunci.

## Sesi pendek dan riwayat

Bank cerita global yang besar tetap dipilih menjadi tiga latihan per sesi. Setiap pertanyaan yang diambil membawa halaman ceritanya sendiri. Pertanyaan dalam satu cerita dunia tetap dipertahankan berurutan, sehingga tidak muncul pertanyaan tanpa konteks. ID materi lama yang tidak berubah dipertahankan untuk menghormati riwayat latihan sebelumnya.

## Audio dan drum

Ada 1.689 kunci ucapan lokal di dua bahasa, tersimpan sebagai 1.658 MP3 unik (sekitar 15,71 MiB). Termasuk kata utuh, 69 potongan kata per bahasa, instruksi, cerita, kalimat, pilihan jawaban, target huruf, dan angka. Berkas diperiksa keberadaan, header, dan ukurannya; ini bukan pengganti pemeriksaan pendengaran seluruh rekaman.

Drum memakai sampel lokal original sekitar 0,41 detik, dengan suara membran rendah dan transien lembut. Pool empat pemutar mendukung ketukan berulang. Sampel tetap berbunyi ketika batas penghitung sudah tercapai. Fallback Web Audio menunggu context aktif dan memakai volume yang lebih jelas daripada versi sebelumnya. Pengukuran sampel: rata-rata sekitar -16,3 dB, puncak -2,1 dB.

BGM tetap terpisah dan berhenti pada layar soal. Audio membaca dibatalkan saat keluar, halaman tersembunyi, atau gerbang istirahat orang tua aktif, agar callback lama tidak membuka langkah baru di balik layar.

## Pemeriksaan

- 30 berkas tes JavaScript lulus, termasuk validasi bank bilingual, transformasi tepat satu huruf, jawaban/gambar yang tersedia, audio lokal, urutan langkah, rotasi materi, dan hadiah koin.
- Browser: sesi Inggris diselesaikan dari potongan hingga kuis, termasuk satu jawaban salah. Sesi Indonesia diselesaikan dan menampilkan +5 koin belajar.
- Browser: pemutar MP3 drum bergerak setelah ketukan, tanpa error media. Ketukan berulang tetap memutar sampel, sementara hitungan dibatasi delapan.
- Browser: layout dua dan tiga suku kata diperiksa pada ponsel 320/390 px. Potongan panjang tidak dipecah menjadi baris baru; tiga suku kata tetap tiga tombol. Tablet landscape 1024 × 768 juga diperiksa tanpa overflow horizontal.
- Belum menjalankan APK baru di HP fisik atau uji penggunaan dengan anak. Belum menilai semua rekaman secara perceptual.

Artefak pemeriksaan: `artifacts/materials-v2/`. Halaman peninjauan seluruh 64 kata: `prototype/materials-review.html`. Halaman ini tidak menyimpan progres anak.

## Batas rilis yang nyata

Kandidat Piper Indonesia memiliki sumber yang mencantumkan batas nonkomersial. Jangan menerbitkannya sebagai audio produksi berbayar/komersial tanpa menyelesaikan hak penggunaan atau mengganti sumber suara. Detail sumber dan prompt gambar berada di `design/materials-v2/README.md`. Tidak ada perubahan privasi, cloud sync, atau unggahan suara anak.

## Rujukan pendekatan

- [Reading Rockets: latihan kesadaran fonologis, termasuk suku kata](https://www.readingrockets.org/reading-101/reading-and-writing-basics/phonological-and-phonemic-awareness)
- [Cambridge: pronunciation of hello](https://dictionary.cambridge.org/us/pronunciation/english/hello)
- [Cambridge: pronunciation of morning](https://dictionary.cambridge.org/us/pronunciation/english/morning)

Cerita dan soal baru ditulis untuk WOPH; tidak menyalin soal dari buku atau aplikasi lain.
