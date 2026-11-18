# Audit WOPH, 18 November 2026

Audit ini menilai sumber terbaru di workspace dan mencoba antarmuka lokal dengan keluarga sintetis. Versi rilis terakhir yang diketahui dari pekerjaan sebelumnya adalah 0.2.4-rc, kode versi 7. Status Play Console dan kesamaan seluruh berkas server produksi dengan workspace belum diverifikasi ulang pada audit ini.

## Penilaian jujur

Skor keseluruhan sebelum perbaikan sekitar 7/10. Setelah perbaikan lokal yang diuji, estimasi sementara sekitar 7,5/10. Ini penilaian ahli atas sampel pengalaman yang diperiksa, bukan hasil penelitian kepuasan anak atau sertifikasi pedagogis.

| Aspek | Sebelum | Setelah lokal | Dasar penilaian |
| --- | --- | --- | --- |
| Identitas dan grafis | 7,5 | 7,5 | Wopi, palet dan aset memberikan identitas. Gaya tombol dan hiasan masih belum sepenuhnya konsisten antar modul. |
| Kemudahan anak 2Ã¢â‚¬â€œ5 tahun | 6,5 | 7 | Area menulis membesar, bantuan visual tersedia. Banyak instruksi tetap membutuhkan pendamping dan audio. |
| Kesenangan bermain | 7 | 7,5 | Penyusunan kata, hadiah koin dan pets berfungsi pada sampel. Variasi respons dan cerita masih terbatas. |
| Kedalaman materi | 6,5 | 7 | Alfabet lengkap terverifikasi. Papan Tulis diperluas memakai 32 kata per bahasa. Tahapan kesulitan belum sepenuhnya adaptif. |
| Arahan belajar | 6,5 | 7,5 | Ada jalur awal dan kini rekomendasi kegiatan berikutnya langsung dari layar hadiah. Pemilihan belum merupakan asesmen perkembangan. |
| Pengalaman orang tua | 6,5 | 7,5 | Laporan lebih mudah ditemukan dan pencatatan percobaan huruf dibenahi. Laporan masih berorientasi latihan lokal. |
| Ketahanan teknis pada sampel | 7,5 | 7,5 | Alur uji browser lulus tanpa error JavaScript. Ketahanan jaringan dan perangkat Android belum diuji ulang. |
| Audio dan phonics | Belum diberi skor | Belum diberi skor | Ada pemutaran dan mekanisme cadangan. Kualitas dengar, konsistensi narator dan ketepatan fonem belum diuji oleh pendengar pada sesi ini. |

## Cakupan pemeriksaan

- Onboarding lengkap dan singkat, langkah email dan password, login dan pemilihan profil.
- Beranda pada ukuran ponsel, penanda gratis dan premium pada aplikasi akun.
- Uppercase, Word Workshop, Twin Connect, Little Reader, Speak with Wopi, Syllable Steps, Papan Tulis dan pets pada sampel interaksi.
- Satu sesi ejaan lengkap, respons jawaban salah, hadiah dan perpindahan aktivitas.
- Parents gate perkalian, pengaturan akun, laporan kosong, struktur backup dan informasi premium.
- Pemeriksaan sumber dan jumlah materi. Tidak semua soal dan seluruh kombinasi pakaian pets dimainkan.
- Pengujian sesudah perubahan memakai server localhost dan akun sintetis pada database terpisah. Tidak ada email atau data keluarga asli yang dikirim.

## Temuan dan perbaikan yang sudah selesai di kode lokal

### 1. Laporan berpotensi terlalu optimistis

Pengenalan huruf mencatat jawaban benar, tetapi sebelumnya tidak mencatat pilihan salah. Anak yang beberapa kali mencoba dapat terlihat berhasil pada percobaan pertama.

Perbaikan mencatat pilihan salah dan benar, beserta penggunaan bantuan. Catatan pengenalan huruf baru memakai versi bukti 2. Catatan huruf lama tanpa bukti percobaan ulang tetap tersimpan, tetapi dikecualikan dari ukuran jawaban pertama. Penyelesaian tracing dan jalur pasangan juga dikecualikan dari ukuran ini, karena tidak mengukur jawaban pengenalan dengan cara yang sama.

