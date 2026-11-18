# Beranda lama: penyederhanaan bagian atas

Keputusan pengguna: mempertahankan konsep beranda lama, tanpa navigasi bawah. Memakai pilihan B (tiga kolom) untuk koleksi kegiatan.

Perubahan:

- Header turun dari sekitar 16 px menjadi 30 px dari atas viewport pada browser. Padding mengikuti safe-area atas.
- Logo 100 × 48 px; tombol musik dan orang tua 48 × 48 px, dengan ilustrasi lebih kecil. Area sentuh tombol tetap mengikuti ukuran tombol.
- Profil tetap menampilkan nama anak dan Wopi. Keterangan bahasa serta slogan sambutan berulang dihapus.
- Sambutan menjadi “Let’s play!” / “Ayo bermain!”. Kartu rekomendasi dipadatkan menjadi sekitar 160 px dengan tombol utama setinggi 72 px dan Wopi di kanan.
- Shortcut dan My Pet dipadatkan. My Pet memakai gambar hamster, bukan ikon buku.
- Bagian kegiatan default B. Parameter ux-layout=a/c masih tersedia untuk perbandingan eksplisit; tidak ada navigasi bawah pada beranda utama.

Pemeriksaan browser: 320 × 740, 390 × 844, 1024 × 768 tanpa overflow horizontal. Pada 390 px, kartu kegiatan pertama berada di y=670 dan berakhir y=810, terlihat dalam layar 844 px. Tombol musik membuka pengaturan; tombol orang tua membuka gerbang PIN yang ada. Tidak mengubah PIN, volume, atau data profil saat pengujian.

Screenshot: artifacts/home-refined/home-390.png dan home-320.png. Pemeriksaan sintaks dan enam tes early-ux lulus. Belum membuat APK baru atau menguji revisi ini pada HP fisik.
