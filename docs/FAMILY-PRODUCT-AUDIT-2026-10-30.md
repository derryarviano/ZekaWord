# WOPH — audit pengalaman keluarga dan keputusan produk

30 Oktober 2026. Audit kode, alur browser lokal, pengujian otomatis, dan pembandingan sumber resmi. Bukan klaim telah menguji versi terbaru aplikasi kompetitor atau membuktikan efektivitas pembelajaran.

## Kesimpulan PM

WOPH memiliki identitas karakter dan pilihan aktivitas yang cukup untuk pilot. Hambatan terbesarnya sekarang adalah kedalaman materi, mutu audio fonem, dan kesatuan pengalaman keluarga. Menambah banyak kategori tanpa memperbaiki ketiganya akan menghasilkan katalog besar dengan latihan yang cepat terasa habis.

Keputusan: pertahankan 16 pilihan bermain dan 12 konteks keseharian; utamakan sesi singkat, variasi yang bermakna, pendampingan orang tua, dan bukti aktivitas yang jujur. Hindari menjanjikan fasih, penguasaan membaca, atau skor pengucapan dari sekadar menyelesaikan permainan.

## Alur utama

1. Orang tua membuat/masuk akun, menyiapkan profil dengan nama panggilan, rentang usia dan bahasa.
2. Satu akun memuat beberapa anak. Pemilih profil memakai kartu karakter dan nama yang jelas. Penambahan profil setelah masuk bermain melewati gerbang orang tua.
3. Beranda menyebut nama anak, menyediakan satu saran permainan serta katalog dan dunia yang dapat dipilih bebas.
4. Latihan independen literasi disajikan dalam sesi maksimal tiga soal. Cerita yang pertanyaannya saling berkaitan tetap utuh dan berurutan.
5. Soal yang belum dicoba didahulukan, berikutnya soal yang paling lama dicoba. Pilihan jawaban dapat bergeser saat mengulang. Ini penjadwalan berbasis riwayat, bukan algoritme diagnosis kemampuan.
6. Selesai bermain mendapat apresiasi usaha. Bantuan tidak menghilangkan apresiasi. Anak dapat kembali ke beranda atau mencoba lagi.
7. Orang tua membuka area terlindungi kata sandi, memilih anak, melihat waktu aktif, hari aktif, soal berbeda yang tercatat, aktivitas terbaru, serta rincian pengamatan.
8. Orang tua dapat mengunduh kartu apresiasi PNG dan menentukan sendiri ke mana membagikannya.

## Temuan dan perbaikan yang diterapkan

| Temuan | Keputusan/perubahan |
|---|---|
| Halaman akun berbahasa Indonesia meskipun English utama | Form akun dan onboarding profil tambahan mengikuti bahasa UI; English bawaan. |
| Copy akun menjanjikan progres tersimpan tanpa menjelaskan lokasi | Jelaskan akun memiliki profil terpisah, tetapi riwayat katalog baru tetap pada perangkat. |
| Pemilih anak menyisakan ruang kosong besar | Kisi dua kolom, kartu karakter proporsional, nama dapat membungkus. |
| Orang tua harus mencari profil setelah membaca laporan panjang | Pemilih profil keluarga diletakkan di atas; nama pemilik laporan ditampilkan jelas dan profil terpilih ditandai. |
| Semua angka laporan bercampur tanpa konteks waktu | Tambah tujuh hari terakhir, hari dengan latihan aktif, soal berbeda, dan aktivitas terbaru; total penyelesaian diberi label total. |
| Halaman orang tua terlalu panjang | Pengamatan kemampuan, penjelasan laporan, pengaturan anak, riwayat lama dan paket menjadi rincian yang bisa dibuka. |
| Sesi 6–12 soal memulai bank yang sama terus-menerus | Tiga soal independen per sesi, prioritas belum dicoba/paling lama dicoba, tanpa mengacak urutan cerita. |
| Apresiasi berhenti pada layar permainan | Tambah kartu unduhan khusus area orang tua, memakai Wopi dan logotype asli. |
| Pengingat istirahat tidak dijadwalkan kembali ketika memuat ulang profil tersimpan | Jadwalkan lagi saat memuat Home dari sesi tersimpan. Penilaian durasi latar/Android masih perlu audit khusus. |
| Riwayat misi lama menyebut jumlah misi sebagai kata | Ubah label menjadi misi berbeda; riwayat lama tetap ditandai terpisah. |

## Privasi yang disetujui pengguna

- Riwayat katalog baru tetap pada perangkat. Tidak menambahkan sinkronisasi server atau analitik pihak ketiga.
- Kartu tanpa foto anak; nama panggilan opsional dan tidak dicentang otomatis.
- Kartu dibuat lokal, tidak otomatis diunggah atau dikirim. Orang tua menekan Simpan kartu; berbagi dilakukan setelahnya melalui pilihannya sendiri.
- Data profil akun yang sudah ada tetap mengikuti implementasi sebelumnya. Persetujuan ini tidak memperluas pengambilan mikrofon, rekaman suara, foto atau tanggal lahir.
- Hilangnya penyimpanan aplikasi/perangkat bisa menghilangkan riwayat lokal. Sinkronisasi lintas perangkat belum tersedia.

