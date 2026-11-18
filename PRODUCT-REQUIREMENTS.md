# Kebutuhan Produk dan Pengembangan — Zeka Word

Versi 0.3 · 29 Oktober 2026 · Fondasi, pemetaan kurikulum, dan pilot engine.

**Pembaruan isi:** [seleksi enam buku Cambridge](research/curriculum/CAMBRIDGE-EARLY-REVIEW.md) dan [status pilot interaktif](docs/LITERACY-PILOT-IMPLEMENTATION.md). Materi dan ID tujuan original WOPH; belum mengklaim pengesahan atau kesesuaian formal seluruh kurikulum.

**Arah terbaru yang disetujui:** English sebagai bahasa utama, Indonesia prioritas kedua; beranda kaya pilihan, 12 dunia keseharian/profesi dengan engine lintas tema, grafis semi-3D/3D, perjalanan berbicara dan laporan orang tua. Dinosaurus dan luar angkasa dikeluarkan. Rincian dan batas implementasi terbaru: [WOPH everyday worlds](docs/WOPH-EVERYDAY-WORLDS.md). Dokumen itu mengungguli usulan lama yang bertentangan di bawah.

Nama komersial dipilih pemilik: **WOPH**, dari Word and Phonic, dengan atribusi kecil **by zeka**. Logo terpilih memakai maskot oranye bernama **Wopi**. Folder proyek tetap Zeka Word. Repo tujuan yang diberikan pemilik: https://github.com/derryarviano/ZekaWord.git. Stack repo dan implementasi Zeka123 belum diperiksa; dokumen ini tidak mengasumsikan keduanya memakai teknologi tertentu. Prototipe UI awal tersedia di prototype/README.md.

## 1. Keputusan pemilik

- Sasaran usia: 2–5 tahun, dengan pendampingan orang tua terutama pada usia termuda.
- Bahasa materi: Bahasa Indonesia dan bahasa Inggris.
- Distribusi awal: Android melalui Google Play Console.
- Model bisnis: materi dasar gratis, paket lanjutan berbayar.
- Produk berada dalam keluarga Zeka, berdampingan dengan Zeka123.
- Referensi interaksi: Giggle Academy, ABC Kids, Duolingo ABC. Semua kode, konten, ilustrasi, karakter, dan audio produk dibuat sendiri atau berlisensi sesuai penggunaan.

Bagian lain merupakan usulan, bukan keputusan pemilik yang sudah final.

## 2. Tujuan dan batas produk

Membantu anak mengenali bunyi, menghubungkannya dengan bentuk huruf, memahami kata sehari-hari, dan mulai membaca melalui permainan serta cerita pendek. Aplikasi dapat dipakai anak yang belum mampu membaca instruksi.

Usia 2–3: mendengar, menunjuk, mencocokkan gambar, bermain bunyi, dan gerakan pramenulis. Tidak diwajibkan mengeja atau menyelesaikan tracing presisi untuk melanjutkan.

Usia 4–5: hubungan bunyi–huruf, tracing terpandu, menggabungkan bunyi atau suku kata sesuai bahasa, menyusun kata dengan bantuan, dan cerita pendek. Pilihan aktivitas mengikuti kesiapan anak; usia bukan bukti kemampuan membaca.

Keberhasilan aplikasi tidak dinyatakan sebagai jaminan anak lancar membaca. Hasil belajar perlu ditinjau bersama pendidik dan diuji dengan keluarga sasaran.

## 3. Prinsip pengalaman

- Satu tujuan jelas pada satu layar, instruksi suara dapat diulang, target sentuh besar.
- Jawaban keliru memperoleh bantuan dan kesempatan ulang; tidak mengurangi nyawa atau memutus akses belajar.
- Animasi menjelaskan tindakan, mengarahkan perhatian, atau merayakan usaha secara singkat.
- Peta jalur memberi tujuan berikutnya; library memberi akses untuk memilih dan mengulang.
- Pembayaran, pengelolaan unduhan, dan tautan eksternal berada di area orang tua.
- Tidak ada iklan, chat publik, leaderboard publik, atau akun wajib dalam usulan rilis pertama.

