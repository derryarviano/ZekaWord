# Perbaikan audio WOPH — 18 November 2026

## Status

Perbaikan sumber, produksi rekaman, pemeriksaan berkas, dan pengujian browser selesai. APK preview final berhasil dibangun dan dipasang pada package terpisah `com.zeka.woph.dev`.

**Uji sampel di HP selesai:** lima latihan suku kata dan dua Sound Slide berjalan pada Android dengan kecepatan normal, tanpa error atau fallback TTS perangkat; tidak ada suara latihan yang tertinggal setelah ditutup. Pengguna mendengarkan dan mengonfirmasi “Terdengar jelas dan nyaman”. Ini penilaian kenyamanan atas sampel, bukan validasi pendidik atas seluruh fonem dan katalog. Tidak ada rekaman mikrofon yang diambil.

## Hasil per temuan audit

1. **Sound Slide:** 26 kata, 91 langkah bunyi dengan IPA yang ditulis per kata. Huruf tidak dibacakan sebagai nama alfabet. Setiap bunyi selesai sebelum langkah berikutnya disahkan, lalu kata utuh diputar. Geseran cepat mengantrekan tetangga yang dilewati; lompatan langsung ke akhir ditolak. Kegagalan audio tidak mengesahkan langkah dan dapat dicoba ulang. Keluar layar atau jeda membatalkan pemutaran dan callback.
2. **Klip suku kata:** seluruh 138 kunci bagian diperbarui. Pemeriksaan tambahan membedakan panjang berkas dari rentang bunyi aktif. Durasi terpendek kini 0,2088 detik; estimasi rentang bunyi aktif terpendek 0,13 detik. Sembilan bagian Indonesia dengan ejaan terkontrol menggunakan Gadis karena sintesis model berita pada bagian tersebut terlalu singkat/click-like. Ukuran ini membantu menyaring masalah, tetapi bukan validasi pelafalan oleh pendidik.
3. **Rekaman hilang:** 491 entri yang benar-benar diucapkan dari 492 temuan lama sekarang tersedia; satu entri adalah simbol elipsis `…`, yang dikeluarkan dari inventaris ucapan. Inventaris diperluas menjadi **3.186 entri**: Inggris 1.586, Indonesia 1.600; tidak ada entri inventaris yang kehilangan berkas. Diproduksi 1.400 rekaman narasi tambahan, termasuk 301 kalimat buku pilihan anak. Buku dibacakan per kalimat menggunakan rekaman lokal, sehingga tidak membutuhkan rekaman khusus untuk setiap kombinasi tiga kalimat.
4. **Konsistensi:** narasi memakai Ana untuk Inggris dan Gadis untuk Indonesia. Fonem/bagian yang memerlukan IPA memakai model Piper yang disebutkan dalam laporan produksi; suara fonem dapat berbeda dari narator kalimat. Sebanyak 1.632 rekaman lama diseragamkan dengan target -19 LUFS/true peak -2 dB; rekaman baru memakai target yang sama. Pemeriksaan decode tidak menemukan puncak narasi di atas 0 dBFS. Sambungan musikal BGM dan kualitas karakter suara tetap perlu uji dengar.

## Pengujian

- 170 pengujian frontend lulus pada sumber final, termasuk cakupan materi/audio dan komposisi buku.
- 26 kata/91 langkah Sound Slide lulus pemutaran MP3 di browser, termasuk geseran cepat, pemulihan setelah kegagalan, jeda, dan keluar layar.
- 44 kombinasi pembukaan/pemutaran ulang engine-bahasa lulus tanpa fallback TTS perangkat, error HTTP, atau error JavaScript. Ini sampel jalur awal, bukan bukti setiap kemungkinan interaksi telah diuji.
- Buku buatan anak dalam kedua bahasa memutar tiga kalimat lokal berurutan; menutup buku membatalkan sisa urutan. Hasil ini lulus di browser dan HP Android fisik.
- Seluruh **3.170 referensi audio paket rilis berhasil didekode**, tanpa berkas gagal atau sepenuhnya senyap.
- BGM berhenti dalam latihan, kembali di beranda, dan melewati batas loop pada pengujian browser.
- APK final mengandung manifest dan skrip audio yang sesuai dengan sumber final; seluruh 3.168 berkas narator yang dirujuk tersedia. Tidak ditemukan berkas `.env` di APK. Rekaman yang telah digantikan tidak dibawa ke preview.

## Paket dan bukti

- APK: `output/WOPH-Audio-Preview-20261118.apk` — 137.311.744 byte.
- SHA-256: `8468c8b273a796e236d69fd1656ba895c5bb41e864b68bbf7a7899efa5d0ec61`.
- Sampel dengar: `artifacts/audio-repair-20261118/WOPH-audio-English.mp3` (22,4 detik) dan `WOPH-audio-Indonesia.mp3` (45,3 detik).
- Bukti di `artifacts/audio-repair-20261118/`: `audio-health.json`, `release-decode.csv`, `phonemes-report.json`, `narration-initial-report.json`, `narration-report.json`, `levels/report.json`, `phonics-runtime.json`, `engine-runtime.json`, `book-runtime.json`, `apk-verification.json`, `android-runtime.json`, `android-book-runtime.json`, `human-sample-review.json`, serta tangkapan preview.

Belum ada unggahan Play Console atau deployment produksi pada pekerjaan ini. Pengujian Android dilakukan melalui `scripts/android-phonics-playback-review.cjs` dengan forward DevTools ke PID preview aktif. Penilaian sampel oleh pengguna tidak menggantikan tinjauan pelafalan seluruh katalog oleh pendidik yang fasih dalam kedua bahasa.
