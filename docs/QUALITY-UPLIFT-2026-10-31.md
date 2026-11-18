# WOPH quality uplift — 31 October 2026

## Changes in this review

- Starter listening and picture-match sessions draw three activities from nine illustrated words, giving priority to words the current profile and language have not recently practised. The result records picture matching and help used; it is not a pronunciation score.
- Beginning-sound choices have a curated onset consistency check so there is only one matching answer. Syllable activities use explicitly authored segments. Supported blending offers nine English and seven Indonesian words and asks an adult to model phonemes; letter-name TTS is not a substitute for a phoneme.
- Little Reader offers five starter stories in each language. Four story scenes have original, compressed illustrations. A completed story answers a literal comprehension question; it does not establish independent reading mastery.
- Twin Connect has a separate guided, playable 3×3 example before its existing full puzzle. The example does not advance the real puzzle.
- Initial prompts are spoken automatically where appropriate, and word-based spelling feedback no longer presents spoken letter names as phoneme examples.
- A local optional Piper English voice trial supplies selected whole-word and instruction clips. It is off by default, can be sampled and enabled in the parent area, and falls back to the device voice for other content and Indonesian. This is a preview, not a reviewed production narrator. It does not collect child voice.
- Cached UI assets use updated version identifiers. No Android APK was built during this review.

## Verification and limitations

Automated checks cover curriculum data, round logic, audio fallback, isolated family accounts and child reports, randomized question rotation, story completion and guided play. Browser checks exercise narrow mobile layouts and tablet layout; they are not a substitute for real-device, child and parent testing.

An English fluent speaker and an early-years educator still need to review narration, spoken phonemes, vocabulary, age readiness and instructional progression; Indonesian narration needs equivalent review. Audio availability and latency vary across devices. Assessments are practice observations rather than validated measures of mastery or pronunciation.

The user has opted for practice history on the device and optional nickname without photographs on a shareable achievement card. Account data and local practice records have different storage boundaries; do not imply cross-device practice sync. No changes to these privacy choices should be made without asking.

The optional English preview uses the Piper `en_US-ljspeech-high` voice model. Its supplied model card is preserved in `PIPER-EN-US-LJSPEECH-MODEL-CARD.md`. The local model and runtime are development dependencies and are not checked into the repository; generated preview clips are included for evaluation. Review all relevant model, software, and asset terms before distribution.

## Review run

- 89 JavaScript checks and 20 backend checks passed.
- Browser checks completed 16 engine lifecycles, all ten starter stories, the eight added syllable words, the isolated two-profile family flow, and guided Twin Connect. The guided example leaves the actual puzzle untouched.
- At 320 × 640, all 72 English and Indonesian sentence activities showed their word choices within the available activity area. Twin Connect and welcome were also checked at 390 × 844 and 1024 × 768; 17 screens had no horizontal overflow in the theme check.
- Piper opt-in, local persistence, sample cancellation and fallback on a failed clip were checked. These checks confirm playback pathways, not voice quality or accurate phonemic modeling.

## Follow-up: early learning and play

- Story Detective now lets a child or grown-up hear each text choice without submitting it or adding an answer to the local practice record. The chosen answer remains a separate large button. A reread control is kept beside the hint.
- All 72 comprehension questions across the 12 everyday worlds were checked at 320 × 640 for visible controls and 72px touch height. The condensed layout retains the scene as a visual cue.
- Little Reader now has eight starter stories in each language, including six newly authored short stories. Existing story order and IDs are retained; these are shared-reading pilot content, not a validated reading curriculum.
- Syllable Beats responds to a tap with a short synthesized, low-volume tone where the device supports Web Audio, a visual marker, and an accessible count. Motion respects reduced-motion settings. Actual device audio and sensory suitability still need family testing.
- Sound Detective demonstrates matching beginnings rather than simply finding a named picture, and says the name of an incorrectly selected picture so a child can hear what they chose. No pronunciation score is inferred.
