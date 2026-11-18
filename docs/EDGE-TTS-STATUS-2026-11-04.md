# Edge TTS status check — 4 November 2026

## Technical result
Tested the same edge-tts 7.3.1 installation used by Zeka123, with en-US-AnaNeural (-5%, +2Hz) and id-ID-GadisNeural (-8%, +0Hz). Both generated new WOPH instruction samples successfully on their first attempt. Soundfile decoded both and the signal was non-silent. See artifacts/closed-testing/edge-service-check-20261104/report.json and MP3 samples. This is a point-in-time availability test, not an uptime guarantee or a pronunciation approval. No child/family text sent and no active app manifest changed.

## Licensing finding and correction
The library's principal license is LGPLv3, with MIT for srt_composer.py. The code is not labelled noncommercial-only. In issue #237 the maintainer says the proposed commercial movie-voiceover use should be fine, based on the maintainer's view about AI copyright. This is an informal maintainer statement, not a Microsoft service-output grant; copyright and service terms are separate issues. Do not describe Edge outputs as proven prohibited, or as commercially cleared solely from the library license.
Microsoft's Azure product terms explicitly grant paid-tier prebuilt neural TTS output commercial use. That clause is for the Azure TTS service; it does not establish Edge Read Aloud/edge-tts output rights. This audit has not located an explicit Microsoft commercial redistribution grant for that Edge route. Status for WOPH commercial distribution: unresolved, not automatically illegal/noncommercial.

## Next use
Edge can reproduce Zeka123's preview pipeline. Preserve generated samples as evaluation assets while reviewing source-provider terms/permission or choosing a documented distribution route. Phoneme/syllable scripts still require specialist review; do not submit spelling chunks to generic TTS and call them validated phonics. Existing selected human-narration release route is not silently replaced by this technical check.

Sources checked:
https://github.com/rany2/edge-tts
https://github.com/rany2/edge-tts/blob/master/LICENSE
https://github.com/rany2/edge-tts/issues/237
https://www.microsoft.com/licensing/terms/en-US/product/MicrosoftAzure/all
