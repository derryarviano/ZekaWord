# Audit UI/UX WOPH — 6 November 2026
## Ruang lingkup dan batas bukti
Pemeriksaan langsung layanan https://woph.zeka.co.id menggunakan profil sintetis Demo: pemilih profil, beranda, masuk Twin Connect, masuk Spelling, gerbang orang tua. Pemeriksaan sesi sebelumnya: Little Reader tiga halaman sampai jawaban benar; prototipe lokal: tracing, suku kata, My Pet. Tampilan browser yang diperiksa pada sesi ini 1280x720; bukan bukti layout HP. Tidak membuka password, tidak mendaftar akun, membeli, atau mengubah data keluarga. Perjalanan lengkap semua engine belum selesai. Jangan menyebut laporan ini sertifikasi kesiapan rilis.

Kode bukti: LIVE = terlihat layanan saat ini; LOCAL = prototipe berbeda; PRIOR = pengamatan sesi sebelumnya; REVIEW = usulan desain, belum cacat terverifikasi. P1 = mengganggu tugas inti; P2 = menambah kebingungan; P3 = penyempurnaan.

## Daftar temuan
| ID | Prioritas/bukti | Langkah dan temuan | Dampak | Perbaikan / kriteria penerimaan |
|---|---|---|---|---|
|01|P1 LIVE|Buka Word Workshop/Spelling: gambar dan enam slot banana terlihat, bank huruf berada di bawah area gulir internal.|Anak tidak melihat alat menjawab bersamaan dengan tugas.|Gambar, slot, bank terlihat bersamaan pada ukuran target; turunkan dekorasi/ruang vertikal sebelum mengecilkan target sentuh.|
|02|P1 PRIOR|Little Reader halaman kedua menampilkan scrollbar di panel cerita, footer tetap di luar.|Dua wilayah navigasi, kata dapat tersembunyi.|Satu alur gulir saja; idealnya seluruh kalimat dan gambar muat per halaman.|
|03|P1 PRIOR, perlu reproduksi|Bidang ilustrasi Little Reader tampak kosong pada tangkapan halaman pertama, muncul pada berikutnya.|Cerita kehilangan konteks visual sementara.|Reproduksi cold-load dan jaringan lambat; placeholder jelas, preload, fallback; jangan menyimpulkan aset hilang hanya dari satu tangkapan.|
|04|P2 LIVE|Twin Connect memiliki Show me di header dan Show me how di bawah progress.|Dua kontrol serupa bersaing dengan tugas.|Satu demonstrasi utama atau bedakan fungsi secara eksplisit; ikon dan nama konsisten.|
|05|P2 LIVE|Papan pertama Twin Connect sudah 5 pasang pada grid 5x5.|Beban pencarian dan jalur berpotensi tinggi untuk pemula 2–3.|Sediakan tingkat awal 2–3 pasang dan contoh satu pasangan; pertahankan tingkat sulit untuk anak siap. Validasi bersama anak.|
|06|P2 LIVE|Beranda memuat profil, slogan, judul, rekomendasi besar, tab, pet, banyak kategori, dunia, jalur suara.|Pilihan banyak tetapi jalur mulai kurang sederhana.|Pertahankan katalog; ringkas pembuka, satu rekomendasi jelas, kategori mudah dipindai; uji waktu menemukan kegiatan.|
|07|P2 LIVE|Latar A besar berada di belakang profil/judul; B besar mendominasi kanan pada layar lebar.|Dekorasi bersaing dengan informasi.|Zona dekorasi di tepi, pusat tenang, breakpoint portrait/landscape terpisah tanpa distorsi gambar.|
|08|P2 LIVE|Pemilih profil menampilkan pemberitahuan backup dan Restore progress bersama pilihan anak.|Urusan orang tua berada dalam keputusan anak.|Beri jalur orang tua terpisah dengan status backup singkat; jangan menghapus akses pemulihan.|
|09|P2 LIVE|Seluruh kartu pada akun reviewer berlabel Free.|Ini bukan bukti kegagalan premium: akun demo memiliki akses khusus.|Audit akun biasa gratis dan premium secara terpisah; label akses reviewer harus tidak menyesatkan saat QA.|
|10|P2 LIVE|Nama kartu Word Workshop membuka judul Spelling.|Perubahan nama menambah beban orientasi.|Nama kategori/kartu/judul/hasil konsisten atau tampilkan hubungan yang jelas.|
|11|P2 LIVE|Gerbang orang tua memerlukan password akun dan tidak menampilkan kontrol lihat password.|Potensi friksi mengetik pada HP.|Evaluasi lihat/sembunyikan dan pesan kesalahan yang membantu. Jangan mengganti proteksi hanya demi kenyamanan.|
|12|P2 LOCAL|Tracing huruf A kecil dibanding bidang latihan dan jalur sangat pucat.|Arah motorik kurang jelas.|Uji versi rilis; perbesar bentuk dan kontras jalur; panah tetap pada titik aktif.|
|13|P2 LOCAL|Suku kata dinonaktifkan selama audio diputar.|Jika audio gagal, kontrol bisa tampak macet; belum terverifikasi sebagai deadlock.|Status sedang mendengar, timeout yang aman, ulang audio dan pemulihan fokus.|
|14|P2 LOCAL|Wortel nonaktif saat koin 0; harga terlihat tetapi alasan tidak menjadi pesan utama.|Anak bisa menganggap tombol rusak.|Ikon koin kurang + arahan audio dan aksi menuju latihan; jangan meminta pembelian kepada anak.|
|15|P2 REVIEW|Banyak nama modul abstrak berbahasa dewasa.|Anak belum membaca tidak mendapat petunjuk aksi dari label.|Ikon menggambarkan tugas, preview gerak singkat saat pertama masuk, arahan suara; hindari animasi semua kartu sekaligus.|
|16|P2 REVIEW|Bank materi dan urutan kesulitan perlu dinilai terpisah dari jumlah soal.|Jumlah besar tidak menjamin progres belajar.|Petakan sasaran keterampilan, prasyarat, variasi, kesalahan umum; audit sampel bersama pendidik.|
|17|P3 LIVE/PRIOR|Gaya volumetrik menarik, tetapi modul menggunakan panel/radius/ruang berbeda.|Produk terasa sebagai kumpulan engine.|Template header/progress/task/help/footer bersama; pengecualian khusus papan permainan didokumentasikan.|
|18|P3 REVIEW|Hamster 2D bervolume cukup untuk kebutuhan saat ini.|3D penuh dapat menambah biaya tanpa menyelesaikan layout.|Pertahankan anchor tubuh, occlusion depan/belakang, shadow pakaian, registration animasi; audit setiap item saat dipakai, bukan thumbnail saja.|