Verifikasi memberi tiga jawaban ejaan benar, lalu satu soal huruf salah dan kemudian benar. Ringkasan menghasilkan 3/4 pada percobaan pertama, bukan 4/4.

### 2. Laporan orang tua terlalu jauh di bawah halaman

Backup dengan penjelasan panjang muncul sebelum laporan. Pada sampel ponsel, halaman orang tua mencapai 4.440 piksel.

Perbaikan menempatkan laporan sebelum backup dan melipat backup dalam bagian tersendiri. Setelah kuis orang tua tersedia tombol Laporan belajar, sehingga membaca catatan lokal tidak lagi memerlukan pengisian password akun. Jalur pengaturan akun tetap memakai autentikasi akun.

### 3. Selesai bermain belum mengarahkan kegiatan selanjutnya

Layar akhir menekankan Play again dan menampilkan Try another one yang kembali ke beranda tanpa menyebut permainan berikutnya.

Perbaikan menambah tombol kegiatan berikutnya yang memuat gambar dan nama aktivitas. Tombol memakai rekomendasi yang sudah mempertimbangkan riwayat, jalur yang dipilih, dan akses akun. Pilihan mengulang tetap tersedia.

Diuji sesudah menyelesaikan tiga kata, lalu menekan rekomendasi dan memastikan pemain berikutnya terbuka. Label Indonesia juga diuji.

### 4. Papan Tulis terlalu kecil dan materi terbatas pada sebagian bank

Sebelumnya papan tampil sebagai dialog kecil di atas katalog dan memakai 18 kata per bahasa.

Perbaikan memakai ruang layar penuh, susunan dua kolom di tablet landscape, garis bantu, tombol lebih besar, dan koordinat SVG yang mengikuti ukuran bidang. Seluruh 32 kata per bahasa dari bank suku kata digunakan. Urutan diacak secara stabil untuk tiap profil dan bahasa, kemudian diputar menurut sesi selesai. Tidak ada penambahan penyimpanan identitas baru.

Papan ini tetap latihan bebas dengan perbandingan contoh. Hasil tulisan belum dinilai benar atau salah oleh pengenal tulisan.

Diuji pada 320Ãƒâ€”640, 390Ãƒâ€”844 dan 1024Ãƒâ€”768. Tidak ditemukan overflow horizontal. Gerakan dekat bagian atas bidang juga menghasilkan tinta pada koordinat yang sesuai. Tombol pada sampel minimal 48Ãƒâ€”64 piksel.

### 5. Konsistensi nama dan informasi paket

Nama Speak with Wopi berbeda dengan judul pemain Listen & Say dan label aksesibilitas Speech Booster. Judul pemain disamakan dengan nama katalog dalam dua bahasa.

Teks paket yang menyatakan tepat tiga aktivitas gratis per kelompok tidak sesuai dengan isi kelompok setelah Papan Tulis ditambahkan. Penjelasan diubah menjadi kegiatan pilihan. Harga dan kebijakan akses tetap mengikuti konfigurasi yang sudah ada. Bentuk 1 months dibenahi menjadi 1 month. Satuan usia pada ringkasan bahasa Inggris juga diperbaiki.

### 6. Cache antarmuka

Versi URL aset kode yang berubah diperbarui agar antarmuka dapat mengambil berkas terbaru pada pemuatan berikutnya.

## Jumlah materi yang diverifikasi dari sumber

| Materi | Jumlah |
| --- | --- |
| Uppercase | 26 huruf unik |
| Lowercase | 26 huruf unik |
| Word Workshop | 40 kata Inggris dan 40 kata Indonesia |
| Syllable Steps | 32 kata Inggris dan 32 kata Indonesia |
| Papan Tulis sesudah perbaikan | 32 kata Inggris dan 32 kata Indonesia, memakai bank suku kata yang sama |
| Number Hop | 15 papan |
| Twin Connect | 12 papan reguler dan 3 papan pemula |

Jumlah tersebut tidak boleh dijumlahkan sebagai soal unik lintas seluruh aplikasi. Beberapa engine menggunakan kata dan ilustrasi yang sama. Kedalaman bergantung pada tujuan dan variasi interaksi, bukan jumlah kartu saja.

## Prioritas berikutnya