## Apa yang dipelajari dari pembanding

- [Lingokids — App sections](https://help.lingokids.com/hc/en-us/articles/9563170182801-What-sections-can-I-find): pilihan bebas yang dikelompokkan dan jalur pelajaran dapat hidup berdampingan. WOPH mempertahankan katalog, tetapi satu saran utama membantu anak memulai.
- [Khan Academy Kids — panduan akun dan beranda](https://khankids.zendesk.com/hc/en-us/articles/360006764812-Parent-and-Home-Account-Users-Getting-Started-and-creating-an-account-with-Khan-Academy-Kids): akun orang tua, tombol jalur belajar, perpustakaan, dan koleksi karakter. WOPH menghubungkan profil, kegiatan, serta apresiasi usaha dalam satu alur.
- [Khan Kids — learning path dan progres](https://khankids.zendesk.com/hc/en-us/articles/360041615571-How-does-the-learning-level-adjust-and-how-do-I-view-my-child-s-progress): adaptasi mereka bertumpu pada performa. WOPH belum boleh mengklaim adaptasi setara sebelum bukti dan validasi tersedia.
- [Duolingo ABC — scope and sequence](https://lit-lessons-cdn.duolingo.com/resources/duolingo_abc_scope_and_sequence_english.pdf): kemampuan membaca perlu urutan yang eksplisit. WOPH perlu menjaga hubungan bunyi, huruf, blending, ejaan dan teks; bukan sekadar mencampur mini-game.

## Prioritas berikutnya sebelum pilot eksternal

1. **Audio fonem dan materi:** kurasi pelafalan fonem, nama huruf, instruksi, serta kata secara terpisah; validasi oleh pendidik. TTS saat ini belum cukup untuk jaminan mutu phonics.
2. **Kedalaman bank soal:** delapan engine literasi memakai bank yang tersedia dengan sesi lebih pendek. Spelling, tracing, uppercase/lowercase, twins, speech, shapes dan digits masih bank starter terbatas. Rotasi bukan penambahan isi; setelah bank habis, pengulangan tetap diperlukan. Tambah variasi yang menguji kemampuan sama dalam konteks/gambar berbeda, bukan sekadar memindahkan jawaban.
3. **Tahap kesiapan:** jalur dengar/tunjuk/tiru untuk pemula dengan pendamping; huruf-bunyi dan blending setelah siap; kalimat/cerita sebagai kegiatan bersama. Usia tidak sendirian menentukan kemahiran. Jangan mengunci semua anak pada tes masuk.
4. **Cek audio, sentuhan dan interupsi Android:** sentuhan jari kecil, tombol kembali Android, pergantian aplikasi, panggilan, offline, performa dan volume nyata. Unduhan kartu di browser sudah diuji; integrasi simpan/bagikan WebView Android masih perlu dikerjakan sebelum rilis.
5. **Akun produksi:** email verifikasi/pemulihan, keamanan operasional, penghapusan, billing, pemulihan pembelian, dan ketentuan distribusi anak perlu uji rilis. Layanan lokal bukan layanan produksi.
6. **Uji keluarga nyata:** amati apakah anak tahu harus melakukan apa, dapat memperbaiki salah, dapat meminta bantuan, dan dapat berhenti nyaman; apakah orang tua memahami arti laporan. Keberhasilan bukan durasi layar paling lama.

## Kriteria mutu

- Tidak ada pilihan penting tertutup, bertabrakan atau memerlukan tebakan dari ikon tanpa konteks; panah mempertahankan rasio.
- Pertanyaan, gambar, bunyi dan jawaban harus merujuk konsep yang sama.
- Salah dijawab memberi petunjuk, tanpa hukuman atau klaim anak gagal.
- Catatan antar-anak tidak tercampur; laporan kosong tidak menampilkan prestasi palsu.
- Apresiasi dapat diberikan untuk usaha berbantuan; angka kemahiran hanya jika asesmennya tervalidasi.
- Tidak menyatakan siap Play Store hanya karena lolos browser QA.

## Validasi saat ini

- 75 tes JavaScript dan 20 tes backend lulus.
- Browser dengan layanan QA terpisah: membuat akun, menambah dua anak, berpindah profil, memainkan dua sesi dengan enam soal berbeda, membuka gerbang kata sandi, laporan terpisah, reload, nama kartu opt-in dan unduh PNG.
- Pemeriksaan screenshot laporan pada lebar320 dan390px; putaran pertama menemukan halaman terlalu panjang dan pemilih anak terlalu renggang, lalu diperbaiki.
- Regresi 55 screenshot: spelling, delapan engine literasi dua bahasa, uppercase/lowercase trace→kata→kuis, reward, album, navigasi dunia. Sesi memakai pemilih soal baru; bukan menguji ulang seluruh kombinasi bank soal.
- Bukti keluarga: `artifacts/family-quality/`. Semua nama/email bukti adalah data uji, bukan anak pengguna.

Belum ada uji anak nyata, tinjauan pendidik baru, penilaian pengucapan tervalidasi, atau pembuktian bahwa WOPH melampaui kompetitor. Seluruh perubahan tetap lokal, belum dipublikasikan.
