# WOPH — tindak lanjut audit preview, 31 Oktober 2026

## Selesai di kode sumber
- Mengganti pasangan kata-gambar H bahasa Indonesia ke helm proyek dan R bahasa Inggris ke rabbit, dengan dua gambar baru; berlaku untuk perjalanan uppercase dan lowercase.
- Mengganti 12 papan Number Hop dengan susunan berbeda dan jumlah 3–5 angka; ini masih memerlukan uji kesesuaian tingkat kesulitan dengan anak.
- Narator menunggu indeks rekaman lokal (maksimum 1,5 detik) sebelum memilih rekaman atau suara perangkat; pembatalan/perpindahan membatalkan antrean. Kesalahan pemutaran ditangani sebagai audio unavailable, bukan klaim sukses.
- Menambah lima rekaman kata utuh Inggris Piper untuk preview; total 56 rekaman, tetap pilihan orang tua dan belum disetujui sebagai audio final/fonem. Bahasa Indonesia tetap bergantung pada suara perangkat.
- Preview mandiri sekarang mendukung beberapa profil anak lokal lewat area orang tua. Identitas local-preview tetap dipertahankan agar riwayat sebelumnya tidak berpindah atau hilang; catatan profil lain disimpan terpisah di perangkat. Profil ini bukan akun online dan belum sinkron antarperangkat. Penghapusan profil lokal belum tersedia.

## Pemeriksaan
- Pengujian JavaScript 26 berkas lulus pada saat audit (termasuk isolasi profil dan antrean suara).
- Ke-16 layar awal aktivitas terbuka dalam kedua bahasa di browser. Satu papan Number Hop diselesaikan sampai transisi tracing. Ini bukan uji semua soal sampai akhir.
- HP tidak terdeteksi melalui ADB, sehingga APK, kualitas suara melalui speaker HP, interaksi sentuh, ukuran layar, serta pembatas waktu belum diuji dalam sesi ini.
- Tidak ada APK atau AAB baru yang dibangun; APK preview sebelumnya tidak berisi perubahan ini.

## Masih perlu diselesaikan
- Ketersediaan dan kualitas suara di Android, rekaman Bahasa Indonesia dan bunyi fonem yang ditinjau ahli.
- Uji seluruh aktivitas dari awal sampai akhir, perangkat kecil/tablet, offline, putar ulang, interupsi dan aksesibilitas.
- Kaji materi, variasi dan tingkat kesulitan dengan pendidik dan anak yang didampingi.
- Penghapusan profil lokal yang aman, pemulihan PIN, konfigurasi akun produksi HTTPS, verifikasi dan pemulihan email, serta penyelesaian kebijakan privasi/Play Console. Jangan kirim riwayat latihan ke server tanpa persetujuan baru.
- 3D hamster tetap ditunda; lihat research/hamster-observation.md.
