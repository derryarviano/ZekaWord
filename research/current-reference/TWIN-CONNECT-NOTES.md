# Twin Connect — catatan observasi

Diamati melalui HP Android pada 19 Oktober 2026. Referensi visual tersimpan pada 16-twins-open.png, 17-twins-game.png, dan 18-twins-trial.png. Catatan ini berasal dari tampilan dan interaksi, bukan source code internal.

## Yang terlihat
- Ada layar How to play dengan instruksi Match the pairs, demonstrasi tangan, dan tombol Play.
- Papan tutorial berisi 4 × 4 kotak. Contoh permainan yang teramati memakai papan 5 × 5.
- Setiap pasangan memiliki simbol yang sama dan warna yang sama. Contoh: mahkota, bintang, lonceng, hati, dan kunci. Identitas pasangan tidak bergantung pada warna saja.
- Pasangan dihubungkan melalui kotak-kotak papan. Jalurnya horizontal atau vertikal, dengan sudut siku-siku yang dibulatkan.
- Jalur bisa berbelok beberapa kali dan memiliki warna yang sama dengan pasangan.
- Kotak yang dilalui juga mendapat warna pasangan dengan intensitas lebih redup.
- Header menampilkan tombol keluar, label level, tombol bantuan, dan tiga segmen progres.
- Teramati perpindahan dari tampilan Level 2 ke Level 3 serta animasi bendera. Belum cukup bukti untuk menyimpulkan hubungan tepat antara satu jalur, satu soal, dan kenaikan level.
- Satu gesture bertahap dicoba melalui input komputer. Hasil layar berikutnya berubah, tetapi keberhasilan gesture itu sendiri tidak boleh disimpulkan tanpa bukti antara yang lebih rinci.

## Belum dipastikan
- Apakah seluruh kotak wajib terisi agar soal selesai.
- Aturan persilangan jalur, melewati endpoint pasangan lain, membatalkan jalur, dan respons saat salah.
- Toleransi sentuh dan batas keluar kotak.
- Cara menghitung progres, jumlah soal per level, hadiah, suara, dan penyimpanan progres.
- Apakah tap-tap merupakan alternatif drag.

## Arah adaptasi WOPH (rancangan, belum diimplementasikan)
- Pertahankan mekanik menghubungkan pasangan melalui jalur grid, bukan mengubahnya menjadi kartu memori biasa.
- Mulai dari 3 × 3 dan dua pasangan, lalu tingkatkan secara bertahap setelah uji dengan anak dan pendamping.
- Pasangan pemula: gambar identik. Lanjutan: huruf besar–kecil atau kata–gambar sesuai kesiapan membaca.
- Tutorial singkat tanpa kewajiban membaca, tombol contoh ulang, target sentuh besar, layout portrait.
- Identitas pasangan memakai gambar/huruf sekaligus warna. Respons kesalahan lembut, tanpa hukuman waktu.
- Pilihan tap endpoint sebagai alternatif drag dapat dirancang untuk aksesibilitas; ini usulan WOPH, bukan fitur referensi yang sudah teramati.

## Status sesi
Pengguna meminta mengakhiri sesi setelah memahami Twin Connect. Penelusuran Spelling dan implementasi engine permainan ditunda sampai pengguna kembali. Perubahan landing page (Tracing dan susunan Skill Booster) sudah selesai sebelumnya.

## Observasi langsung lanjutan — 20 Oktober 2026
Pengguna membuka Level 5. Board 5x5 dengan lima pasangan. Screenshot 20–26 tersimpan dalam folder ini.

### Eksperimen yang terkonfirmasi
1. 20 -> 21: swipe pada bintang atas ke bintang bawah membuat jalur vertikal. Sel jalur menjadi warna redup, endpoint tetap terang, garis menyambung di antaranya.
2. 21 -> 22: jalur hati ditarik melewati sel jalur bintang (bukan endpoint). Seluruh jalur bintang hilang, endpoint bintang tetap ada. Jalur baru boleh mengambil sel yang dilewati. Berarti persilangan bukan sekadar ditolak: pasangan lama harus disambung ulang.
3. 22 -> 23: kelima pasangan dihubungkan dengan jalur pendek yang hanya menggunakan sekitar 17 dari 25 sel. Papan berganti, segmen pertama penuh dan segmen kedua mulai, tetapi label tetap Level 5. Ini membuktikan seluruh kotak tidak wajib terisi pada contoh ini dan satu level berisi lebih dari satu papan.
4. 23 -> 24: mengetuk dua endpoint kunci sekolom tidak membuat jalur. Mode tap-tap WOPH merupakan bantuan tambahan, bukan fitur referensi yang sudah teramati.
5. 24 -> 25: kunci disambungkan lewat jalur vertikal, lalu diseret dari sel tengah ke kanan. Bagian awal jalur tetap, bagian setelah titik edit hilang, dan jalur dapat dibelokkan.
6. 25 -> 26: upaya meneruskan jalur kunci melewati endpoint lonceng tidak mengubah papan. Endpoint pasangan lain tetap tidak boleh dilewati.

### Pembaruan arah WOPH
Gunakan pasangan uppercase/lowercase, latar endpoint berwarna kuat per pasangan, jalur senada, sel kosong lebih gelap. Papan lebih dominan dan kontrol dipadatkan; tidak meniru ruang kosong besar pada layar referensi. Perpindahan papan otomatis setelah jeda singkat; contoh ulang tetap tersedia. Papan awal tiga pasangan dan lanjutan empat pasangan dengan solusi yang bisa memakai seluruh grid, tetapi completion hanya mensyaratkan seluruh pasangan tersambung sesuai observasi.

Catatan observasi di atas menggantikan ketidakpastian/dugaan aturan persilangan dan pengisian penuh pada bagian lama dokumen. Tidak mengklaim akses source code, penilaian suara, aturan semua level, atau algoritme internal LogicLike.


### Ukuran dan kesulitan — 20 Oktober 2026, lanjutan
Menyelesaikan dua papan sisa Level 5 dan satu papan awal Level 6 melalui ADB. Bukti 27–30 menunjukkan kondisi awal, penyelesaian papan kedua, papan ketiga, lalu masuk Level 6. Ketiganya tetap 5×5, lima pasangan. Papan ketiga Level 5 memerlukan belokan karena endpoint lain menghalangi jalur lurus; Level 6 awal memberi rute mahkota panjang dengan banyak belokan. Kesulitan tidak dapat dinilai dari ukuran kisi saja. Tidak mengklaim seluruh progresi level telah diteliti.

WOPH diubah menjadi tiga papan 5×5/lima pasangan dengan susunan jalur berdasarkan pola yang dicoba langsung, menggantikan latihan 3×3/4×4. Huruf 64% petak (sebelumnya 98%); petak berwarna tetap dipertahankan. Contoh jalur hanya melalui tombol bantuan. Pada viewport 390px, petak sekitar65px dengan jarak8px; kontrol navigasi tetap72px. Semua sel tidak wajib terisi, sesuai observasi referensi. Jalur solusi tersimpan hanya untuk validasi dan bantuan.