1. Uji dengar phonics per bahasa pada APK aktual. Pisahkan evaluasi nama huruf, fonem, suku kata dan kalimat. Nilai kualitas narator setelah uji ini.
2. Amati beberapa sesi anak dengan pendamping. Catat kapan anak memerlukan penjelasan, salah memahami ikon, atau keluar sebelum selesai.
3. Bedakan kesiapan motorik dan membaca. Uppercase masih memulai dengan tracing; anak yang ingin mengenali huruf tetapi belum siap menulis memerlukan jalur yang sesuai.
4. Perdalam materi melalui tahapan yang memiliki tujuan jelas. Variasikan kosakata, konteks kalimat dan soal pemahaman; ukur transfer ke soal baru.
5. Kurangi kepadatan keputusan di beranda sambil mempertahankan konsep beranda yang disukai. Uji apakah kartu rekomendasi benar-benar menjadi titik mulai anak.
6. Audit seluruh pakaian dan aksesori pets pada beberapa ukuran layar. Sesi ini hanya mengamati sampel hamster berpakaian dan fungsi tidur.
7. Uji pembelian serta pemulihan langganan melalui Google Play sebelum menilai kenyamanan premium produksi. Checkout masih dinonaktifkan pada konfigurasi closed testing yang diperiksa.
8. Uji APK fisik dengan keyboard, perubahan orientasi, koneksi terputus dan kembali, serta audio bersamaan. Pemeriksaan browser tidak menggantikannya.

## Bukti pemeriksaan

- artifacts/audit-20261118/verification.json
- artifacts/audit-20261118/material-counts.json
- artifacts/audit-20261118/parent-report.png
- artifacts/audit-20261118/next-activity.png
- artifacts/audit-20261118/next-activity-id.png
- artifacts/audit-20261118/writing-320.png
- artifacts/audit-20261118/writing-390.png
- artifacts/audit-20261118/writing-1024.png
- artifacts/audit-20261118/writing-id.png

Pemeriksaan sintaks delapan berkas JavaScript yang berubah lulus. Pemindai desain mencoba memeriksa markup, tetapi resolusi stylesheet tidak mengikuti routing backend, sehingga hasil kontras dan token pemindai tidak lengkap. Tinjauan visual hasil render digunakan untuk perubahan yang diuji.

Perubahan sesi ini tersedia di workspace lokal. Paket Android baru dan deployment produksi belum dibuat pada sesi audit ini.

Pertanyaan lanjutan dilewati karena pengguna meminta penilaian dan pelaksanaan perbaikan langsung.


## Lanjutan audit perjalanan pengguna, pembayaran dan aksesibilitas

Penilaian pada sumber lokal sesudah perbaikan prioritas

| Area | Nilai | Batas penilaian |
| --- | --- | --- |
| UI/UX Customer Journey | 7,5/10 | Rangkaian masuk, profil, belajar, apresiasi dan laporan telah dicoba dengan keluarga sintetis. Belum ada observasi anak baru pada sesi ini. |
| Customer Journey Workflow Payment | 4,5/10 | Penawaran dan harga ada, tetapi checkout/trial build Closed Testing masih nonaktif dan transaksi belum diuji. |
| A11Y | 7/10 | Sampel otomatis dan keyboard diperiksa. Belum merupakan sertifikasi WCAG atau penerimaan TalkBack. |

### Perbaikan lanjutan yang diuji

- Twin Connect kini memakai tiga papan pemula terlebih dahulu. Papan reguler tersedia setelah riwayat mencatat tiga papan berbeda selesai tanpa bantuan. Catatan lama yang sudah memiliki bukti tersebut tetap dapat membuka variasi reguler.
- Papan Twin Connect mendukung perpindahan fokus dengan tombol panah. Enter/Space memakai aksi tombol yang sudah mendukung penyambungan melalui ketukan.
- Instruksi footer menjelaskan pilihan menyeret atau mengetuk tiap kotak. Nama dialog juga mengikuti bahasa sesi.
- Kuis area orang tua menyediakan alternatif menggunakan kata sandi akun. Jalur kuis dan jalur autentikasi akun sama-sama tetap tersedia.
- Nama aksesibel tombol profil di beranda mengikuti teks yang terlihat. Petunjuk mengganti profil tersedia sebagai judul kontrol.

### Audit otomatis

axe-core 4.14.1 diunduh dari registry npm, diverifikasi integritasnya, dan dijalankan pada aplikasi localhost dengan akun sintetis. Layar yang diperiksa adalah email, password, home, Twin Connect, Papan Tulis dan penawaran keluarga.

