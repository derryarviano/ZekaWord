# WOPH — by zeka

Aplikasi edukasi bunyi, huruf, kata, dan cerita untuk anak usia 2–5 tahun, dengan materi Bahasa Indonesia dan Inggris. Maskot utama **Wopi**, landak profesor kecil, ditemani Bipi, Mimo, dan Lumi.

Status: Closed Testing Android dengan materi dasar gratis. Integrasi pembayaran sedang diuji; pembelian pada build Closed Testing masih dinonaktifkan.

UI dan engine memakai HTML/CSS/JavaScript di Android WebView. Integrasi Android memakai Java/Gradle, dan layanan akun memakai Python/SQLite.

## Isi proyek

- [Kebutuhan produk](PRODUCT-REQUIREMENTS.md)
- [Prototipe UI](prototype/README.md)
- [Logo WOPH](design/woph-logo/README.md)
- [Karakter](design/characters/README.md)
- Riset referensi di research/.

## Menjalankan prototipe

Untuk aplikasi akun lokal, jalankan `python backend/server.py --port 4180` dari folder ini, lalu buka http://127.0.0.1:4180/. Dependensi Python berada di backend/requirements.txt.

Untuk pratinjau engine mandiri, jalankan `python -m http.server 4173 --bind 127.0.0.1 --directory prototype` lalu buka http://127.0.0.1:4173/?screen=home&lang=en. Pratinjau ini memakai penyimpanan lokal tersendiri.

## GitHub

Remote proyek: https://github.com/derryarviano/ZekaWord.git. Folder lokal diinisialisasi sebagai Git dan origin dihubungkan pada 18 Oktober 2026. Snapshot sumber Git lokal pertama dibuat pada 18 November 2026. Artefak build, data akun lokal, secret, dan direktori sementara dikecualikan melalui .gitignore. Pengiriman snapshot ke remote belum dilakukan dalam sesi perbaikan ini.

APK dan hasil inspeksi paket pihak ketiga disimpan lokal dan dikecualikan melalui .gitignore. Aset produk pada design/ dan prototype/ dibuat sendiri melalui alat desain/kode atau disertai lisensi font yang relevan.
