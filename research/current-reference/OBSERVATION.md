# LogicLike — pengamatan layar langsung

19 Oktober 2026. Android tersambung; aplikasi aktif com.logicappkids/.MainActivity. Bukti: current-screen.png.

Layar yang diamati: onboarding pertanyaan usia, “What age is your child?”. Pilihan 2, 3, 4, 5, 6, 7, 8, dan 9+. Belum memilih jawaban atau membuka layar berikutnya.

Temuan visual: latar putih, teks tebal membulat berwarna navy/ungu, judul pertanyaan besar terpusat, kartu angka dengan garis abu sangat tipis dan radius besar. Grid tiga kolom pada dua baris pertama dan dua pilihan terpusat pada baris terakhir. Header merek kecil; progress bar tipis dengan maskot robot pada posisi progres. Kuning dan cyan menjadi aksen kecil. Ruang kosong di antara header dan pertanyaan sangat luas.

Implikasi WOPH: contoh yang kuat untuk onboarding orang tua dengan satu keputusan per layar dan hierarki jelas. Tidak menjadi bukti bahwa beranda atau layar permainan LogicLike memakai komposisi sama. Perilaku terpilih, transisi, animasi, dan navigasi lanjutan belum diamati.

## Layar lanjutan

Bukti 02-followup-screen.png: pertanyaan “Choose your child’s gender”, dua kartu Girl/Boy, tombol kembali di kiri dan Skip di kanan, serta maskot pada progress bar. Pengamatan ini tidak mencakup pertanyaan berikutnya. WOPH mengadaptasi pilihan Perempuan/Laki-laki sebagai opsional. Pertanyaan pengenalan huruf merupakan tambahan WOPH dari brief produk, bukan layar LogicLike yang sudah diverifikasi.

## Nama dan aktivitas favorit

03-next-screen.png: kolom nama/nama panggilan, Skip, dan Continue. Pengguna menetapkan urutan usia → jenis kelamin → nama. 04-next-screen.png: pertanyaan aktivitas yang disukai memakai nama anak, grid dua kolom, ilustrasi dan centang. Label yang terbaca penuh: Logic, Reading, Drawing, Puzzles, Story-driven games, Quests. Dua kartu lain hanya terlihat sebagian; labelnya belum diverifikasi. Implementasi WOPH menggunakan enam pilihan yang sudah terbaca, mendukung pilihan jamak serta Lewati. Pertanyaan pengenalan huruf yang sebelumnya ditambahkan telah diganti oleh nama dan aktivitas sesuai arahan pengguna.

## Pengenalan huruf — diamati, belum diimplementasikan

05-next-screen.png: “Does [nama anak] know letters?” dengan empat pilihan: Reading already; Recognizes most letters; Identifies some letters; Not familiar with letters yet. Tersedia Skip dan kembali. Pengguna meminta pengerjaan bertahap; pada tahap ini layar dicatat saja, tanpa menambah langkah WOPH sebelum instruksi selanjutnya.

## Urutan dikonfirmasi dan pertanyaan emosi

Pengguna mengonfirmasi: Usia → Jenis Kelamin → Nama → Aktivitas → Pengenalan Huruf → layar 06-next-screen.png. Layar 06 menanyakan pengenalan dan penyebutan emosi dengan tiga pilihan: sudah mudah; kadang butuh bantuan; masih belajar. Kembali dan Skip tersedia. Kedua pertanyaan telah dimasukkan setelah aktivitas dengan opsi dilewati dan penyimpanan sebagai jawaban orang tua, bukan hasil asesmen. Bahasa tetap berada sesudah rangkaian ini dalam implementasi yang sudah ada; belum menambah pertanyaan lain.

## Pembuka profil sebelum bermain (19 Oktober 2026)
Referensi 07-game-intro.png: latar kuning, kartu profil nama/usia/gender, tujuan dan minat, grafik kenaikan empat minggu, tombol Continue. Adaptasi WOPH: ringkasan pilihan aktual dan ilustrasi urutan huruf-bunyi-kata, tanpa klaim peningkatan terukur. Diletakkan setelah pertanyaan emosi, sebelum bahasa. Gerak masuk pendek dengan dukungan reduced motion. Pemeriksaan mobile 390x844: konten 895px untuk satu minat, tanpa overflow horizontal; tombol 72px. Tombol lanjut dan pemilihan bahasa berhasil menuju beranda.