Hasil akhir menunjukkan nol violation otomatis pada enam layar untuk aturan bertag WCAG 2 A/AA, 2.1 A/AA dan 2.2 AA yang dijalankan. Masing-masing layar masih memiliki 1â€“2 kategori hasil incomplete yang memerlukan pemeriksaan manual. Ini bukan bukti semua kriteria WCAG terpenuhi. Pemeriksaan TalkBack, pembesaran teks, semua kondisi fokus, seluruh engine dan APK fisik tetap perlu dilanjutkan.

Bukti berada di artifacts/audit-20261118/a11y-axe.json dan priorities-verification.json.

### Hambatan pembayaran yang masih nyata

BillingBridge.java memakai penawaran pertama dari hasil subscription offer details. Belum ada pemilihan base plan/offer yang terhubung secara eksplisit dengan pilihan bulanan, enam bulan atau tahunan di antarmuka. Tampilan harga memakai rencana IDR lokal, belum menjadi bukti harga dan kelayakan trial yang dikembalikan Google Play.

Prioritas sebelum pembayaran produksi adalah memastikan pemilihan paket mengirim identitas base plan/offer yang tepat, menampilkan harga lokal serta syarat trial dari Play, lalu menguji berhasil, dibatalkan, pending, kedaluwarsa, perpanjangan dan restore. Aktivasi pembayaran tidak dilakukan dalam sesi audit ini.

Rujukan teknis

- https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html
- https://developer.android.com/google/play/billing/subscriptions

### Syarat penilaian 8/10

Perjalanan anak memerlukan bukti sesi tanpa hambatan dengan anak dan pendamping baru, serta tahapan membaca yang lebih selaras dengan kesiapan motorik. Aksesibilitas memerlukan uji TalkBack dan pembesaran teks pada paket fisik. Pembayaran memerlukan transaksi sandbox dan pemulihan yang benar untuk ketiga paket. Audio mengikuti keputusan pengguna untuk diselesaikan terakhir dan belum ikut skor.


## Audit teknologi, berkas lingkungan dan kesiapan keseluruhan

### Teknologi yang diverifikasi

UI serta engine memakai HTML, CSS dan JavaScript. MainActivity.java membuat Android WebView dan menyediakan NativeBridge untuk fitur Android. Proyek Android memakai Java dan Gradle. Backend memakai Python dengan SQLite.

Build Closed Testing mengakses origin server melalui WebView. Aset preview lokal hanya dipaketkan pada varian debug. Karena itu, ukuran paket Android tidak menggambarkan ukuran seluruh materi belajar dan ketahanan offline perlu diperiksa tersendiri.

### Hasil pemeriksaan .env

Empat arsip lokal diperiksa langsung sebagai ZIP, meliputi WOPH-closedTesting.apk, WOPH-connectedPreview.apk, WOPH-debug.apk dan WOPH-Alpha-v7-20261111.aab. Tidak ditemukan nama berkas .env, .env.* atau *.env pada keempat arsip. Pemindaian direktori app, prototype dan design/characters juga tidak menemukan berkas lingkungan.

Root proyek memiliki .env.example sebagai template sumber. Berkas itu tidak muncul pada arsip yang diperiksa.

Pengaman tambahan lokal mencakup penolakan nama berkas lingkungan oleh handler statis backend, pengecualian environment pada Docker context dan pengecualian case-insensitive dalam penyiapan aset Android debug. Penolakan backend diuji menggunakan fixture yang sengaja membuat berkas lingkungan, termasuk permintaan URL-encoded serta berkas dalam assets. Respons harus 404 dan tidak boleh memuat sentinel privat. Halaman publik normal tetap harus memberi 200.

Seluruh 28 tes test_service.py lulus. Bukti pemindaian arsip berada pada artifacts/audit-20261118/environment-packaging.json. Pemeriksaan ini memastikan nama berkas lingkungan tidak ikut di arsip tersebut; belum merupakan pemindaian lengkap seluruh rahasia yang mungkin ditulis langsung dalam kode, resource atau DEX.

Pengaman baru belum dideploy atau dimasukkan ke paket Android baru pada sesi ini.

### Penilaian keseluruhan yang dibedakan dari nilai UI

