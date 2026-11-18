# Duolingo ABC — pengamatan awal di Android

Tanggal: 18 Oktober 2026. Paket `com.duolingo.literacy`, versi 1.26.0 (96). Observasi melalui layar perangkat dan input ADB; bukan pemeriksaan source code.

## Alur yang terlihat

1. Ilustrasi pembuka dengan Duo, balon udara, buku, dan karakter kota: `01-current.png`.
2. Beranda berbentuk kota, balon udara Duo di atas bangunan, label LEVEL 4, serta ikon profil, pengaturan, wajah tertawa, dan buku. Fungsi dua ikon terakhir belum diuji: `02-current.png`.
3. Mengetuk bangunan membuka jalur pelajaran. Cuplikan `06-building-tap.png` menangkap transisi: tampilan kota dan jalur bertumpang tindih transparan. Ini bukti perubahan visual, bukan bukti engine animasi atau durasinya.
4. Jalur memiliki titik pelajaran, ikon buku, beberapa gembok, dan Duo pada titik biru yang tersedia: `07-lesson-map.png`. Aturan pembukaan tahap belum diuji.
5. Mengetuk titik Duo membuka latihan tracing kata Momo: `09-activity.png`. Sampel masuk dengan progress bar sudah terisi; tidak boleh dianggap sebagai posisi awal pelajaran secara umum.
6. Huruf aktif pada kata kecil disorot hijau. Huruf besar untuk digores berwarna abu-abu, dengan garis bantu, jalur putus-putus biru, dan penanda panah di awal goresan.
7. Swipe vertikal mengikuti panduan pertama M diterima: garis kiri berubah gelap dan panduan berpindah ke rangkaian diagonal berikutnya (`10-first-stroke.png`). Terlihat bahwa validasi/panduan berjalan per tahap goresan. Toleransi, salah arah, goresan terputus, dan penyelesaian satu kata belum diuji.

## Animasi: bukti dan batas

Cuplikan berurutan `03-idle.png` sampai `05-idle.png` memiliki tampilan sama; belum membuktikan adanya loop gerakan pada beranda. Transisi antarhalaman tertangkap pada `06-building-tap.png` dan `08-open-lesson.png`. Tidak ada rekaman video berkecepatan frame tetap atau audio yang dianalisis, sehingga timing, easing, sinkronisasi suara, dan teknik render belum diketahui.

## Implikasi untuk Zeka Word (usulan independen)

- Gunakan dunia/karakter untuk navigasi dan konteks, lalu sederhanakan layar ketika anak mengerjakan tugas.
- Hubungkan tracing dengan kata bermakna: sorot huruf yang sedang dilatih dalam kata, bukan hanya menampilkan alfabet terpisah.
- Modelkan latihan sebagai urutan tahap: tampilkan panduan, tunggu input, validasi tahap, pertahankan goresan yang berhasil, pindahkan panduan.
- Simpan definisi kata, huruf, jalur goresan, dan urutannya sebagai data. Ini usulan desain, bukan struktur internal Duolingo yang telah diverifikasi.
- Pisahkan animasi transisi navigasi, panduan gerakan, dan umpan balik hasil agar masing-masing punya tujuan yang jelas.

Pengamatan ini masih sampel awal; katalog kurikulum, cerita, audio, hadiah, penyimpanan progres, dan kemampuan offline belum dievaluasi.

Pemeriksaan paket berikutnya dan soal huruf berserakan dicatat dalam [internal-findings.md](internal-findings.md). Dokumen itu menambahkan bukti JSON materi, path tracing, identifier DEX, dan komposisi animasi Lottie; belum mencakup dekompilasi body metode.

Peta jalur, komponen Android yang teridentifikasi, dan hubungan level/unit/pelajaran dicatat dalam [level-path-notes.md](level-path-notes.md).

Tampilan koleksi My Library dicatat dalam [library-notes.md](library-notes.md).

Sampel reader, sorotan kata, pertanyaan di tengah cerita, dan struktur scene/segment dicatat dalam [story-reader-notes.md](story-reader-notes.md).
