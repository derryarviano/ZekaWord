# WOPH: product decisions and quality gates

30 October 2026. A qualitative competitor review and a correction of the current pilot; not a market-share study or proof of superiority.

## Evidence used

| Reference | Observed official description | Decision for WOPH |
| --- | --- | --- |
| [Lingokids: app sections, updated 2 October 2026](https://help.lingokids.com/hc/en-us/articles/9563170182801-What-sections-can-I-find) | Activities appear in grouped feeds; favorites and suggested play are easy to revisit; learning paths coexist with browsing. | Group 16 working activities into sounds/letters, words/stories, and hands/voice. Make a next activity easy to start. |
| [Khan Academy Kids: learning path and progress](https://khankids.zendesk.com/hc/en-us/articles/360041615571-How-does-the-learning-level-adjust-and-how-do-I-view-my-child-s-progress) | A Home play action leads into a learning path; Library offers direct choice; parents can inspect progress. | Give Home one clear suggested game, maintain free choice, and retain the gated parent notebook. Our suggestion is history-based browsing, not a validated adaptive placement algorithm. |
| [Duolingo ABC: scope and sequence](https://lit-lessons-cdn.duolingo.com/resources/duolingo_abc_scope_and_sequence_english.pdf) | Reading skills are organized into a sequence of lessons on a path. | Separate letter/sound readiness from spelling, connected text and retelling; do not equate finishing an activity with mastering reading. |

These sources inform product structure; they do not establish that WOPH has the same efficacy, scale or content quality. Current app layouts can vary by version and account. No competitor code or artwork was copied.

## Implemented decisions

1. **Child identity first:** visible nickname from the selected child profile. The local prototype can save an optional nickname behind the existing parent gate; the signed-in app continues to use its selected account profile. No additional cloud transmission was added.
2. **A clear start:** suggest a beginner activity, an unfinished activity, or an activity not yet completed. Show a next idea rather than claiming adaptive mastery. Nothing is locked behind this suggestion.
3. **A readable catalog:** all 16 existing activity entry points remain on Home, divided into three recognizable groups. Four familiar worlds appear first; a dedicated screen contains all 12 everyday worlds. Keep the speaking journey separate from diagnostic assessment.
4. **Effort souvenirs:** a first completion of each activity earns its sticker, including assisted practice. Replaying receives appreciation but does not duplicate that activity's sticker. The collection persists separately for each device profile and course language. Older completed local practices can import once. Leaving an unfinished activity earns no completion sticker. No points lost, countdowns, streak penalties, purchases or perfect-score requirement.
5. **Useful parent evidence:** retain active practice time, completions, assisted attempts and recorded question evidence. Stickers are souvenirs, not language proficiency or pronunciation grades. Local deletion of a profile also removes its souvenir collection.
6. **Proportional layout:** shared 8/12/16/24/32 spacing, bounded artwork, real grid columns for letter/picture pairs, safe word wrapping and action buttons of at least 72px. On short displays the question area can scroll while its actions remain reachable. Decorative or repeated helper text yields space to the actual question.
7. **A calm Home:** remove the unrelated girl/confetti artwork; retain Wopi as the guide and use color/depth to create interest. Avoid animation competing with phonics or instructions. Retain independent, quiet Home music and automatic silence during questions.

## Roadmap in priority order

### Before an external child pilot

- Educator review of the original bilingual items and their readiness labels, with a structured progression from listening and sound discrimination to blending/encoding and shared text.
- Reviewed human or approved phonics audio: distinguish letter names, phonemes, vocabulary and instructions. Confirm every picture means the intended word.
- Complete responsive and interaction QA across every lesson state; Android touch, accessibility, audio routing, interruption and low-memory checks on physical devices.
- Keep unpublished legacy vocabulary placeholders out of any claim of release-ready artwork. Finish and review their replacements before publishing that catalog.

### Before a Play Store release

- Verify actual account/progress behavior and explicitly identify device-local data; cloud recovery of pilot progress and stickers is not yet implemented.
- Finish parent authentication, subscription restoration and purchase tests, privacy/deletion paths and the store's current children/family requirements.
- Review offline behavior, asset caching, download size, startup time, crashes and small-screen performance on a defined set of Android devices.
- Validate speech features separately. Child speech recognition is not a trustworthy pronunciation score by default. Microphone assessment or external processing needs its own privacy decision, consent and accuracy evaluation before enabling it.

### After observed child/parent testing

- Adjust difficulty from actual, reviewed question evidence; provide parents control without claiming an untested adaptive algorithm.
- Add content only when it fills a specific readiness or everyday-language gap. Expand from words to phrases, supported sentences and retelling with measurable, age-appropriate objectives.
- Evaluate whether children can start the intended activity, recognize answer options, recover from mistakes and stop comfortably. Count these outcomes rather than maximizing session length.

## Release standard

No overlapping or clipped essential choices at supported sizes; every item answerable through its intended interaction; helpful retry and audio-failure states; honest progress labels; reviewed content/audio/art; clear parent controls; tested Android builds. Passing browser tests alone is not Play Store readiness or proof of educational effectiveness.
