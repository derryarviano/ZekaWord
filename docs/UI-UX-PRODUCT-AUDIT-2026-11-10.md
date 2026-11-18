# Audit produk dan UI/UX WOPH · 10 November 2026

Audit memakai versi aplikasi lokal terbaru dengan backend dan akun sintetis. Bahasa Indonesia dan Inggris diperiksa pada layar 320 × 640, 390 × 844, dan 800 × 600. Pengukuran browser ini melengkapi uji pemulihan di satu HP Android yang dilakukan sebelumnya.

| Prioritas | Temuan | Perbaikan |
| --- | --- | --- |
| P1 | Anak diarahkan ke penawaran trial sebelum beranda, sementara pembayaran Alpha nonaktif. | Pengguna masuk langsung ke beranda setelah memilih profil. Penawaran hanya muncul saat mode pembayaran Google aktif. |
| P1 | Kode penguji harus dicari setelah memilih profil anak dan membuka menu lain. | Orang tua dapat membuka formulir kode dari pemilih profil, lewat gerbang kata sandi yang sama. Kode salah, sudah dipakai, atau kedaluwarsa mendapat pesan yang dapat ditindaklanjuti. |
| P1 | Pengingat istirahat dapat muncul di balik dialog latihan. Jika waktunya habis di area orang tua, pengingat bisa terlewat. | Latihan ditutup dengan alur batalnya dan pencatatan sesi dihentikan sebelum layar istirahat tampil. Pengingat tidak memotong pengisian gerbang orang tua. Jadwal dihitung ulang saat kembali bermain. |
| P1 | Balasan gateway yang berbentuk HTML menampilkan galat JSON teknis. | Tampilkan pesan sambungan yang ringkas. Tombol Coba lagi memuat ulang data tanpa harus menutup aplikasi. |
| P2 | Pilihan jalur belajar tersembunyi di bawah katalog. Jawaban pendamping tentang kemampuan awal belum memengaruhi rekomendasi pertama. | Tempatkan jalur belajar tepat setelah rekomendasi. Rekomendasi awal memakai jawaban pengenalan huruf yang sudah ada. Orang tua dapat mengganti jalur untuk sesi berjalan. |
| P2 | Beberapa latihan menghitung satu ketukan petunjuk dua kali. | Catat bantuan di aktivitas yang benar-benar menampilkan petunjuk, satu kali per tindakan. |
| P2 | Kartu Premium yang terbuka pada akun berakses diberi label Gratis. | Bedakan Gratis, Premium yang terkunci, dan Terbuka untuk akun berakses. |
| P2 | Navigasi pintas menggulir halaman tanpa memindahkan fokus pembaca layar. Bahasa latihan dapat berbeda dari bahasa antarmuka orang tua. | Pindahkan fokus ke judul tujuan. Tandai bahasa beranda, latihan, laporan, dan gerbang sesuai teks yang dibacakan. Hilangkan landmark utama yang bertumpuk. |

Beranda dan tujuh aktivitas yang dibuka pada setiap ukuran adalah Bicara bersama Wopi, Bengkel Kata, Pembaca Kecil, Langkah Suku Kata, Jejak Ajaib, Pasangan Huruf, dan Peliharaanku. Pemeriksaan browser mencakup posisi awal, kontrol header, aset yang diminta, galat JavaScript, serta keluar dari setiap aktivitas. Pemeriksaan alur tambahan mencakup penolakan kode penguji, rekomendasi belajar, fokus pintasan, satu kali pencatatan bantuan, pengingat yang menutup latihan aktif, dan percobaan ulang setelah gateway mengirim HTML. Sebanyak 34 suite JavaScript lulus. Pemeriksaan ini memakai data sintetis dan tidak menerbitkan kode Premium.

Tolok ukur produk:

- [Khan Academy Kids](https://www.khanacademy.org/kids) menggabungkan jalur belajar dengan permainan dan cerita. WOPH kini membawa jalur lebih dekat ke beranda. Rekomendasi WOPH berasal dari jawaban pendamping dan latihan sebelumnya, sehingga belum merupakan pengukuran tingkat kemampuan.
- [Duolingo ABC](https://abc.duolingo.com/how-we-teach) memakai latihan singkat, urutan fonik kumulatif, dan cerita interaktif yang dapat dimainkan mandiri. Langkah berikutnya untuk WOPH ialah memetakan setiap latihan terhadap prasyarat dan meninjau sampel fonik Indonesia dan Inggris bersama pendidik.
- [Lingokids Basic vs. Plus](https://help.lingokids.com/hc/en-us/articles/9522274605585-Lingokids-Basic-vs-Plus) memperlihatkan perbedaan paket, akses progres orang tua, dan permainan luring. WOPH sudah memiliki profil keluarga, ringkasan latihan dan backup. Bukti yang masih dibutuhkan adalah ketahanan latihan saat koneksi putus, arti kemajuan bagi orang tua, dan pemulihan di perangkat kedua.

Prioritas uji berikutnya adalah observasi anak dan pendamping usia 2–3 serta 4–5 pada HP sungguhan. Ukur apakah anak dapat mulai tanpa arahan, menemukan bantuan saat salah, dan memahami cara keluar. Uji dengar fonik, email verifikasi publik, pembelian nyata, seluruh jawaban pada semua mesin, serta pemulihan di dua perangkat belum dinilai dalam audit ini. Perbaikan audit tersimpan di sumber lokal.