| Area | Penilaian sementara | Catatan |
| --- | --- | --- |
| UI/UX | 7,5/10 | Identitas dan alur dasar cukup jelas, perlu observasi pengguna anak. |
| Engine | 7/10 | Engine dasar berfungsi pada sampel; ketahanan seluruh kombinasi belum diuji. |
| Materi dan pedagogi | 7/10 | A–Z dan bank bilingual tersedia; tahapan kesiapan serta validasi pendidik perlu diperdalam. |
| Kesenangan dan keterlibatan | 7,5/10 | Koin, pets dan rekomendasi memberi tujuan; perlu bukti retensi dari anak nyata. |
| Akun dan pengalaman orang tua | 7,5/10 | Beberapa profil, laporan dan backup manual tersedia. Uji ulang paket fisik diperlukan. |
| Pembayaran | 4,5/10 | Checkout nonaktif, pemilihan penawaran dan transaksi sandbox belum tuntas. |
| Aksesibilitas | 7/10 | Enam layar lolos sampel otomatis; TalkBack dan seluruh kondisi manual belum diterima. |
| Keamanan teknis lokal | Belum diberi skor menyeluruh | Penolakan .env dan tes layanan lulus. Audit ini bukan pentest atau verifikasi ulang server produksi. |
| Performa, koneksi dan offline | Belum diukur lengkap | Release bergantung pada UI server. Belum ada pengukuran perangkat lambat dan kondisi jaringan buruk pada sesi ini. |
| Audio | Ditunda atas arahan pengguna | Tidak dimasukkan ke penilaian kualitas final. |
| Pengelolaan versi dan rilis | 4/10 | git ls-files menghasilkan 0 berkas pada checkout lokal. Berkas proyek belum menjadi riwayat Git yang dapat dilacak di repositori ini. Isi remote belum diverifikasi ulang. |

Pengalaman aplikasi secara keseluruhan berada sekitar 7,5/10 pada sampel audit. Kesiapan operasional komersial diperkirakan sekitar 6/10 karena pembayaran, pengelolaan versi dan penerimaan perangkat fisik masih menjadi celah. Skor merupakan penilaian auditor, bukan hasil metrik kepuasan yang dikumpulkan dari pengguna.

Prioritas menuju operasi produksi adalah memasukkan sumber yang sudah disaring dari rahasia ke version control, menuntaskan pemilihan paket dan transaksi sandbox, menguji pemulihan akun/progres pada APK, serta mengukur kinerja dan pemulihan koneksi. Audio mengikuti prioritas terakhir yang ditetapkan pengguna.


## Perbaikan dari dua skor terendah

### Pengelolaan versi

Snapshot Git pertama b8b66af mencatat 4.910 berkas sumber dan aset. .gitignore diperluas agar folder bukti audit, keluaran, runtime sementara, data SQLite, arsip distribusi serta berkas kredensial tetap lokal. README diperbarui untuk arsitektur dan jalur preview saat ini.

Pemindaian kandidat sumber tidak menemukan pola private key atau token penyedia yang diperiksa. Ini pemeriksaan pola, bukan jaminan bahwa seluruh bentuk rahasia telah terdeteksi. Snapshot belum dikirim ke remote, sehingga backup di luar perangkat belum diselesaikan.

### Alur pembayaran

- Android menyediakan katalog penawaran serta fase harga yang dikembalikan Google Play.
- Orang tua memilih base plan dan offer token secara eksplisit. Tidak ada pilihan default.
- Native bridge menanyakan ulang produk dan memvalidasi base plan serta token yang dipilih sebelum membuka konfirmasi Play.
- Harga, periode gratis yang memenuhi syarat, periode tagihan dan sifat perpanjangan berasal dari fase harga penawaran.
- Onboarding pada bridge baru mengarahkan peninjauan paket ke area orang tua.
- Status pending, batal, penawaran berubah, restore kosong dan kegagalan pemulihan memiliki pesan yang dapat ditindaklanjuti.
- Akun Premium aktif menampilkan pengelolaan dan pemulihan, tanpa formulir pembelian tambahan.
- Token tetap diverifikasi backend dengan pengikatan akun sebelum pengakuan pembelian.
- Upsert entitlement dibuat atomik agar pemulihan token Google lama yang kedaluwarsa tidak menimpa token berbeda yang masih aktif dan lebih baru. Pembaruan terhadap token yang sama tetap dapat mencabut status yang sudah tidak aktif.
- Build Closed Testing tetap mengikuti konfigurasi billing-disabled. Aktivasi layanan Google dan transaksi sungguhan belum dilakukan.

