# Arah konten WOPH — diskusi 19 Oktober 2026

Target utama portrait. Referensi beranda LogicLike pada research/current-reference/08-auth-reference.png; ambil hierarki profil, kartu utama, dan kelompok aktivitas, bukan semua materi atau asetnya.

## Usulan pengguna
- Speech booster: dengar, kosa kata, latihan mengucap bersama pendamping.
- Uppercase dan lowercase: kenal huruf besar/kecil dan pasangannya.
- Spelling: susun huruf dan temukan kata; untuk anak yang sudah siap.
- Twin connect: pasangan huruf besar/kecil, kata/gambar, atau bunyi/gambar.
- Figures/shape dan digits: usulan materi tambahan, belum menjadi cakupan implementasi game saat ini.
- Skill booster: hubungkan latihan dengan tempat yang telah dibahas (rumah, kebun, peternakan, kota).
- Adventure: beragam tema, tidak terbatas tata surya. Tema adalah konteks kegiatan bahasa, bukan aplikasi sains/teknologi terpisah.
- Tata surya: dengar dan kenali kata benda, pasangkan gambar, telusuri huruf, baca/tulis kata sesuai kesiapan.
- Keamanan digital: cerita konkret tentang meminta bantuan orang tua saat menemui hal membingungkan di layar. Tidak meminta anak memasukkan data atau sandi nyata. Contoh kosakata aman, bantu, safe. Perlu peninjauan materi sebelum rilis.

Daftar ini merupakan rancangan arah konten, bukan klaim semua modul sudah berfungsi. Pengelompokan dan cakupan tiap tema masih dapat dipilih bersama pengguna.

## Implementasi sesi ini
Beranda portrait ditata ulang dengan Wopi dan materi huruf/bunyi/kata. Formulir akun portrait, pemulihan kata sandi melalui SMTP ber-TLS, dan konfirmasi profil dari pilihan onboarding. Pemulihan tidak mengaku mengirim email jika konfigurasi SMTP belum tersedia. Tautan reset disimpan sebagai hash, berlaku 20 menit, sekali pakai, dan mencabut sesi lama setelah perubahan. SMTP dan domain publik harus dikonfigurasi untuk pengiriman nyata.

## Landing page dieksekusi
Tujuh kartu kategori, empat tempat Skill Booster, dan tiga tema Adventure tampil portrait. Kategori membuka ringkasan aktivitas dengan status pratinjau; CTA utama tetap membuka permainan huruf yang tersedia. Pemeriksaan 390x844: tidak ada overflow horizontal, semua gambar termuat, kartu terkecil 164x186px. Pemeriksaan visual kedua memperbaiki latar ungu sepanjang halaman. Pengujian layanan: 19 tes lulus, termasuk reset sekali pakai, pencabutan sesi lama, dan penolakan layanan email yang belum dikonfigurasi.

Pembaruan: Main & temukan kini delapan kartu dengan Spelling dan Tracing berdampingan. Skill Booster sesuai urutan Rumah, Sekolah, Kebun, Kota. Permintaan observasi soal referensi Spelling/Digits menunggu HP tersambung; pemeriksaan ADB belum menemukan perangkat, sehingga belum ada kesimpulan perilaku permainan referensi.
