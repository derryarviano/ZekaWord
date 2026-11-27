# Audit audio WOPH — 18 November 2026

## Kesimpulan

Kesiapan teknis audio: **6,5/10**. Berkas sehat dan pemutaran awal berjalan, tetapi cakupan rekaman, konsistensi narator, dan pembelajaran bunyi belum lengkap. Kualitas pelafalan belum diberi skor: audit ini tidak mencakup uji dengar manusia atau pengujian suara pada HP fisik.

## Bukti dan cakupan

- Seluruh 3.378 MP3 lokal berhasil didekode; tidak ditemukan berkas gagal atau sepenuhnya senyap.
- Seluruh 1.741 referensi berkas untuk staging rilis tersedia. Angka inventaris lokal lebih besar daripada berkas yang dipilih untuk rilis.
- Dari 2.187 kebutuhan naskah hasil pengumpulan materi saat ini, 1.695 (77,5%) memiliki padanan rekaman aktif. Inggris: 854/1.098; Indonesia: 841/1.089. Ada 492 kebutuhan tanpa rekaman. Pengumpul naskah dapat memasukkan variasi yang tidak benar-benar dibacakan; angka ini bukan jumlah kegagalan pemutaran.
- Browser menjalankan pembukaan dan pemutaran ulang petunjuk awal 22 engine × 2 bahasa: 44 kombinasi, tanpa error HTTP, JavaScript, atau kegagalan pengujian. Pemutaran dipercepat untuk memeriksa urutan, bukan menilai kualitas suara. Bridge TTS Android disimulasikan; suara TTS asli belum diuji.
- TTS perangkat diminta pada tujuh kombinasi: blending, my-book, read-picture (Inggris dan Indonesia), serta story-first (Inggris). Sampel ini hanya mencakup petunjuk awal, bukan seluruh soal.
- BGM berhenti pada seluruh latihan yang diuji, kembali di beranda, dan melewati batas loop. Durasi 60,014 detik; volume runtime 0,12. Berkas sama dengan BGM pengguna.

## Prioritas perbaikan

1. **Lengkapi Sound Slide dengan bunyi yang benar.** Implementasi `literacy-player.js` masih meminta orang dewasa mengucapkan bunyi; interaksi blend menyorot huruf tanpa memutar fonem. Rekaman kata utuh tidak menggantikan pengajaran fonem.
2. **Tinjau 31 klip suku kata di bawah 120 ms.** Terpendek sekitar 51 ms. Contoh kunci: `@puppy:1`, `@teddy:1`, `@puppy:0`, `@rabbit:1`, `@helmet:1`, dan `@zebra:0`. Durasi pendek merupakan tanda untuk uji dengar, bukan bukti otomatis bahwa semua klip salah. Periksa apakah bunyi lengkap, alami, dan mudah ditiru anak.
3. **Lengkapi rekaman untuk materi baru**, dimulai dari petunjuk yang terbukti memakai TTS perangkat. Pertahankan narator dan karakter suara konsisten pada tiap bahasa. Verifikasi kebutuhan naskah terhadap jalur runtime sebelum memproduksi seluruh 492 entri.
4. **Uji dengar terstruktur dalam dua bahasa:** nama huruf versus fonem, suku kata, kata utuh, kalimat, pelafalan, jeda, dan perbedaan kenyaringan. Libatkan pendidik/narator yang fasih. Uji juga HP tanpa voice pack dan mode offline.
5. **Periksa headroom dan sambungan BGM.** Hasil decode MP3 menunjukkan puncak +0,21 dBFS; ini bisa berupa overshoot rekonstruksi dan tidak membuktikan distorsi terdengar. Loop teknis berhasil; kehalusan musikal sambungan masih perlu didengar.
6. **Uji pemulihan gangguan:** file gagal dimuat, audio terinterupsi, tombol suara berulang, pindah layar, aplikasi masuk latar, dan audio fokus Android. Pemeriksaan ini belum dicakup oleh pengujian pembukaan engine.

## Artefak audit

`artifacts/audio-audit-20261118/`: `decode.csv`, `summary.json`, `requests.json`, `missing-recordings.json`, `measurement-review.json`, dan `runtime.json`.

Tidak ada audio atau perilaku aplikasi yang diubah dalam audit ini. Hasil ini berlaku untuk sumber dan preview lokal, bukan sertifikasi paket Android yang sudah berada di Play Console.