## Hal baik yang harus dipertahankan
Wopi dan palet mudah dikenali; tombol utama bervolume jelas; gambar pilihan jawaban Little Reader; audio per kata; respons benar spesifik; gerbang orang tua; larangan memberi wortel ketika saldo kurang pada prototipe. Kualitas suara belum dinilai lewat mendengar langsung dalam audit ini.

## Pemeriksaan yang belum selesai
- Onboarding dari instalasi kosong: usia, nama, minat kosong, pertanyaan kemampuan, akun, email verifikasi, persetujuan, profil.
- Akun biasa maksimal3 profil, edit nama, ganti profil tanpa tercampur progres; restore lintas perangkat dan konflik backup.
- Seluruh engine: benar/salah, bantuan, keluar di tengah, ulang, hasil akhir, hadiah sekali, materi tidak berulang.
- Premium akun gratis/premium/kedaluwarsa, pembatalan dan restore pembelian; reviewer bukan sampel akun biasa.
- Semua item pet: layering, tas/telinga/pita/kacamata, makan drag, sikat berulang, tidur/bangun, latar tetap selama sesi.
- Audio EN/ID, fonem vs nama huruf, overlap/BGM, mute, jaringan putus; tidak memberi skor kualitas suara tanpa mendengar.
- HP320/360/390/430, tablet portrait/landscape, notch dan gesture, keyboard nyata, font membesar, reduced motion.
- Laporan orang tua: ketepatan durasi, arti kemahiran, percobaan dibantu vs mandiri; apresiasi share tanpa identitas default.
- Uji pendamping+anak2–3 dan4–5; catat waktu mulai, salah sentuh, permintaan bantuan, frustrasi, pilihan ulang. Belum ada bukti uji ini.

## Urutan pekerjaan
1 Samakan preview dengan layanan rilis dan beri label versi.
2 Hilangkan tugas dengan pilihan tersembunyi/scroll internal.
3 Pastikan loading gambar/audio punya pemulihan.
4 Satukan header, bantuan dan istilah.
5 Uji akun biasa dan semua jalur orang tua.
6 Uji motorik dan pemahaman anak pada perangkat sebelum menargetkan skor final.

Skor kerja sementara 6.5/10 untuk bagian yang diamati; bukan hasil rata-rata terukur seluruh aplikasi. Tidak ada peningkatan skor hanya karena laporan lebih panjang.

