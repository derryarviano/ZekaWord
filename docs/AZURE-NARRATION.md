# Azure Speech narration for WOPH

Candidate voices: en-US-JennyNeural and id-ID-GadisNeural. Separate voices are intentional: each language needs its own fluent listening review. Rate -10%, pitch +3% are provisional. Do not claim these auditions are approved or that the voice is a child actor.

Official sources:
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech
- https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support?tabs=text-to-speech

## Setup
Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION in the build terminal environment, using the Speech resource in your Azure account. Never paste the key in chat or commit it. The .env.example file documents names but is not loaded automatically. The build does not need or accept child audio, names, or microphone data.

Run scripts/build-azure-narration.py --dry-run to validate the authored script without network calls. Run scripts/build-azure-narration.py with credentials to synthesize the 36 initial clips. Existing hashed clips are reused; manifest is replaced only after the entire build succeeds. Generation uses Azure credits in your account.

Source: design/azure-narration-script.json. Extend authored content here after review; do not insert user or child text. Output: prototype/assets/audio/narrator/*.mp3 plus manifest.json. Both local app and prototype serve these assets. No Azure credential is sent to browsers or Android. Playback prioritizes available exact-text clips, then falls back to device narration. Back/close cancels playback through the shared narrator path.

Current status: integration installed, dry-run36 clips passes; Azure credentials absent in the current environment. No Azure audio generated and manifest remains empty. Device fallback is still audible. Full curriculum/audio coverage, fluent listening review, native Android audio interruption and actual generated MP3 playback remain unverified until credentials and recordings are available.

Phonemes are not derived from letter-name TTS. Phonics requires separate educator review. These initial clips cover vocabulary, numbers, a tracing instruction and character audition phrases; they do not cover every dynamic story/instruction.