## 4. Model dua bahasa

Bahasa antarmuka/instruksi dipisahkan dari bahasa kursus. Contoh: orang tua memilih UI Indonesia dan kursus Inggris. Progres kedua kursus terpisah. Pergantian bahasa tidak menghapus progres atau menganggap materi terjemahan sudah dikuasai.

Sediakan starter kedua bahasa dalam instalasi atau unduhan pertama yang kecil. Paket tambahan menunjukkan ukuran, bahasa, harga/status kepemilikan, dan status unduh. Materi yang sudah diunduh dapat dipakai offline.

Indonesia: bedakan nama huruf dan bunyi; gunakan kata yang akrab dan struktur bertahap, lalu suku kata/kata sederhana. Variasi bunyi seperti e, serta ng/ny dan gabungan lain, harus ditangani eksplisit saat masuk cakupan.

Inggris: ajarkan bunyi huruf secara terpisah dari nama huruf, lalu blending kata sederhana yang sesuai bunyi yang telah diperkenalkan. Digraf, bunyi alternatif, dan kata tidak beraturan diperkenalkan bertahap. Varian aksen rekaman dipilih konsisten sebelum produksi audio.

Kedua kurikulum tidak dibangun dengan menerjemahkan daftar kata satu banding satu. Pendidik Bahasa Indonesia dan pengajar fonik Inggris meninjau urutan, contoh kata, artikulasi audio, serta kecocokan cerita dengan materi yang telah diajarkan. Kata pada cerita pengenalan kosakata boleh lebih luas, tetapi jangan dilabeli seluruhnya dapat dibaca mandiri.

## 5. Lingkup rilis

| Tahap | Isi | Hasil yang diperlukan |
| --- | --- | --- |
| Prototipe alur lengkap | Satu unit mini tiap bahasa; dengar-pilih, tracing/pramenulis, susun kata, satu adegan cerita, simpan progres | Membuktikan interaksi dan pipeline konten |
| MVP berbayar | Peta, library, starter gratis kedua bahasa, paket lanjutan, unduhan offline, parent area, pemulihan pembelian | Produk awal siap pengujian keluarga dan Play |
| Setelah validasi | Tambahan cerita/unit, variasi permainan, laporan lebih kaya | Didasarkan pada pengamatan penggunaan |

Target produksi konten MVP untuk estimasi awal: per bahasa 4 unit starter gratis, 4 unit lanjutan berbayar, sekitar 24–40 kata unik dan 2 cerita gratis, serta sekitar 24–40 kata tambahan dan 2 cerita paket lanjutan. Satu unit memiliki 3–5 sesi singkat; sesi ditargetkan sekitar 3–5 menit dan dapat dihentikan kapan saja. Jumlah, durasi, dan tingkat materi ini usulan untuk disesuaikan setelah prototipe, bukan komitmen jadwal atau klaim kurikulum lengkap.

Starter harus memberi pengalaman belajar utuh, tidak berhenti pada layar demo. Kosakata dan cerita dipilih dari tujuan kurikulum; jumlah kata tidak boleh memaksa urutan yang tidak tepat.

## 6. Kebutuhan fungsional dan penerimaan

