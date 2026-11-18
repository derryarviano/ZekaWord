# Perbaikan audit WOPH — 31 Oktober 2026

- Kontras Twin Connect: layar ungu dan teks terang; tata letak demo, 5×5, pesan dan tombol diuji pada 320×640, 390×844 dan 1024×768. Pada ponsel kecil petak tetap sekitar 42px: perlu uji sentuhan anak, dan mungkin mode papan yang lebih sederhana.
- Langkah awal: logo, bahasa dan tombol kembali/skip tidak saling menindih dalam tiga ukuran di atas. Pilihan bahasa materi diperjelas.
- Studio Kalimat: tata letak ringkas, seluruh pilihan awal terlihat pada 320×640 untuk 36 kalimat Inggris dan 36 Indonesia. Diperiksa otomatis terhadap bank pilot; bukan validasi pedagogis.
- Beranda tablet mendatar: area katalog melebar, tiga kolom permainan, empat kolom dunia. Latar tetap satu gambar dengan proporsi asli.
- Spelling: 15 kata Inggris dan 15 Indonesia, termasuk huruf d/g/j/r baru. Seluruh 30 kata dimainkan dalam lima sesi acak per bahasa tanpa pengulangan sampai seluruh bank muncul.
- Orang tua di preview: dapat mengganti PIN setelah memasukkan PIN lama. PIN dan batas waktu tetap lokal. Pemulihan PIN terlupa belum tersedia.
- Suara: jembatan Android memberi identitas pada setiap permintaan sehingga kesalahan dari suara lama tidak menandai suara baru; status gagal pada aktivitas dunia dan contoh lebih jelas. Kompilasi Java lulus tanpa APK; pengujian rute memakai simulasi browser, bukan HP.
- Uji: 83 tes model; 12 dunia × dua bahasa dan 72 langkah; tracing, speech, digits, shapes, tiga papan twins hingga selesai; onboarding dan PIN/timer; 17 layar tanpa overflow horizontal.

Belum selesai: pengujian dengan anak/orang tua dan perangkat fisik; audio karakter dan fonem final perlu sumber suara berlisensi serta review penutur fasih dan pendidik; pemeriksaan semua aset/soal oleh pendidik; memperdalam bank permainan di luar Spelling; uji dan pemulihan akun produksi, Play Console, serta pemulihan PIN. Tidak ada APK baru dibuat.
