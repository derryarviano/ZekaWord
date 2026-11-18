# Materi bilingual dan aset baru — 3 November 2026

Enam ilustrasi dibuat menggunakan **skill imagegen, built-in image_gen**. Master PNG transparan disimpan di `masters/`, WebP runtime 512 × 512 di `prototype/assets/words/`. Prompt berikut merupakan prompt final; tidak menggunakan CLI/API fallback.

## Prompt final

Banana:

> Create ONE production educational vocabulary illustration: one small bunch of two ripe yellow bananas, one slightly peeled to reveal the cream fruit. Premium warm semi-3D storybook toy style for WOPH preschool app ages 2–5, soft rounded volume, rich clean solid colors, subtle realistic shading, friendly and recognizable. Isolated centered subject fully visible with generous 12% padding on every side, real transparent background, no text, no letters, no face, no hands, no frame, no extra objects. Asset subject: banana.

Untuk lima aset lainnya, gunakan kalimat berikut dengan substitusi SUBJECT dan NAME yang tercantum:

> Create ONE production educational vocabulary illustration: SUBJECT. Premium warm semi-3D storybook toy style for WOPH preschool ages 2–5, soft rounded volume, rich clean colors, subtle shading, charming and instantly recognizable. Isolated centered subject fully visible with 12% transparent padding on all sides. Real transparent background. No text, no letters, no frame, no extra objects. Asset subject: NAME.

| NAME | SUBJECT |
| --- | --- |
| elephant | one friendly baby elephant, soft gray body, large ears, short curved trunk, full body |
| butterfly | one beautiful butterfly with symmetrical rounded orange and turquoise wings, simple clear antennae |
| tiger | one friendly baby tiger, orange fur, clear black stripes, sitting full body, realistic species features |
| lemon | one ripe yellow lemon with one green leaf, recognizable rounded oval lemon shape |
| puppy | one friendly golden puppy, floppy ears, sitting full body, no collar or clothing |

Wortel dan selada menggunakan kembali ilustrasi kontrol pet yang sudah ada, bukan dihitung sebagai dua gambar baru. Kontak gambar: `artifacts/materials-v2/new-art.png`.

## Audio

- Kolektor teks: `scripts/collect-material-audio.cjs`.
- Daftar teks dan fonem asli yang dibuat khusus untuk proyek: `audio-requests.json`.
- Generator lokal: `scripts/build-material-audio.py`, menggunakan Piper dan FFmpeg. Tidak mengirimkan data atau rekaman suara anak.
- Audio runtime: `prototype/assets/audio/narrator/learn-*.mp3`, indeks `expanded-manifest.json`.
- Efek drum original sintetis: `prototype/assets/audio/sfx/drum-dung-v1.mp3`.
- 1.689 kunci ucapan mengacu pada 1.658 berkas MP3 unik, sekitar 15,71 MiB. Ada 851 kunci Inggris dan 838 Indonesia; jumlah file berbeda karena teks dan pengulangan bunyi berbeda, bukan perbedaan fitur.
- 32 kata membaca per bahasa; masing-masing 69 potongan suara, dengan 27 kata dua suku kata dan 5 kata tiga suku kata. Potongan suara memakai fonem eksplisit, bukan membaca potongan ejaan Inggris sebagai kata Indonesia.

## Status suara untuk rilis

Suara ini merupakan kandidat preview, belum narator karakter final atau hasil tinjauan pendidik. Model Indonesia `id_ID-news_tts-medium` **belum disetujui untuk rilis komersial**: kartu checkpoint pembuatnya merujuk sumber data berlisensi CC BY-NC-SA 4.0. Kartu distribusi model saat ini mempunyai tautan dataset yang tidak konsisten; jangan menganggap label MIT pada repositori sebagai izin komersial untuk seluruh sumber suara.

- [Kartu checkpoint asli](https://huggingface.co/datasets/rhasspy/piper-checkpoints/blob/main/id/id_ID/news_tts/medium/MODEL_CARD)
- [Kartu model distribusi](https://huggingface.co/rhasspy/piper-voices/raw/main/id/id_ID/news_tts/medium/MODEL_CARD)

Sebelum rilis komersial, ganti kandidat Indonesia dengan rekaman/model yang hak penggunaan komersialnya jelas atau peroleh izin yang sesuai. Alur konten, gambar, soal, dan kontrol kedua bahasa tetap setara; penggantian suara dilakukan melalui generator dan manifest tanpa mengganti engine.
