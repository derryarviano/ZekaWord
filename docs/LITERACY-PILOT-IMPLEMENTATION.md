# WOPH literacy pilot and Cambridge reference review

29 October 2026. This implementation update supersedes the earlier eight-preview status in the everyday-world plan. It is a local development pilot, not a completed/endorsed Cambridge course or a Google Play release candidate.

## Reference decision

The six owner-supplied books were identified from covers/title pages and reviewed through contents and representative exercises. See [the page-specific selection review](../research/curriculum/CAMBRIDGE-EARLY-REVIEW.md).

- Global English Learner's Book 1 / Workbook 1: main pool of suitable concepts, with simplification for pre-readers.
- Stage 2: selected short-vowel comparisons, school/home/community vocabulary and professions; writing load and advanced patterns deferred.
- Stage 3: selected oral instructions/cooperation only for the early route; formal grammar and extended writing deferred.
- Cambridge Early Years and Development Matters guide developmental readiness. Primary ESL is a continuation reference, not the expectation for every toddler. Indonesian has its own segmentation and wording.

All stories/questions and application assets are original WOPH material. Books, screenshots, access codes, publisher audio and proprietary question banks are not shipped in the application. Temporary reference renders/text stay ignored under tmp/pdfs.

## New playable pilot interactions

| Engine | Interaction and answer rule |
|---|---|
| Sound Detective | Hear a cue word, select a picture with the same initial sound, explicitly check. Wrong answers cannot advance. |
| Syllable Beats | Tap a toy drum, check the manually curated syllable count, reset and request segmented help. |
| Sound Slide | Ordered tap or real left-to-right drag, then select meaning. Skipping a step does not complete the trail. Adult sound modeling is explicitly required until reviewed phoneme recordings exist. |
| Word Transformer | Change precisely one highlighted letter to make the spoken target word; choices are distinct and checked. |
| Sentence Studio | Reconstruct a spoken sentence using independent word tokens; wrong-order selections are rejected, undo is supported. |
| Little Reader | Turn pages, optionally hear words, then answer a question grounded in the text. This is shared reading; phonics prerequisites/exception words are metadata, not a claim of independent mastery. |
| Story Detective | Original three-scene everyday story, then three literal questions. The story can be revisited and clues are recorded. |
| My Little Book | Choose a place, character and object, produce a three-sentence book, save locally and reopen the latest book for that profile/course. No voice recording or automated storytelling score. |

Existing Living Letters, Spelling, Tracing and Speech Booster starter interactions remain available. Supporting Twin Connect, Shapes, uppercase/lowercase and Number Hop are retained. World links to these older activities are labeled starter practice, as their words are shared foundations rather than a newly authored themed lesson.

## Content scope and validation

- literacy-content.js: original bilingual data, WOPH objective IDs, public framework references, readiness notes, keyed choices, explicit syllable divisions, reading-mode/prerequisite metadata and twelve everyday scenarios.
- literacy-core.js: ordered interaction state and answer validation; rendering is separate.
- literacy-player.js/.css: voice controls, narrative pages, contextual art, large controls and fixed footer with a scrollable content area.
- There are 82 starter round definitions across both languages, 315 contextual round placements through the eligible world missions, and 151 distinct content signatures under the documented counting method. Reused rounds are not advertised as 315 unique exercises. These counts exclude old starter-player questions.
- Every generated course has a pilot/needs-educator-and-audio-review status. WOPH IDs are not official Cambridge objective codes.
- No external pronunciation grading, phoneme TTS approximation, CEFR certification, age-based fluency guarantee or cloud child-audio transmission has been added.

## UI and evidence changes

Phosphor symbols keep a square aspect ratio, fixed dimensions and no flex shrinking. Back controls have rounded raised surfaces. A small static ribbon/confetti accent adds life to Home without continuous animation. Question pages use a short prompt, a focused illustration/word region and a clear answer area. Controls stay reachable in a fixed footer; long stories/word banks scroll inside the content region. Reduced-motion preferences are respected.

The parent notebook now groups practice across all engine families and records per-question correct/incorrect responses, explicit clues and objective IDs. It reports first responses without clues separately; neither completion nor a selected correct answer establishes reading independence, pronunciation accuracy or fluency. English and Indonesian records remain separate. Device-test records are explicitly labeled in the anonymous preview. Profile/account deletion also removes matching local books.

Text-to-speech uses device/browser voices, with a grown-up fallback when unavailable. The eight new players can call the existing Android local-TTS bridge; this was checked against the bridge signature but not verified on hardware. Curated phoneme recordings remain a release prerequisite.

## Verification

- 65 JS model/content/practice tests pass, including all eight new course families for both languages and every world context, unique keys/distractors, one-letter transformations, exact syllable divisions, blocked wrong answers, no skipped blending steps, ordered tokens, hints and deletion.
- 20 backend tests pass, including delivery of the new shared modules.
- Browser: all eight new English interactions completed to their summaries; all twelve Sentence Studio contexts completed; Sound Slide completed with an actual drag and with taps; Indonesian seven-word syllable course completed including a wrong answer/reset.
- My Little Book saved and reopened through its own UI.
- Legacy Spelling/Tracing/Speech launch and navigation checked after the icon change; SVG control symbols measured 28×28px. Their existing model tests remain passing.
- 390×844 and 320×740 layouts inspected. An overflowing footer was found and corrected with an anchored action region and compact secondary controls.
- Screenshots: artifacts/literacy-pilot. Real Android touch/audio, educator sign-off, child usability and production release validation remain outstanding.
