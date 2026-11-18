# WOPH — everyday worlds and learning structure

29 October 2026. Owner-approved direction.

**Implementation update:** the eight formerly planned engine families now have playable pilots. See [curriculum and pilot status](LITERACY-PILOT-IMPLEMENTATION.md) and the [Cambridge book review](../research/curriculum/CAMBRIDGE-EARLY-REVIEW.md). This update supersedes older availability descriptions below. This document supersedes earlier space/dinosaur adventure proposals and English/Indonesian priority assumptions.

## Product direction

An English-first early literacy and speaking playground, with Indonesian as the second priority. Children choose directly from a rich home catalog or enter familiar thematic worlds. Parent reports are separate and gated. The design uses rounded semi-3D/3D toy illustrations, original Wopi, Fredoka headings, Andika learning text, large touch controls and a warm cream reading surface. Color differentiates choices; continuous motion, time pressure and competing effects do not drive engagement.

The current work builds the main structure, catalog, mission previews and a practice-recording foundation. It does not implement all proposed engines or all 72 themed lessons. English-first here does not mean every legacy authentication screen has already been localized.

## Home and navigation

1. WOPH logotype and gated parent access.
2. Learner identity/course language.
3. One suggested starter activity with 3D Wopi.
4. Large World / Game / Speak shortcuts.
5. Twelve everyday-world cards; every world remains visible through vertical scrolling.
6. Twelve literacy-engine cards with an explicit playable/preview distinction.
7. Speaking journey: word, phrase, sentence, connected sentences, retelling.
8. Supporting existing activities: Twin Connect, uppercase/lowercase, shapes and number order.

Children are not required to read menu labels: final content needs spoken labels and recognizable art. Device TTS is currently a provisional aid, not approved phonics audio. No leaderboard, loss of lives, countdown or forced microphone use.

## Everyday worlds

| World | People / profession | Everyday story |
|---|---|---|
| Little Market | Shopkeeper | Prepare a shopping bag and ask for familiar items. |
| Happy School | Teacher | Find a book, join an activity, ask for help. |
| A Day at the Zoo | Animal keeper | Find animals and describe their features. |
| Our Cozy Home | Family | Get ready and put familiar things away. |
| Growing Garden | Gardener | Plant, water and describe growth. |
| Friendly Farm | Farmer | Recognize animals and help with daily routines. |
| Little Kitchen | Cook | Follow a simple pretend cooking sequence. |
| Playtime Park | Friends / community helpers | Invite someone to play and describe actions. |
| Kindness Clinic | Doctor | Comfort a teddy and practice asking for help. |
| Friendly Fire Station | Firefighter | Prepare a team and name tools; no frightening emergency. |
| Fix-it Workshop | Mechanic | Repair a toy vehicle in a supported story. |
| Around Our Town | Bus driver | Board, describe destinations and find a stop. |

No dinosaurs or outer-space worlds. Undersea fantasy is outside this everyday-life scope. Digital safety can be contextualized in home/family stories later. Professions are introduced without gender stereotypes. Illustrations must distinguish pretend play from actions a child should attempt in real life.

## Reusable engines and content

Catalog IDs and world-to-engine assignments live in `prototype/learning-catalog.js`. Each of the 12 worlds currently contains six mission references. This yields 72 planned placements, not 72 completed unique lessons. All 12 engine families are reused across the worlds.

| Engine ID | Learning purpose | Current state |
|---|---|---|
| letters | Letter recognition and letter–sound introduction | Starter uppercase/lowercase journeys and Twin Connect available. |
| blending | Join sounds into a word | Planned. |
| spelling | Segment/build words | Starter spelling available; no complete curriculum. |
| tracing | Prewriting and guided letter formation | Starter paths available. |
| reader | Decode short controlled texts | Planned. |
| speech | Listen, attempt and eventually receive speech feedback | Starter listen/repeat and picture matching only. |
| sound-hunt | Initial/final sound awareness | Planned. |
| syllables | Identify syllable beats | Planned. |
| transform | Change sounds/letters to form a new word | Planned. |
| sentences | Construct and understand short sentences | Planned. |
| comprehension | Understand and sequence stories | Planned. |
| my-book | Create/retell a small personal story | Planned. |

Thematic vocabulary previews are oral-language examples, not a decodable reading syllabus. For example, giraffe may be introduced orally well before its spelling is taught. Content production must separate receptive vocabulary, speaking targets, grapheme/phoneme prerequisites and reading text. English and Indonesian have independent sequences and evidence.

