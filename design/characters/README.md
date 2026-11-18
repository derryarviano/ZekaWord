> **Pembaruan 31 Oktober 2026:** Wopi kini menggunakan konsep landak profesor kecil pilihan pemilik. Aset master tersimpan di `../mascot-comparison/profesi/wopi-profesor.png`, dan aset aplikasi di `../../prototype/assets/wopi-professor-v1.webp`. Nama panggilan tetap Wopi. Catatan di bawah mempertahankan riwayat desain sebelumnya; pilihan akhir ikon aplikasi masih menunggu pemilik.

> **Teman Wopi, eksplorasi baru:** Bipi adalah kelinci ungu, Mimo beruang mint, dan Lumi kucing kuning. Nama dan warna mengikuti karakter sebelumnya; pemetaan hewan merupakan usulan yang dapat disesuaikan. Sumber ada di `animal-companions/`; aset aplikasi memakai berkas `*-animal-v1.webp`. Versi karakter lama tetap disimpan.

# WOPH — keluarga karakter v0.1

**Nama terbaru maskot oranye: Wopi**, menggantikan Woyo sesuai keputusan pemilik. Lembar gambar historis masih bertuliskan WOYO dan nama berkasnya dipertahankan; label tersebut belum menjadi master identitas final. Prototipe terbaru memakai nama Wopi dan aset prototype/assets/wopi.png.

18 Oktober 2026. Pemilik memilih logo maskot oranye dan nama Woyo. Lembar konsep dibuat dengan built-in image_gen memakai `../woph-logo/07-challenger-mascot.png` sebagai referensi gaya dan identitas Woyo.

| Karakter | Berkas | Ciri | Usulan peran |
| --- | --- | --- | --- |
| Woyo | woyo-sheet-v1.png | Oranye, kepala lebar dua lobus dengan lekukan atas | Wajah merek dan pemandu utama |
| Bipi | bipi-sheet-v1.png | Ungu, kepala seperti tetesan dengan ujung melengkung | Permainan bunyi dan susun kata |
| Mimo | mimo-sheet-v1.png | Mint, kepala oval dengan tonjolan samping | Mendengar dan membedakan bunyi |
| Lumi | lumi-sheet-v1.png | Kuning, kepala bintang membulat | Cerita dan penemuan |

Seluruhnya memakai keluarga mata navy/putih krem, mulut sederhana, tangan dan kaki pendek, serta patch perut terang. Nama/peran tiga pendamping masih dapat disesuaikan. Semua karakter dapat hadir pada kedua bahasa; jangan mengunci karakter pada satu bahasa.

## Penggunaan antarmuka

- Ikon/splash: wajah Woyo sebagai identitas utama.
- Onboarding, beranda, peta: tubuh lengkap menyapa atau menunjuk tujuan berikutnya.
- Latihan: avatar atau setengah badan di luar area interaksi; diam saat anak menjawab.
- Feedback: ekspresi senang, ingin tahu, mendengarkan, atau menyemangati. Jangan tampilkan marah/mengejek untuk jawaban salah.
- Cerita: pose tubuh lengkap; hanya karakter yang diperlukan adegan.
- Area orang tua: elemen karakter kecil agar informasi dan tindakan tetap jelas.

Usulan produksi pertama: Woyo dan Bipi menjadi karakter aktif; Mimo/Lumi sebagai pendamping katalog/cerita sampai kebutuhan animasi jelas. Bukan keputusan membatasi permintaan aset: keempat lembar sudah tersedia.

## Status produksi

Lembar adalah konsep raster berlatar putih, bukan sprite transparan siap integrasi, rig animasi, atau master vektor. Pose depan/samping/belakang membantu membahas bentuk, tetapi proporsi dan shading belum sepenuhnya konsisten; misalnya Woyo memiliki tonjolan kecil pada tampak samping yang perlu diputuskan sebelum rig. Tampak samping dan ekspresi harus diseragamkan pada master berikutnya.

Sebelum integrasi: kunci proporsi/siluet/palet; buat master berlapis (kepala, tubuh, mata, alis, mulut, tangan/kaki); ekspor avatar dan pose transparan individual; uji ukuran avatar kecil dan kontras; buat idle/blink, wave, point, listen, think, encourage, celebrate. Status mendengarkan tidak berarti MVP merekam mikrofon: dapat berarti karakter sedang mengajak anak mendengarkan materi.

## Prompt yang dipakai

Prompt bersama: illustration-story character design sheet for original preschool WOPH app; supplied orange logo as shared style reference, no logo text; white background, clean flat vector-like forms, no 3D/textures/accessories; front standing pose, smaller side/back views, four head expressions (happy/curious/listening/encouraging), large wave pose; exact character name only; large head, small torso, mitten hands and stubby feet; consistent identity, animation-friendly, no existing mascot.

Variasi: Woyo mempertahankan kepala oranye dua lobus dari logo dengan tubuh oval/patch peach. Bipi ungu bertetesan asimetris dan patch lavender. Mimo mint beroval dengan tonjolan samping dan patch mint terang. Lumi kuning berkepala lima lobus bintang membulat dan patch krem. Ini ringkasan prompt produksi; hasil memiliki shading ringan meskipun prompt meminta flat sehingga belum diperlakukan sebagai master warna.
