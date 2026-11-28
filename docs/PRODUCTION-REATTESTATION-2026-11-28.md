# Atestasi ulang bukti rilis pertama — 28 November 2026

**Keputusan pemilik:** Derry Arviano Raditya (CEO Zeka Edu Studio) memilih atestasi ulang di chat pada 28 Nov 2026, bukan uji ulang fisik. Dicatat oleh Claude atas instruksi tersebut.

**Sifat atestasi:** ini **bukan** uji ulang. Uji pembelian, pemulihan, dan pembatalan langganan, sampel audio, serta pemindahan data satu perangkat **tidak diulang**. Bukti 25 Nov (`docs/PRODUCTION-ACCEPTANCE-2026-11-25.md`) diteruskan berdasarkan analisis diff.

## Alasan bukti diblokir

`artifacts/production-prep-20261125/first-public-acceptance.json` mengikat bukti ke hash 7 file sumber. Satu di antaranya, `app/app.js`, berubah karena perbaikan latihan bicara: commit `f031bb9` (penilaian toleran) dan `9bb15c0` (pengetatan).

## Analisis diff

| File terikat | Status |
|---|---|
| `android/.../BillingBridge.java` | tidak berubah |
| `prototype/premium-access.js` | tidak berubah |
| `backend/subscription_sync.py`, `backend/subscription_policy.py` | tidak berubah |
| `backend/tests/test_subscription_*.py` | tidak berubah |
| `app/app.js` | berubah: +8 / −5 baris, semuanya di `initializeSpeech()` dan handler hasil pengenal suara |

`git diff f031bb9~1 9bb15c0 -- app/app.js` tidak mengandung kata *billing*, *premium*, *purchase*, maupun alur langganan.

Perubahannya:
- Penilaian ucapan memakai `WophSpeechJudge`.
- Pilihan gambar muncul setelah 3 percobaan.
- Diam atau ucapan yang tidak terbaca diulang dulu.
- Memanggil `listen(language, target)`, dengan cadangan ke `listen(language)` untuk APK lama.

Bukti server `mode` tetap `word-recognized` / `picture-fallback`.

`app/app.js` versi ini sudah tayang di `https://woph.zeka.co.id` sejak 28 Nov (image `woph-account:speech-strict-20261128`).

## Perubahan catatan

Hash `app/app.js` di `first-public-acceptance.json` diganti:
- dari `2dd99bbf9ef8e05e9d6f3c51316047680ed6d618acbae4e48345203c06334fea`
- ke `4e46e5bc794365cbae6bcfb48b81727096594f4b50bf1d4996956277c32f0723`

Hash file terikat lainnya tidak diubah. Salinan sebelum perubahan disimpan terpisah.

## Risiko yang diterima pemilik

- Perubahan Java recognizer di v13 belum pernah dijalankan di perangkat fisik. Perubahannya: 5 alternatif, hasil parsial, biasing pada API 33+, jeda diam, dan overload `listen`.
- Billing tidak diuji ulang. Dasarnya hanya analisis diff di atas.
- Bila ada masalah setelah rilis, gunakan *halted rollout* di Play Console. `app.js` dapat dikembalikan dari server ke image `parent-audit-20261125` tanpa rilis APK.
