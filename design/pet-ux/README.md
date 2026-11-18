# My Pet: ilustrasi kontrol dan lingkungan

Dibuat melalui skill imagegen, 3 November 2026. Prompt disimpan di `prompts.json`.

- `masters/`: empat PNG kontrol transparan dan tiga PNG lingkungan asli.
- `prototype/assets/pet-2d/controls/`: WebP transparan 192 × 192 dengan padding.
- `prototype/assets/pet-2d/scenes/`: WebP lingkungan, lebar 1200 px.
- `english-guide-lines.json`: 71 teks petunjuk Inggris untuk Piper lokal.
- `scripts/build-child-guide-audio.py`: generator klip dan guide-manifest.json. Tidak mengirimkan data anak ke layanan luar.

Pemilihan lingkungan berada di pet-scenes.js dan dipanggil sekali dalam closure open wardrobe-player.js. Jangan memindahkan pemilihan acak ke render(), timer, atau event makanan/pakaian, karena itu akan mengganti latar saat anak masih bermain.

Seluruh pakaian, ekspresi, dan tubuh tetap memakai koordinat hamster yang sama. Lingkungan adalah lapisan belakang, tidak mengubah posisi frame ekspresi.