### Verifikasi

- Kompilasi compileDebugJavaWithJavac lulus menggunakan Billing Library lokal.
- 29 tes layanan, 6 tes kebijakan langganan dan 9 tes akses Premium lulus.
- Simulasi browser membuktikan pemilihan bulanan benar meski katalog dimulai dengan tahunan, pending tidak memberikan akses, pembatalan dapat dicoba ulang, restore kosong dijelaskan dan pengakuan dipanggil setelah verifikasi server.
- Panel pembayaran tidak menghasilkan violation pada aturan axe yang diuji; ini bukan sertifikasi seluruh alur.
- Simulasi menggunakan akun sintetis, bridge tiruan serta respons verifikasi lokal. Belum merupakan transaksi Google Play sandbox.

Bukti lokal berada pada billing-workflow.json, billing-a11y.json dan billing-plans.png dalam artifacts/audit-20261118.

Estimasi penilaian setelah perubahan lokal adalah 6,5/10 untuk pengelolaan versi/rilis dan 6,5/10 untuk implementasi alur pembayaran. Syarat menuju 8/10 tetap memerlukan backup remote yang diperiksa, uji ketiga paket Google Play dengan akun penguji berlisensi, serta uji pemulihan pada APK.


## Penyempurnaan teknis dan layout rilis

Area orang tua ditata ulang dengan font isi Andika, heading Fredoka, profil aktif dan ringkasan belajar di bagian atas. Pengaturan anak, backup, paket keluarga, privasi serta riwayat lama dikelompokkan dalam bagian lipat. Formulir memakai satu kolom di ponsel dan dua kolom bila ruang cukup. Profil bernama panjang dan label tombol tetap dapat membungkus.

Pengaturan yang berhasil disimpan tetap terbuka dan menampilkan konfirmasi di dekat formulir. Kegagalan simpan ditampilkan secara inline dan isian dipertahankan. Pengubahan data anak dan penghapusan tetap memakai pemeriksaan server yang sudah ada.

Tombol penawaran keluarga membuka bagian paket secara langsung sesudah konfirmasi orang tua. Alur pembayaran simulasi serta pemeriksaan aksesibilitas panel pembayaran tetap lulus setelah perubahan layout.

Di engine, area soal pada latihan ejaan, literasi dan suku kata dapat digulir pada layar pendek, sementara aksi bawah tetap terjangkau. Header dengan tombol laporan disesuaikan agar nama permainan tidak terpecah secara tidak wajar pada layar sempit.

Verifikasi akhir
- 169 tes unit engine, materi, reward, penyimpanan dan kebijakan akses lulus.
- 132 tampilan sampel diperiksa, yaitu 22 engine × 2 bahasa × 3 ukuran layar. Ukuran yang dipakai 320×640, 390×844 dan 1024×768. Tidak ditemukan error JavaScript, overflow horizontal, tombol terlihat yang lebih kecil dari ambang uji 44 CSS px, atau footer keluar viewport pada sampel akhir.
- Ke-66 tampilan sampel Inggris tidak menghasilkan kegagalan HTTP aset yang dipantau.
- Pemeriksaan Parents Area dengan axe tidak menemukan violation pada aturan yang dijalankan. Pemeriksaan manual TalkBack tetap belum dilakukan.
- Parents Area tidak overflow horizontal saat ukuran teks root diperbesar menjadi 200%.
- Simulasi penyimpanan sukses dan kegagalan jaringan membuktikan konfirmasi terlihat serta input tidak hilang.
- Pemilihan paket, pending, batal dan restore diuji ulang menggunakan bridge lokal sintetis. Ini bukan transaksi Google Play sandbox.

Bukti berada di artifacts/release-ux-20261118, termasuk after.json, after-id.json, parents-verification.json dan tangkapan layar parents-after.png. Sampel merupakan tampilan awal dari setiap engine, bukan seluruh soal dalam bank atau seluruh interaksi sampai selesai. Perubahan sesi ini belum menjadi APK/AAB baru atau deployment produksi.
