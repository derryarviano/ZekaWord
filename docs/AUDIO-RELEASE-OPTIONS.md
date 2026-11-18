# Narration release options — research, not clearance

3 November 2026. No new paid service started, model downloaded, family audio transmitted or voice cloned.

1. Existing Piper Indonesian: NOT a commercial release candidate. Checkpoint source is NC even though
   repository software may have a permissive license. Current recordings remain preview assets.
2. Azure prebuilt neural voices: already prepared in source, but Microsoft's current Product Terms grant
   commercial output rights to paid-tier customers only. Need correct resource/subscription and explicit
   cost budget before generation. Do not describe free-tier outputs as commercially cleared.
3. Local Chatterbox Indonesian by grandhigh: author lists Apache-2.0 and names FLEURS (CC BY 4.0),
   Espeak-ID-5K (MIT), ind_famal (Apache-2.0). Promising candidate; requires independent review of the
   exact base model/dataset cards, speaker/output rights, hardware/disk requirements and audition. Model
   card alone does not establish all upstream rights. No dependency/model installation attempted here.
4. JALAK Indonesian: card says MIT, but its dataset viewer contains a commercially published novel's
   narration/text. Dataset labels alone are insufficient to establish voice/source permission. Not chosen.
5. Original human narration: commission a fluent adult narrator with written mobile-app distribution
   and editing rights. Original curriculum scripts already exported in design/materials-v2/audio-requests.json.
   Record words, instructions and phonemes separately, including both EN and ID. Avoid using a child's
   voice or any existing speaker's recording as a cloning prompt without explicit permission.

Decision: preserve current preview quality, block distribution of uncleared recordings, prepare a complete
hash/rights/listening inventory. Do not replace the Indonesian voice with a robotic fallback and call the
quality problem solved. A replacement still needs audible review by fluent EN/ID speakers and phonics review.

Evidence ledger format in config/audio-rights.json:
approvals["narrator/filename.mp3"] = {sha256, distributionApproved:true, listeningApproved:true,
licenseEvidence:"documented provider/license/contract reference"}. Any file change invalidates the approval.
Audit includes unused MP3s still present in a distribution folder; remove/exclude them from final packaging
only after the working manifests and runtime references have been verified. Do not delete preview masters.

Sources:
https://huggingface.co/datasets/rhasspy/piper-checkpoints/blob/main/id/id_ID/news_tts/medium/MODEL_CARD
https://www.microsoft.com/licensing/terms/en-US/product/MicrosoftAzure/all
https://huggingface.co/grandhigh/Chatterbox-TTS-Indonesian/raw/main/README.md
https://huggingface.co/datasets/grandhigh/SuaraGabungan-ID
https://huggingface.co/maiaid/jalak-storyteller-tts/blob/main/README.md
https://huggingface.co/datasets/X-lord/Dataset-Text-To-Speech-Indonesia