Proposed lesson schema: stable lesson ID, engine ID/version, world ID, course locale, UI locale, target skill IDs, prerequisites, vocabulary/audio/image references, acceptable answers, help ladder, content version and assessment eligibility. A world changes context and vocabulary, not the meaning of a skill result. Reuse must include new examples to observe transfer, rather than replaying an identical answer in another scene.

## Speaking progression

| Stage | Example | Intended evidence |
|---|---|---|
| A word | apple | Attempts a familiar word; model/replay available. |
| A meaningful phrase | a red apple | Combines meaningful words, initially with pictures. |
| A sentence | I want an apple. | Uses a sentence for a communicative purpose. |
| Connected sentences | I have an apple. It is red. I like it. | Connects two or three ideas with decreasing support. |
| Retelling | First… Then… Finally… | Retells a familiar event and answers a simple follow-up. |

These are learning stages, not an age-based promise or a fluency certificate. Younger children can participate by listening, pointing and joint play. Listening comprehension, vocabulary, speech intelligibility, sentence construction, spontaneous use and support needed are distinct dimensions. Time in app and completed levels do not establish speaking fluency.

Mic practice must remain optional. Provide model → supported attempt → independent attempt → use in another familiar scene. Distinguish no usable audio, uncertain recognition, recognizable target and feedback-worthy mismatch. Standard transcript confidence cannot serve as pronunciation accuracy. Cloud scoring and its child-specific calibration remain future work; do not send voice to a service without the parent flow and data policy. Do not penalize a child for a noisy recording or infer a speech disorder.

## Parent notebook and evidence

Implemented foundation: local records for activities launched from the new home catalog, segregated by profile ID and course locale. Record started/stopped/completed activity, active milliseconds and explicit help requests. Foreground time is counted in intervals up to five seconds, stops when hidden, and expires after 45 seconds without interaction. This is an engagement estimate, not measured attention. Summary-screen time does not inflate practice. Records are capped at the latest 500 sessions. Cloud sync, long-term history and old backend mission aggregation remain pending.

The UI currently reports today's active practice, completed sessions and observed practice areas. It explicitly states that skill mastery, pronunciation and connected speech are not assessed. The anonymous preview log is development/test data. Empty profiles display an honest empty state.

Future proficiency reports require assessment events with: target, first independent answer, corrections, hints, attempts, valid-audio status, scorer/model version, confidence and transfer to unseen items. Suggested parent-facing stages: not observed → exploring with help → sometimes independent → consistent across different examples. Thresholds must be validated with educators and family testing; do not invent percentages now.

Future reports: daily/weekly active time, activity breakdown, independent vs supported responses, specific words/skills practised, repeated patterns needing help and a short suggested offline family activity. Separate listening, decoding, spelling, writing, vocabulary and speaking. Report uncertainty and missing data. Parent deletion must also clear the corresponding local practice records on the current device.

## Build order

1. This structure and visual review: home, everyday worlds, engine directory, speaking path, parent notebook.
2. One full real-world unit: curated audio, engine runner, evidence events, return/resume, offline assets.
3. Sound awareness, blending and spelling content; independent-answer checks.
4. Controlled stories, sentence construction and fading handwriting support.
5. Optional English speech pilot tested against human judgments for the target ages; Indonesian assessed separately.
6. Cross-world reuse, parent proficiency reporting and content expansion after evidence review.
7. Device QA, child/parent usability testing, purchases/privacy/SDK review and Google Play submission preparation.

All new world images and the selected Wopi rendering are stored locally with imagegen prompts. These are raster 3D-style assets; there is no real-time 3D renderer or rigged character animation in this foundation.

## Saved art and prompts

Created with the built-in imagegen tool. Selected masters are PNG; non-destructive WebP delivery versions preserve the art and transparency.

- [World assets and exact prompt set](../prototype/assets/worlds/IMAGEGEN-PROMPTS.md): twelve dioramas in that directory.
- [Engine assets and exact prompt set](../prototype/assets/engine-icons/IMAGEGEN-PROMPTS.md): eight illustrations in that directory.
- [Wopi 3D reference and exact prompt](../prototype/assets/worlds/WOPI-3D-PROMPT.md): `prototype/assets/wopi-3d-v1.png` and `.webp`.
- [Review evidence](../artifacts/everyday-worlds/QA.md): screenshots and verification limits.
