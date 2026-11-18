# Rancangan alur kode Zeka Word dari referensi Giggle Academy

18 Oktober 2026. Ini rancangan independen berdasarkan UI dan perilaku yang diamati, bukan kode atau arsitektur internal Giggle Academy. Belum dipasangkan dengan stack repo ZekaWord dan belum merupakan keputusan fitur final.

## 1. Prinsip struktur

Pisahkan konten pelajaran, mesin aktivitas, pencatatan hasil dan lapisan hadiah. Contohnya empat kata warna bisa dipakai oleh pengenalan, memori, latihan memilih, cerita dan ulasan tanpa menduplikasi definisi kata di tiap layar.

```text
UI / Navigasi
  ├─ LearningMap → UnitSummary → LessonSession
  ├─ ExploreCatalog → StoryReader / AudioPlayer / ArtCanvas / Worksheet
  ├─ ProgressSummary
  └─ RewardWorld (opsional)

LessonSession
  → ContentRepository: muat unit + daftar aktivitas + kata + aset
  → AssetManager: pastikan aset siap / tampilkan pemulihan saat gagal
  → ActivityRegistry: pilih mesin aktivitas berdasarkan type
  → ActivityRunner: intro → instruksi → input → feedback → selesai
  → ResultRecorder: simpan percobaan dan hasil
  → ProgressService: perbarui kata, aktivitas, unit, posisi lanjut
  → RewardService: terapkan hadiah satu kali jika memenuhi kebijakan
  → NextActivity / LearningMap
```

Pemutar adegan dan permainan seperti runner membutuhkan logika tersendiri. Keduanya tetap mengembalikan format hasil yang sama agar peta belajar tidak bergantung pada detail permainan.

## 2. Model data minimum

| Entitas | Data inti | Mengapa diperlukan |
|---|---|---|
| Learner | id lokal, preferensi bahasa, avatar opsional | Mendukung tamu dan pemisahan progres pengguna |
| Course | id, bahasa sasaran, daftar level | Kurikulum dapat berubah tanpa mengubah layar |
| Level | id, tujuan, urutan unit, prasyarat | Menyusun perjalanan dan penguncian |
| Unit | id, tema, targetWordIds, activityIds, tujuan | Menyatukan latihan pada sasaran belajar |
| Word | id stabil, teks per bahasa, gambar, audio, tag | Konten dipakai ulang lintas modul |
| Activity | id, type, versi, target, config, completionPolicy | Satu mesin aktivitas menerima banyak materi |
| Attempt | learnerId, sessionId, activityId, itemId, response, outcome, timestamp | Jawaban salah dan percobaan ulang tidak hilang |
| ActivityProgress | status, bestResult, completedAt, resumeState | Mendukung lanjutkan dan pengulangan |
| WordProgress | paparan, hasil per keterampilan, lastSeen, nextReviewAt | Selesai menonton tidak disamakan dengan menguasai kata |
| RewardTransaction | id unik, sumber, jumlah, waktu | Mencegah hadiah ganda saat retry/sinkronisasi |
| Story | id, level/tema, halaman, targetWordIds | Pembaca cerita independen dari jumlah cerita |
| StoryPage | gambar, teks, audio, urutan | Mendukung manual, otomatis dan posisi terakhir |
| Asset | id, jenis, lokasi, versi, ukuran, hash, status unduh | Dukungan offline dan pembaruan konten |

Inventaris barang, sesi sosial dan leaderboard ditambahkan hanya bila fitur itu dipilih. Jangan menjadikan semuanya syarat untuk membangun siklus belajar pertama.

Contoh kontrak aktivitas ilustratif:

```json
{
  "id": "colors-memory-01",
  "type": "memory_pairs",
  "contentVersion": 1,
  "targetWordIds": ["green", "blue", "red", "yellow"],
  "config": {"pairCount": 4, "showWord": true, "playWordAudio": true},
  "completionPolicy": {"allPairsMatched": true}
}
```

Ini contoh skema Zeka Word, bukan data yang diekstrak dari aplikasi referensi.

## 3. Alur tiap mesin aktivitas

| Mesin | Alur yang perlu dikodekan | Status akhir |
|---|---|---|
| Pengenalan gambar/kata | tampilkan item → contoh/panduan → ketuk → respons visual/audio → item berikutnya | Semua item dikenalkan; belum otomatis berarti dikuasai |
| Cek kecocokan | gambar + kata → pilih cocok/tidak → nilai → bantuan atau lanjut | Hasil per soal dan jumlah percobaan |
| Memori | acak kartu → buka kartu pertama → pembanding → cocok tetap terbuka / salah kembali → ulang | Seluruh pasangan ditemukan |
| Pilih/mewarnai | adegan → prompt target → pilihan warna → umpan balik → kuas/kanvas → lanjut | Hasil pilihan dan penyelesaian langkah |
| Menelusuri huruf | demonstrasi → titik/lintasan → sentuhan/drag → cek urutan/toleransi → feedback | Lintasan selesai dengan metadata bantuan |
| Mengucapkan kata | contoh audio → listening → suara terdeteksi / timeout → evaluasi bila tersedia → feedback → ulang/lanjut | Pisahkan keberanian mencoba dari skor pelafalan |
| Ulasan bergaya game | pilih karakter/kendaraan → permainan → checkpoint soal → hasil belajar → ringkasan | Skor permainan dan hasil soal disimpan terpisah |

