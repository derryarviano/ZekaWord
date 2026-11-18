# WOPH — status nyata Play Console, 3 November 2026

Package ID: **com.zeka.woph**. Developer account 7595453870721816346 (Don Yaku Studio,
akun personal), app 4975460938045232629. Tidak ada AAB baru, peluncuran track, atau permohonan
produksi yang dilakukan. Zeka123 tidak diubah.

## Selesai dan dikonfirmasi dashboard: 6 dari 11

1. Iklan: tidak ada.
2. Rating konten: IARC tersimpan setelah user secara eksplisit menyetujui ketentuannya.
3. Aplikasi pemerintah: tidak.
4. Fitur keuangan: tidak ada layanan keuangan; koin latihan bukan uang tunai atau alat investasi.
5. Kesehatan: tidak ada fitur kesehatan/medis.
6. Kategori dan kontak: Game → Edukasi; admin@zeka.co.id. Tidak mengarang nomor telepon.

IARC mencatat referensi medis jarang karena kosakata `obat` memang ada dalam backend/seed.py;
tidak menyatakan penggunaan, promosi, alkohol, narkotika atau tembakau. Hasil ringkasan: ACB General
(Very Mild Themes), ESRB Everyone, PEGI 3, USK All Ages, IARC Generic 3+. Korea Selatan 12+ dan
Arab Saudi 7 juga ditampilkan; jangan menyebut semua wilayah mendapat satu rating yang sama.
Wilayah tersebut tidak ditambahkan pada sasaran awal. Tidak ada rating yang dijanjikan untuk usia
2 tahun; rating konten dan target perkembangan adalah dua hal berbeda.

Jawaban pembelian digital saat ini **Tidak**, sesuai kandidat uji yang menonaktifkan Billing.
Sebelum build yang menyediakan pembelian/subscription diunggah, ubah jawaban IARC dan deklarasi
lain yang terpengaruh. Tidak ada reward uang tunai, NFT atau paid loot box. Tidak ada chat antarpengguna,
berbagi lokasi, propaganda atau teknik kejahatan. Kartu apresiasi melalui share sheet orang tua
bukan sistem chat antarpengguna dalam WOPH; penilaian harus diperiksa ulang bila fitur sosial berubah.

## Listing: tersimpan sebagai draf, belum lengkap

- Teks Indonesia: WOPH: Kata & Fonik, deskripsi singkat dan lengkap.
- Teks en-US: WOPH: Words & Phonics, deskripsi singkat dan lengkap.
- Ikon pilihan user `design/app-icon-options/professor-wopi-v1/pilihan-wopi-buku-512.png`
  diunggah dan dipasang pada bahasa default. Ikon memperlihatkan Wopi landak dengan buku, latar oranye.
- Teks menjelaskan pembelian belum aktif dan backup produksi masih dipersiapkan; tidak menjanjikan
  layanan yang belum berjalan. Tinjau ulang teks untuk kandidat produksi sebenarnya.
- Default listing sudah diubah ke English (United States), dan Indonesia tetap tersedia. Kontrolnya
  berada di menu tiga titik pada bahasa terpilih dalam Kelola bahasa → Jadikan default → Terapkan.
- Gambar fitur 1024×500 baru sudah diunggah dan dipasang pada default Inggris, bersama ikon pilihan.
  Setelah perubahan default disimpan, aset dipasang pada entri Inggris dan dicek kembali melalui reload;
  hasil akhir satu ikon dan satu gambar fitur ditemukan pada default en-US.
- Screenshot kandidat final belum dipasang. Screenshot QA lokal tidak
  dianggap sebagai bukti APK/AAB final yang sudah diuji.

## Negara: tersimpan pada closed testing Alpha

Track 4699913104822799236. Sepuluh target dikonfirmasi dalam tabel:
Afrika Selatan, Amerika Serikat, Australia, Filipina, Indonesia, Inggris Raya, Irlandia, Kanada,
Selandia Baru dan Singapura. Baris Amerika Serikat menyebut mencakup tujuh lokasi.

Ini **bukan** pengaturan negara produksi: halaman produksi masih dikunci Google. Daftar yang sama
dicatat sebagai rencana produksi dan harus diterapkan ketika akses produksi tersedia. Tidak ada
perubahan lokasi penyimpanan data: izin yang berlaku tetap Indonesia saja.

Track Alpha belum memiliki rilis aktif atau tester opt-in. Dashboard meminta minimal 12 tester
yang terus ikut serta selama 14 hari sebelum permohonan akses produksi. Jangan menyamakan pemilihan
negara dengan peluncuran track atau dimulainya hitungan 14 hari.

## Lima tugas yang tersisa

| Tugas | Ketergantungan |
| --- | --- |
| Kebijakan privasi | URL HTTPS operasional, provider SMTP/hosting dan retensi/penghapusan yang terverifikasi |
| Detail login reviewer | Akun sintetis yang benar-benar dapat login dan mengakses fitur pada backend final; jangan memasukkan kredensial palsu |
| Audiens target | Console mewajibkan Detail login selesai terlebih dahulu; target yang disepakati Ages 5 & Under |
| Keamanan Data | Cocokkan build, backend, SMTP, backup dan layanan pihak ketiga nyata; jangan deklarasikan tidak mengumpulkan data |
| Listing lengkap | Gambar fitur, screenshot final, peninjauan bahasa default dan teks kandidat |

Halaman Langganan menampilkan belum ada langganan dan tombol **Upload APK baru**. Belum tersedia
alur membuat subscription dari halaman itu sebelum unggahan paket awal. Tidak ada produk/base plan
yang dibuat atau diaktifkan, tidak ada transaksi. Product ID yang direncanakan tetap woph_family,
six-months Rp30.000 dan annual Rp49.000 untuk harga Indonesia. Billing source/lifecycle, audio
komersial dan signing tetap penghambat kandidat; jangan mengunggah preview yang belum lolos.

## Bukti

- artifacts/closed-testing/console-dashboard-six-of-eleven.jpg
- artifacts/closed-testing/console-alpha-ten-countries.jpg
- artifacts/closed-testing/console-iarc-saved.jpg
- artifacts/closed-testing/console-store-settings-saved.jpg
- artifacts/closed-testing/console-listing-id-draft.jpg
- artifacts/closed-testing/console-subscriptions-await-upload.jpg
- artifacts/closed-testing/console-feature-english-saved.jpg

Pekerjaan ringan lanjutan telah diselesaikan: teks Console dua bahasa dirapikan dan dicadangkan ke
release/closed-testing/store-copy.json; panduan tester Indonesia/English, template laporan masalah,
dan rencana screenshot disiapkan. Gambar fitur dibuat melalui built-in imagegen dengan referensi
ikon yang disetujui user; master dan ekspor beserta prompt disimpan di store-assets/. Tidak mengirim
undangan, membuat reviewer palsu, menandai uji fisik lulus, atau mengaktifkan pembayaran.

Pemeriksaan otomatis sebelumnya berhenti karena batas penggunaan, bukan keputusan tindakan tidak
aman. Setelah user meminta lanjut, kendali browser kembali berfungsi dan pekerjaan dilanjutkan
melalui jalur yang sama; tidak ada upaya melewati pemeriksaan persetujuan.
