# WOPH — pemeriksaan tombol dan fitur

30 Oktober2026. Putaran ini hanya aplikasi browser dan kode; tidak membangun atau mengganti APK.

## Perbaikan

- Tombol bahasa pada area orang tua preview memperbarui bahasa di URL, sehingga pilihan tidak ditimpa parameter lama ketika halaman dimuat ulang.
- Suara kosakata berhenti saat sheet dunia ditutup, tab disembunyikan, atau halaman ditinggalkan.
- Kegagalan rekaman tidak memicu fallback dua kali dari kombinasi error event dan penolakan play().
- Navigasi utama preview menghentikan rekaman melalui narrator bersama.

## Bukti fungsi yang diuji

| Kelompok | Pengujian |
|---|---|
| Beranda | Pintasan Main/Dunia, semua dunia, albumstiker, buka aktivitas dari stiker, jalurberbicara→SpeechBooster. |
| Dunia |12dunia, tombolkosakata,6misi per dunia, kembali, satu modal aktif. Seluruh72launch dan kembali lulus; bukti artifacts/button-review/results.json. |
| Orangtua preview |Gerbang tahan via keyboard, ganti bahasa, reload, penanda pilihan. |
| Keluarga akun |Daftar akun uji, tambah2profil, pilihprofil, gatepassword, laporanperanak,reload, nicknamekartuoptin,unduhPNG. Datauji padaDBQA terpisah4181. |
| Musik |Volume,mute/reload,loopboundarynyata,jedasoal,resumeHome;34pemeriksaantampilan320/390px. |
| Engine |Putaran sebelumnya:16close; replayIDbaru; bantuansekali;75tesmodel; starterkeapresiasi dan8literasiduabahasa. Catatan docs/ENGINE-QUALITY-2026-10-30.md. |

## Fitur yang memerlukan konfigurasi/validasi lanjutan

- Azure: belum ada kredensial; rekaman belum dibuat. Fallback perangkat masih aktif; kualitasbunyi belum dijamin.
- Email pemulihan: SMTP dan URL publik harus dipasang; tidak menyebut tombol email sudahmengirim jika server belum dikonfigurasi. Backend punya tes pemulihan dengan transportmock, bukan bukti pengiriman email nyata.
- GooglePlay: tombol restore/manage menampilkan statusbelumtersedia di browser. Transaksi dan entitlement perlu konfigurasi Play serta pengujian Android.
- Akunproduksi/backendHTTPS,URLprivasi/penghapusanpublik,share/downloadAndroidfisik belum dipastikan.
- Pemeriksaan ini memakai Chromeotomatis dan datauji. Tidak menyatakan setiapkombinasiinput/perangkat sudah diuji atau aplikasi siaprilis.
