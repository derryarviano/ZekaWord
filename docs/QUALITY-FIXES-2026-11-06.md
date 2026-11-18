# Perbaikan kualitas — 6 November 2026
Sumber lokal saja, belum deploy atau APK.
- Spelling/cerita satu permukaan gulir, layout Spelling landscape menampilkan gambar/slot/bank bersamaan. Cerita diverifikasi1280x720 tanpa gulir internal.
- Perbaikan selector: dialog cerita bernama literacy-player, bukan lit-player.
- Judul Word Workshop/Bengkel Kata selaras kartu.
- Demonstrasi Twin Connect tambahan dihapus, bantuan bawaan tetap.
- Wortel saldo kurang menjelaskan kebutuhan mendapat2koin melalui permainan.
- Audio suku kata memiliki timeout15detik dan satu callback terminal agar kegagalan tidak mengunci busy selamanya.
- 165tes JS lulus sebelum patch timeout; syntax syllable/wardrobe lulus setelahnya. Perlu regression ulang timeout.
Belum selesai: audio unavailable pada browser tanpa voice/rekaman termuat; pendaftaran/backup/premium akun biasa; pengujian fisik dan anak; semua item wardrobe; semua ukuran layar; deployment. Jangan mengklaim setara kepuasan Khan Kids atau semua kekurangan selesai.

## Kelanjutan audio
-1714referensi expanded-manifest memiliki berkas lokal; guide20juga lengkap. Ini audit keberadaan berkas, bukan penilaian pelafalan.
-Pencocokan whole-word audio kini mencoba versi huruf kecil tanpa tanda baca pada expanded-manifest.
-NotAllowedError dari pemutaran klip diberi arahan sentuh, bukan dinyatakan audio hilang.
-Spelling onstart membersihkan pesan gagal tetapi tidak menimpa apresiasi ketika kata selesai.
-Uji browser ID: roda, sentuh gambar -> arahan mendengarkan; r/o/d/a -> progress1 dan Lanjut tersedia.
-165JS tes kembali lulus. Kualitas suara belum dinilai lewat mendengar langsung.
-Cache versi diperbarui pada kedua halaman masuk.

Backend: 96 tes lulus (70.692detik) setelah menjalankan ulang dengan akses Temp yang sesuai. Percobaan sandbox gagal PermissionError; bukan perbaikan kode backend. Belum uji transaksi Google Play atau akun keluarga langsung.