Mesin suara harus memiliki jalur saat mikrofon ditolak, tidak ada suara, jaringan lambat atau evaluasi tidak tersedia. Jangan memberikan label salah pada anak hanya karena layanan gagal.

## 4. State sesi

```text
loading → intro → instruction → awaiting_input → evaluating → feedback
                                                     ├→ retry
                                                     ├→ next_item
                                                     └→ completed → persist → next_activity / home

Setiap state aktif → paused → resume / exit
loading/evaluating → recoverable_error → retry / return
```

Input selama transisi animasi perlu dibatasi; selama audit, ketukan beruntun terlalu cepat tidak selalu menghasilkan langkah yang dimaksud. Audio contoh, animasi petunjuk dan penerimaan input perlu dikoordinasikan oleh sesi.

## 5. Jalur kode cerita: cukup satu reader untuk banyak buku

1. Katalog memfilter metadata buku berdasarkan tema/level.
2. Pilihan buku memuat manifest halaman dan memeriksa aset.
3. Reader menyimpan `pageIndex`, mode manual/otomatis dan status pemutaran.
4. Manual: tombol halaman menghentikan audio lama lalu menampilkan halaman baru.
5. Otomatis: selesainya audio memicu halaman berikutnya sesuai kebijakan.
6. Mode rekam menggunakan izin mikrofon serta file rekaman terpisah dari audio bawaan.
7. Keluar menyimpan posisi dan melepaskan audio/mikrofon.
8. Selesai mencatat progres baca; latihan pemahaman dapat menjadi aktivitas terpisah.

Kontrol Baca/Rekam/Auto terlihat langsung. Detail pengelolaan aset dan penyimpanan di atas adalah desain yang disarankan. Membaca semua buku tidak menambah pengetahuan penting mengenai kerangka reader ini.

## 6. Modul layanan bersama

- ContentRepository: data lokal/remote, validasi referensi aset dan versi konten.
- AudioCoordinator: contoh kata, narasi, musik dan rekaman tidak saling bertabrakan.
- ProgressRepository: penyimpanan lokal dahulu; migrasi akun dan antrean sinkronisasi jika diperlukan.
- ReviewScheduler: memilih kata untuk diulang berdasarkan hasil, bukan semata urutan layar.
- RewardService: hadiah dari completion event yang unik; pengulangan aktivitas tidak menduplikasi hadiah tanpa aturan eksplisit.
- DownloadManager: daftar paket, ukuran, status unduh, retry dan ketersediaan luring per modul.
- Localization: teks UI, teks belajar, audio dan bahasa instruksi sebagai dimensi berbeda.
- ScenarioRunner: adegan, aktor, giliran dialog, contoh ucapan, sorotan teks/audio, lanjut dan skip; dapat dimulai sebagai percakapan terarah tanpa AI generatif.
- CompanionSession (opsional): koordinasi input suara, transkrip, respons, konteks skenario dan lifecycle mikrofon. Bedakan pemutaran dialog yang sudah disiapkan dari percakapan bebas yang memerlukan layanan tambahan.

Nama layanan ini adalah pembagian tanggung jawab, bukan keharusan membuat microservice. Versi awal bisa berjalan dalam satu aplikasi dan satu basis data lokal.

## 7. Urutan implementasi untuk dibahas setelah referensi kedua

1. Tetapkan kemampuan sasaran, usia dan bahasa.
2. Tinjau kode repo ZekaWord sebelum memilih framework atau mengganti struktur yang sudah ada.
3. Bangun satu unit berisi data kata, pengenalan, memilih/mencocokkan, memori dan ulasan.
4. Tambahkan penyimpanan hasil per kata serta lanjutkan sesi.
5. Uji apakah anak memahami instruksi dan mengingat materi, lalu perluas konten.
6. Tambahkan reader cerita jika meningkatkan penerapan kosakata.
7. Nilai kebutuhan rekaman, pengenalan suara, offline, akun dan hadiah.
8. Putuskan dunia virtual, sosial, kompetisi dan tutor AI sebagai investasi terpisah.

Pemeriksaan yang bermakna saat implementasi: progres pulih setelah aplikasi ditutup; hadiah tidak ganda; jawaban salah masuk antrean ulasan; ganti halaman menghentikan audio sebelumnya; input saat animasi tidak merusak sesi; mikrofon ditolak tetap menyediakan jalan belajar; materi unduhan valid dapat dibuka luring.

## 8. Hal yang belum dapat diketahui dari UI

Framework/engine internal Giggle Academy, skema API, algoritme adaptasi, model evaluasi suara, penyimpanan backend, cara sinkronisasi, dan implementasi multiplayer belum diketahui. Tampilan serupa dapat dibangun dengan beberapa stack; jangan memilih teknologi hanya dari kemiripan screenshot.