| ID | Kebutuhan wajib MVP | Kriteria penerimaan |
| --- | --- | --- |
| ONB-01 | Onboarding orang tua, pilihan bahasa UI/kursus, kesiapan belajar | Dapat mulai tanpa nama lengkap, tanggal lahir, email, atau akun anak |
| NAV-01 | Peta level/unit/pelajaran dengan status terkunci, tersedia, selesai | Langkah berikutnya jelas; ikon/status tidak mengandalkan warna; tahap selesai dapat diulang |
| NAV-02 | Library kata dan cerita per kursus | Hanya materi sesuai kursus yang ditampilkan; indikator tersedia offline dan paket berbayar jelas |
| AUD-01 | Instruksi, bunyi, nama huruf, dan audio kata terpisah | Replay tersedia; audio lama berhenti saat segmen baru dimulai; tidak ada audio bertumpuk |
| ACT-01 | Dengar lalu pilih gambar/huruf | Tingkat awal 2 pilihan; instruksi dapat diulang; salah memunculkan bantuan tanpa hukuman |
| ACT-02 | Mencocokkan gambar/kata atau huruf besar–kecil | Pilihan aktivitas menyesuaikan kesiapan; tersedia interaksi tap sebagai alternatif drag |
| ACT-03 | Pramenulis dan tracing path bertahap | Panduan awal/arah; goresan berhasil tetap tersimpan dalam aktivitas; lepas jari tidak merusak hasil; toleransi diuji pada perangkat nyata |
| ACT-04 | Menyusun kata dengan huruf tersebar | Mendukung huruf berulang sebagai token berbeda; tidak ada token tumpang tindih/keluar layar; opsi bayangan kata/huruf awal terisi |
| ACT-05 | Blending/segmentasi sesuai bahasa | Konfigurasi aktivitas menyebut target bunyi/suku kata; konten lolos tinjauan bahasa sebelum rilis |
| STR-01 | Reader scene/segmen, teks, gambar, avatar pembicara, audio | Kata dapat diketuk; sorotan mengikuti penanda audio; tombol lanjut dan replay dapat dioperasikan tanpa membaca instruksi |
| STR-02 | Pertanyaan pemahaman singkat | Pilihan gambar, feedback ramah, dapat mencoba kembali; progres cerita tersimpan |
| PRO-01 | Progres lokal dan lanjutkan | Tutup/buka aplikasi kembali ke titik tersimpan; pengulangan tidak menduplikasi reward; kursus terpisah |
| PRO-02 | Ringkasan orang tua | Menampilkan aktivitas/kata yang dilatih dan bantuan yang diperlukan; label selesai berbeda dari penguasaan |
| REW-01 | Stiker atau koleksi sederhana | Hadiah terkait usaha/penyelesaian; tidak ada penalti kehilangan streak atau pembelian acak |
| OFF-01 | Pengelolaan paket konten | Ukuran sebelum unduh; retry/resume; verifikasi integritas; kegagalan tidak menghapus versi yang masih valid |
| PAY-01 | Pembelian paket satu kali melalui Google Play Billing | Harga lokal berasal dari Play; hasil batal/pending/gagal ditangani; akses hanya setelah pembelian terverifikasi |
| PAY-02 | Pemulihan dan perubahan entitlement | Pembelian dipulihkan pada akun Play yang sama; refund/revocation diproses saat status diperbarui; kebijakan offline terdokumentasi |
| PAR-01 | Area orang tua dengan parental gate | Pembayaran, tautan, reset progres dan pengaturan sensitif terlindungi; gate tidak dianggap bukti persetujuan hukum |

Usulan monetisasi pertama: paket sekali beli Indonesia, paket Inggris, dan bundle dua bahasa. Jangan memakai langganan sebelum pasokan konten dan manfaat berulang jelas. Pembelian dilakukan orang tua. Dukungan Google Play Billing dan aturan penjualan barang digital harus diperiksa lagi saat implementasi.

## 7. Struktur data dan arsitektur usulan

Entitas inti: LearnerLocal, Course, Level, Unit, Lesson, Activity, Letter, GraphemePhonemeMapping, Word, Story, Scene, Segment, AssetManifest, Attempt, Progress, RewardTransaction, Product, Entitlement.

Setiap materi memiliki ID stabil, courseLocale, contentVersion, target keterampilan, prasyarat, serta referensi aset. Bahasa UI memakai uiLocale. Word menyimpan teks dan pemetaan bunyi; Letter menyimpan nama/audio/path huruf kecil–besar. Huruf dan bunyi tidak dipaksa memiliki hubungan satu banding satu.

Scene menyimpan ilustrasi dan segmen; segmen dapat berupa narasi, dialog, atau pertanyaan. Audio kalimat memiliki penanda waktu token untuk sorotan, dan audio kata dapat diputar terpisah. Token kata/huruf memiliki ID unik agar pengulangan karakter tidak menimbulkan ambiguitas.

