# Zeka123 audio comparison — 4 November 2026

Read-only inspection of F:\Projects\ZEKA123. No Zeka123 files or audio changed.

Verified source findings:
- tools/revoice_indonesian_questions.py uses edge_tts, id-ID-GadisNeural, rate -8%, pitch +0Hz. Versioned MP3 assets, SHA256 inventory, manifest references updated only after all 14 clips exist.
- tools/generate-english-grade1-audio.py uses edge_tts, en-US-AnaNeural, rate -5%, pitch +2Hz. This establishes those scripts, not provenance of every audio asset in Zeka123.
- flutter_app/lib/services/question_audio_player.dart serializes player operations, invalidates stale requests, stops on preference changes, retries decoder failure once with a fresh player, and uses bounded timeouts.
- WOPH already has recorded local playback, cancellation and fallback in prototype/audio-manager.js; Flutter Dart code cannot be copied directly into its JS/Android bridge.

Decision:
Adopt Zeka123's quality reference (fluent voices, conservative speed), pre-generated local assets and staged manifest publication. Audit WOPH cancellation/retry behavior against these player rules before altering it; preserve existing working cancellation.
Do not reuse Zeka123 question clips indiscriminately: WOPH scripts and curriculum differ. Phoneme sounds and syllable segmentation need separate listening review; spelling a letter name is not the same as its phoneme.

Distribution:
edge-tts is a third-party client of Microsoft's Edge online TTS service, not evidence of a paid Azure Speech account or commercial output permission. No commercial distribution grant for those exact outputs was found in the inspected generation scripts. Do not claim Zeka123 is infringing or cleared based on this inspection alone.
For WOPH distribution, retain the release rights gate until provider terms/permission or an independently licensed replacement is documented. Azure paid Speech with verified applicable rights or original contracted narration remain concrete routes. F5 Indonesian NC checkpoint is evaluation only.

Next audio work:
1. Export WOPH EN/ID scripts grouped as instructions, feedback, words, phonemes and syllables.
2. Match voice cadence to the Zeka123 reference, then audition a small representative bilingual set.
3. Choose documented distribution rights before bulk production; no external synthesis requests made in this audit.
4. Generate versioned assets, validate decoding/duration/manifest coverage, attach provenance hashes and listening approvals.
5. Verify packaged offline playback and cancellation on Android in both languages before release.

Reference: https://github.com/rany2/edge-tts
