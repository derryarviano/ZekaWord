# Peta level: layar dan struktur internal

18 Oktober 2026, Android 1.26.0 (96).

## Bukti layar

Saat permintaan masuk, tangkapan pertama masih latihan q (`12-level-map.png`; nama file tidak mencerminkan isi). Setelah tombol X diketuk, tertangkap transisi ke jalur (`13-exit-state.png`). Cuplikan berikutnya menampilkan peta dengan dekorasi restoran/pancake di atas, karakter beruang, dan jalur ke bawah (`14-path.png`). Pengguna juga sedang menavigasi HP sehingga perubahan posisi scroll tidak seluruhnya dapat diatribusikan ke input komputer.

Pola visual yang teramati dari `07-lesson-map.png`, `13-exit-state.png`, dan `14-path.png`:

- Jalur vertikal berkelok, dihubungkan titik-titik.
- Bentuk node membedakan aktivitas: lingkaran dan buku.
- Tahap terkunci tampil redup dengan gembok.
- Node biru dengan Duo menandai tahap yang tersedia pada sampel.
- Node kuning dengan centang dan buku berwarna muncul pada sampel transisi. Makna selesai merupakan interpretasi dari penanda visual, belum diverifikasi dari penyimpanan progres.
- Bagian dekoratif menggunakan bangunan/karakter sehingga perjalanan terasa berada di suatu tempat.
- Tombol kembali di kiri atas dan tombol ikon daftar di kanan atas. Fungsi tombol daftar belum diuji pada sesi ini.

## Apa yang terbaca dari kode terkompilasi

Identifier DEX berikut tersedia, bukan file source asli:

| Identifier | Makna yang didukung nama/struktur |
| --- | --- |
| `home.lessonpath.LessonPathFragment` | Komponen layar jalur pelajaran |
| `home.level.LevelDetailsFragment` | Komponen layar rincian level |
| `home.level.ui.LevelDetailView` | Komponen tampilan rincian level |
| `home.course.ui.BlimpOnBuildingView` | Komponen visual balon udara/bangunan |
| `home.bigkidslessonpath.BigKidsLessonPathFragment` | Varian layar jalur BigKids |
| `home.bigkidslessonpath.BigKidsLessonPathCardView` | Komponen kartu pada varian tersebut |
| `core.model.LevelId`, `course.model.BigKidsUnit` | Model identitas level dan unit varian BigKids |

Nama kelas mendukung pemisahan komponen, tetapi body metode, algoritme penataan jalur, status unlock, dan pemanggilan komponen belum didekompilasi. Jangan menyatakan varian BigKids sedang aktif hanya karena kelasnya ada.

## Hubungan data kurikulum

`assets/units.json` mengelompokkan unit melalui field `level`. `assets/lessons.json` menghubungkan aktivitas dengan `levelID`, `unitID`, dan ID materi. Distribusi isi paket:

| Level ID | Unit | Definisi pelajaran |
| --- | ---: | ---: |
| 1 | 8 | 75 |
| 2 | 8 | 78 |
| 3 | 9 | 87 |
| 4 | 5 | 38 |
| 5 | 9 | 70 |
| 6 | 9 | 64 |
| 7 | 9 | 78 |
| 8 | 14 | 73 |

Ini hitungan entri berkas bawaan, bukan jumlah node yang pasti digambar, urutan pelaksanaan runtime, atau progres pengguna. Data BigKids berada di berkas terpisah dan tidak termasuk tabel ini.

## Sketsa rancangan Zeka Word (bukan source Duolingo)

Model kita dapat memisahkan `Level -> Unit -> Lesson` dari catatan progres pengguna. Renderer menerima urutan node, jenis aktivitas, dan status; membuat jalur berkelok; lalu menggambar dekorasi per wilayah. Status usulan: locked, available, completed. Ketukan node tersedia membuka lessonID; hasil belajar memperbarui progres dan renderer. Aturan unlock harus dirancang sendiri dan dibuat eksplisit.

Pemisahan ini memungkinkan urutan kurikulum Bahasa Indonesia diubah tanpa menggambar ulang peta secara manual. Bentuk node dapat menjelaskan latihan/cerita/review, sedangkan maskot menuntun ke langkah berikutnya. Untuk anak kecil, buat satu tujuan berikutnya jelas dan jangan mengandalkan warna saja untuk status.