Komponen: UI/navigasi → lesson runner → activity engine → result recorder → progress/reward. Content repository dan download manager terpisah dari UI. Entitlement service terpisah dari progres. Penyelesaian pembelian memerlukan verifikasi yang sesuai; layanan backend minimal dapat diperlukan untuk verifikasi dan notifikasi pembelian, tanpa mewajibkan akun anak.

Stack belum diputuskan: audit repo ZekaWord dan bagian Zeka123 yang bisa digunakan ulang dahulu. Pilih framework yang mendukung tracing responsif, animasi vektor, audio, penyimpanan offline, aksesibilitas, dan Billing. Jangan memilih Unity hanya karena salah satu referensi memakainya. Backend sinkronisasi akun/cloud dan panel CMS lengkap dapat ditunda; pipeline konten tervalidasi tetap wajib sejak prototipe.

## 8. Kualitas, privasi, dan aksesibilitas

- Baseline usulan: Android 8/API 26 ke atas; target API memenuhi aturan Play saat pengiriman. Validasi cakupan perangkat sebelum mengunci minimum.
- Uji ponsel kecil/besar dan tablet; orientasi awal portrait diusulkan, lalu diputuskan melalui prototipe tracing. Tidak ada teks atau token terpotong.
- Target sentuh minimal 48 dp dan lebih besar untuk pilihan utama; variasi huruf mempertahankan keterbacaan. Nama huruf pada font harus cocok dengan bentuk yang diajarkan.
- Target respons sentuh visual di bawah 100 ms dan animasi mendekati 60 fps pada perangkat uji kelas menengah; profil dengan alat, bukan asumsi.
- Starter dapat dibuka offline setelah instalasi/persiapan awal; pembelian dan pemulihan memerlukan koneksi. Tampilkan pemulihan yang jelas saat jaringan hilang.
- Uji panggilan masuk/background, rotasi jika didukung, proses dimatikan, penyimpanan penuh, audio focus, unduhan rusak, dan pembelian pending.
- Tidak meminta mikrofon, kamera, lokasi, kontak, atau advertising ID pada MVP. Latihan pengenalan ucapan ditunda; audio pembelajaran memakai rekaman yang ditinjau.
- Simpan progres secara lokal; tidak mengirim nama atau hasil individual anak secara default. Telemetri/SDK pihak ketiga hanya ditambahkan setelah kebutuhan, data, dan deklarasinya disetujui.
- Orang tua dapat menghapus profil/progres lokal dengan penjelasan dampak. Penghapusan aplikasi tidak menjamin progres dapat dipulihkan; pembelian dapat dipulihkan terpisah.
- Kontrol musik/efek/suara dan opsi mengurangi gerakan. Petunjuk tidak hanya menggunakan warna; sediakan label aksesibilitas untuk kontrol.

## 9. Produksi konten

Alur: tujuan keterampilan → penulisan materi → tinjauan dua kurikulum → ilustrasi/audio → tokenisasi dan penanda waktu → validasi otomatis → QA perangkat → uji keluarga → paket versi rilis.

Validator memeriksa ID duplikat, referensi hilang, prasyarat melingkar, path tracing kosong, jawaban salah/tidak unik, waktu token tidak urut, file audio/gambar hilang, entitlement paket, ukuran/hash, dan konsistensi bahasa. Tim menyimpan bukti lisensi serta persetujuan penggunaan suara/karakter.

## 10. Backlog pelaksanaan dengan gerbang hasil

