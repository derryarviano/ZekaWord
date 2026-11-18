# WOPH audio — current status, 3 November 2026

The original October note describing no bundled audio is obsolete. Current narration includes
expanded-manifest.json, guide-manifest.json, manifest.json and piper-preview-manifest.json.
Expanded learning speech has 1,689 speech keys referencing 1,658 unique MP3s in both EN/ID.
This is preview narration, not a validated pronunciation assessment or final character voice.

Indonesian id_ID-news_tts-medium comes from a checkpoint with a noncommercial source restriction.
Do not distribute it commercially without clearance/replacement. English voices, guidance, user
BGM and sound effects also require per-file distribution/listening evidence before release.
Run scripts/audit-audio-rights.py for a current file/hash inventory. Release preflight validates
that ledger rather than trusting only a readiness checkbox. No audio removed by the audit.

BGM woph-home-bgm-v1.mp3 was user-supplied from CREATESONGBGM.mp3. It loops on Home after a gesture,
pauses for lessons/hidden tabs and has independent local volume. Drum dung is original synthetic
sound from scripts/build-material-audio.py. Neither replaces instruction or phonics narration.

Microsoft's current Azure product terms limit commercial prebuilt neural-voice output rights to
paid-tier customers; do not assume a free Azure resource grants commercial distribution rights.
A self-hosted candidate must be checked for model, dataset, speaker and output rights as well as
child-friendly fluent speech. No replacement model has been downloaded or recordings regenerated
by this release-preparation session.

Sources:
https://huggingface.co/datasets/rhasspy/piper-checkpoints/blob/main/id/id_ID/news_tts/medium/MODEL_CARD
https://www.microsoft.com/licensing/terms/en-US/product/MicrosoftAzure/all
