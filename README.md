# WOPH — by zeka

Aplikasi edukasi bunyi, huruf, kata, dan cerita untuk anak usia 2–5 tahun, dengan materi Bahasa Indonesia dan Inggris. Maskot utama **Wopi** (oranye), ditemani Bipi, Mimo, dan Lumi.

Status: riset produk dan prototipe antarmuka lokal. Belum aplikasi Android siap publikasi. Materi dasar direncanakan gratis, paket lanjutan berbayar.

## Isi proyek

- [Kebutuhan produk](PRODUCT-REQUIREMENTS.md)
- [Prototipe UI](prototype/README.md)
- [Logo WOPH](design/woph-logo/README.md)
- [Karakter](design/characters/README.md)
- Riset referensi di research/.

## Menjalankan prototipe

Jalankan `python -m http.server 4173 --bind 127.0.0.1 --directory prototype` dari folder ini, kemudian buka http://127.0.0.1:4173/. Papan perbandingan layar berada di /review.html.

## GitHub

Remote proyek: https://github.com/derryarviano/ZekaWord.git. Folder lokal diinisialisasi sebagai Git dan origin dihubungkan pada 18 Oktober 2026. Pemeriksaan remote saat itu belum menampilkan refs. Menghubungkan remote tidak berarti berkas sudah di-commit atau di-push.

APK dan hasil inspeksi paket pihak ketiga disimpan lokal dan dikecualikan melalui .gitignore. Aset produk pada design/ dan prototype/ dibuat sendiri melalui alat desain/kode atau disertai lisensi font yang relevan.