1. Audit repo dan Zeka123: inventaris stack, komponen, aset berlisensi, package/applicationId, dan proses build. Hasil: keputusan teknologi dan daftar reuse yang terbukti.
2. Kunci kurikulum mini dan desain interaksi: satu unit per bahasa, font huruf, aksen Inggris, karakter awal. Hasil: spesifikasi konten dan prototype flow.
3. Bangun alur lengkap: audio → aktivitas → feedback → progres → buka ulang offline. Hasil: APK internal yang dapat diuji keluarga.
4. Bangun MVP: peta/library/reader, content packs, parent area, Billing dan verifikasi. Hasil: seluruh kebutuhan wajib diterapkan.
5. Produksi/tinjauan konten dan QA: isi paket, pengujian anak dengan pendamping, pembelian test, perangkat dan jaringan. Hasil: tidak ada masalah kritis terbuka.
6. Persiapan Play: deklarasi, listing, signed AAB, test track, pre-launch report, production access bila diperlukan. Hasil: kandidat siap diajukan; penerimaan tetap keputusan Google.

Estimasi waktu/biaya baru dibuat setelah audit dan prototipe; kapasitas ilustrasi, rekaman, peninjau bahasa, dan pengujian keluarga menjadi dependensi utama.

## 11. Definisi siap rilis

- Semua kebutuhan wajib memiliki bukti pengujian dan tidak ada bug pemblokir belajar, kehilangan progres, atau pemberian akses berbayar yang salah.
- Kedua starter dapat diselesaikan tanpa membeli; paket berbayar dan pemulihannya lulus pengujian Play.
- Peninjau konten menyetujui bunyi, kata, instruksi, dan kesesuaian usia; orang tua dapat memahami harga dan paket.
- Privasi, izin, dan Data safety sesuai perilaku build serta seluruh SDK yang dikirim.
- Kebijakan privasi publik, kontak dukungan, listing Indonesia/Inggris, screenshot dari produk nyata, ikon, rating, dan deklarasi target usia siap.
- AAB ditandatangani, applicationId dan kepemilikan signing key tercatat, target API dan dependensi diperiksa pada saat pengajuan. Jika ada native library, cek kompatibilitas perangkat/page size yang diwajibkan Play.
- Closed test dilakukan sesuai kelayakan akun; untuk akun personal baru yang terkena ketentuan, sumber resmi menyebut minimal 12 penguji opted-in terus-menerus 14 hari sebelum mengajukan akses produksi.

## 12. Kebijakan Play: sumber pemeriksaan

Diperiksa 18 Oktober 2026. Syarat yang berlaku harus dicek kembali menjelang rilis. Target usia 2–5 membuat persyaratan Families relevan. Deklarasi target audience, rating, privasi, dan data harus konsisten. Ketentuan iklan baru relevan jika iklan kelak ditambahkan.

- Families: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en
- Target audience: https://support.google.com/googleplay/android-developer/answer/9867159?hl=en
- Data safety: https://support.google.com/googleplay/android-developer/answer/10787469?hl=en
- Pengujian akun personal baru: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
- Target SDK: https://developer.android.com/google/play/requirements/target-sdk
- Billing: https://developer.android.com/google/play/billing

Dokumen ini merupakan rencana pengembangan, bukan konfirmasi kepatuhan atau izin publikasi.

## 13. Hal yang masih perlu keputusan

Nama komersial; bagian Zeka123 yang hendak dipertahankan; aksen Inggris; portrait/landscape; jumlah profil lokal; isi/harga setiap paket; kebutuhan pemulihan progres antarperangkat; ketersediaan peninjau bahasa dan pembuat aset. Pertanyaan ini tidak menghalangi prototipe mini, tetapi harus diselesaikan sebelum bagian terkait dikunci.

## 14. Dasar referensi

- Giggle Academy: research/giggle-academy/README.md dan implementation-blueprint.md — pemisahan konten, aktivitas, progres, reward.
- ABC Kids: research/abc-kids/ — referensi visual tracing dan pemetaan metadata; belum ada pembacaan source C# asli.
- Duolingo ABC: research/duolingo-abc/README.md, internal-findings.md, level-path-notes.md, story-reader-notes.md — peta, huruf tersebar, reader scene/segment dan penanda kata.

Perilaku yang belum diuji pada referensi tidak dijadikan bukti kemampuan internalnya. Kebutuhan dalam dokumen ini adalah rancangan produk Zeka.
