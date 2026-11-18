# Pemindahan proyek Zeka ke F

Permintaan user: pindahkan ZEKA123, ZEKA456, ZEKA Word dan ZEKA COMP dari
C:\Users\asus\Projects ke F:\Projects. Empat nama folder dipertahankan.

Metode:

1. Hentikan runtime proyek yang berpotensi menulis/mengunci folder. Runtime inspeksi browser
   di-reset; tidak menghentikan aplikasi pengguna atau proses lain secara sembarang.
2. Salin dengan Robocopy, termasuk berkas tersembunyi, metadata, ACL dan tautan dependensi;
   junction/symlink disalin sebagai tautan, bukan ditelusuri menjadi salinan berulang.
3. Bandingkan seluruh entry, jenis/ukuran dan target tautan; SHA-256 seluruh berkas biasa harus sama.
   Perubahan sumber selama pembandingan menggagalkan cutover.
4. Rename folder asal menjadi cadangan sementara pada drive C yang sama. Buat junction pada nama
   asal yang menunjuk ke folder F. Dengan begitu referensi absolut lama, environment Python dan
   dependensi pnpm tetap mempunyai jalur yang valid tanpa mengubah konfigurasi proyek secara massal.
5. Verifikasi cadangan terhadap tujuan lagi, kemudian hapus hanya cadangan lama yang telah lolos.
   Jalur cleanup dibatasi ke empat nama cadangan di parent asal; root reparse tidak boleh dibersihkan rekursif.

Proses dilakukan satu per satu. Usulan pemindahan kedua yang berjalan bersamaan ditolak automatic
approval review dan tidak dijalankan. Tidak melewati pemeriksaan tersebut; pekerjaan tetap berurutan.

Laporan hash dan log tersimpan di F:\Projects\.zeka-migration-20261103, dengan izin parent yang
diambil dari folder Projects asal. Tidak mengunggah source, kunci, database atau data keluarga ke layanan lain.
Model/cache global di profil Windows, Android SDK, Gradle dan instalasi Codex tidak termasuk pemindahan ini.

Folder lama pada C akan menjadi junction kecil, bukan salinan penuh kedua. Untuk pekerjaan baru,
gunakan F:\Projects\<nama proyek>. Jalur lama disediakan untuk kompatibilitas; jangan menghapus
isi jalur C dengan asumsi itu salinan lama, karena junction mengarah ke data yang sama di F.

Status dan ruang bebas akhir harus ditambahkan setelah proses dan pemeriksaan pascapemindahan selesai.
