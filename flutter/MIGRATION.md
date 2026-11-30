# WOPH Flutter migration

This is an isolated native Dart implementation. The production web/Java release and backend remain unchanged. Android preview uses `com.zeka.woph.flutterpreview`; it must not replace the installed public app.

## Acceptance rules

- Preserve Wopi, logo, companion assets, English/Indonesian parity, Fredoka/Andika and current navigation. No child bottom navigation.
- Use the approved content verbatim with stable question IDs. Shuffle choices and rotate least-recently attempted questions without breaking story order.
- Preserve account/email verification/consent, maximum three children, premium policy and Google-verified subscription entitlement. No simulated purchases or locally granted premium.
- Preserve pet balances, owned/equipped clothes, naming and registered sprite alignment. Carrot costs two coins, brush and clothing are premium.
- Keep data and backend in the approved locations. No new analytics, ads, cloud microphone processing or third-party family data recipients.
- Public package remains `com.zeka.woph`. In-place upgrade requires a tested one-time WebView local-storage migration before production switching. Do not reset family data.

## Release gates still required

Native parity across every engine; account/verification/consent/reset; cloud restore; local-data import with idempotency; Google purchase/restore/expiry/cancel; accessibility and mobile/tablet screenshots; Android audio and microphone; screen-time limits; full final physical-device run. Flutter migration is not production-ready until these are verified.

Content is exported by `node scripts/export-flutter-content.cjs`. No `.env`, signing key, server credential or JavaScript runtime is part of its asset allowlist.

## Refinement checkpoint — 27 November 2026

- Source and runtime assets live on F:; the original workspace's Flutter directory is a junction to that source.
- 78 automated checks passed: domain/trace rules, engine opening in both languages, backup, auth focus, responsive layout and visual captures. Engine-opening checks do not prove every end-to-end answer flow.
- Fourteen widget renders cover seven screens at 412×915 and 1024×768. Eight responsive checks exercise English/Indonesian at text scales 1.0 and 1.6 on 360×780.
- Fixed language-selector overflow, enlarged text layout on activity cards, undersized spelling glyphs and overly long hamster blinks.
- Asset export retains 3,613 approved runtime files (~93 MB). Canonical source assets remain intact.
- No physical Android device is currently attached. Device billing, real audio/microphone, restore/import and upgrade validation remain required before switching the public package to Flutter.
- Android debug preview compiled successfully from the F: source: `output/WOPH-Flutter-Preview-v13-20261127.apk`, 259,203,862 bytes, SHA-256 `23be751b97babcf4ead8146e91316a3bda6867b5db70da8171effc7e8fcb7929`. Package `com.zeka.woph.flutterpreview`, version 0.4.0 (13), min SDK 26, target SDK 36. This debug APK is not a Play production artifact.
- APK archive inspection found no `.env`, private-key containers or keystores; 3,170 MP3 clips are bundled. Static analysis completed with no issues.

## UX improvement pass — 28 November 2026

Authorized improvement (no flow, setting or identity removed). Full audit and scoring: `docs/ux-audit-2026-11-28.md`.

- Speaking practice now judges on-device transcripts with a child-tolerant matcher (`lib/speech_judge.dart`) and a never-stuck flow (`lib/speak_round.dart`): great/good accepted, "close" accepted on the second try, "say it together" after three tries. Only text alternatives are compared; no audio is stored or uploaded.
- Native recognizer requests 5 alternatives, partial results, voice-activity (RMS), a 1.8 s silence window and target biasing on Android 13+.
- Game feel: confetti, shake/dim on wrong choices, highlighted correct choice, varied praise, auto-advance, chunky progress, star-based completion, five original synthesized SFX (allowlisted in the export script).
- World screen uses picture tiles; spelling shows one slot per letter.
- 104 automated checks pass (26 new matcher tests). QA builds can simulate speech with `--dart-define=WOPH_SPEECH_DEMO=true`; never ship that flag.
- Still required: real-device recognition with children's voices (ID and EN), SFX loudness against BGM.

## Engagement pass toward 8.5 — 28 November 2026

- Learning path (`WorldScreen`): each world's missions are picture nodes on a winding path, with best stars per node, Wopi waiting at the next node and a trophy when the world is done. Every node stays tappable, so no activity becomes harder to reach.
- Home has a "continue" card (world picture, stars, play button) and a sticker button. The sticker book (`lib/rewards.dart`) awards one approved word-art sticker every five finished lessons.
- Progress, stickers and speaking statistics (`lib/progress.dart`) are derived from the practice sessions already stored and backed up. No new storage format or personal data.
- Living Wopi (`LiveWopi`): breathes, leans in to listen, tilts to think and jumps to cheer, using the four approved professor expressions. It appears in every activity header and on the completion, home and sticker screens. Static under reduce-motion.
- Wordless hints: after 8 s of quiet, or after two misses, a bobbing hand and glow point at the answer, for choice and spelling rounds. Hinted rounds are recorded in `hints` and earn at most two stars.
- Game feel everywhere: a chime per finished tracing stroke, larger icon "Again" button on drawing boards, shake and sounds for wrong letters/words in spelling and ordering, sticker progress on the completion screen. Feedback bubbles use Mimo, since Wopi reacts in the header.
- Sound Hunt hides labels under picture choices; the label gave the answer away for a listening skill.
- Parent area shows speaking practice: words said clearly, per-word status and tier counts. Only tiers are stored, never audio or transcripts.
- Loudness: correct-chime and celebrate lowered 3 dB, so all new SFX sit about 2 dB under narration at player volume 0.7.
- New tests: `test/progress_test.dart` (5). Goldens for home, uppercase, spelling and parents updated.

## Motion and graphics pass — 29 November 2026

Gated by purpose (feedback, state change, rare celebration). Rejected: louder page transitions (tens of times a day) and ambient motion on home (distracting, battery).
- World map (`lib/world_path.dart`): a painted sandy road through the missions, gold up to the next node, chunky 3D nodes that press down, Wopi standing at the next node and hopping there along the road (900 ms arc) after a lesson.
- New stars on the map pop in one by one with a soft sound; stars already seen stay still (`StarRow.animateFrom`).
- Completion: slow sun rays behind cheering Wopi (`SunRays`, one turn per 24 s), one pop sound per earned star; a new sticker appears inside sun rays.
- Home: coins count up after a lesson (`CountUp`), and newly lit daily suns pop; nothing animates on later rebuilds.
- Press feedback (scale 0.97) on activity tiles and answer tiles.
- Everything collapses to its final state under reduce-motion.
- Fix found in browser review: `SunRays` used an `OverflowBox` that took infinite height inside lists and blanked the completion screen; the rays now fill the child's box. Covered by `test/world_path_test.dart`.
- Verified in a web build at 412×860: map, completion screen, star update. Wopi's hop between nodes is not yet seen on a device.

## Benchmark pass — 29 November 2026

Compared with Khan Academy Kids, Lingokids, Duolingo ABC and others; see `docs/benchmark-2026-11-29.md`.
- Adaptive "Let's discover": every third lesson of the day revisits the weakest recent activity (last three lessons averaging under 2.5 stars). `nextActivity({now})` takes an injectable clock.
- First-run coach on home: a hint hand on the play button and a spoken invitation, until the child starts a first activity (`home-coach-done-v1` preference).
- Talking letters: in spelling, each correct letter is spoken as it lands, and placed letters can be tapped to hear again. Recorded clips cover 20/26 EN and 17/26 ID letters; other letters use device TTS on Android and stay silent on web.
- Parent skill map (`SkillMap`): exploration and recent stars per area, plus activities worth replaying.
- Tests: review mixing, weak-activity ranking, skill areas, coach visibility. 124 pass; home and parents goldens updated.

## Adaptive difficulty — 29 November 2026

- Choice rounds adapt per child: 2 choices (answer plus one distractor) when the last three lessons of that activity average under 2 stars, or right after a round needing 3+ tries or a hint; back to the authored set after two first-try answers in a row; a fourth picture (2×2 grid) when the last lessons average 2.8+ stars. Each round keeps the set it started with. Shapes keep their authored set.
- Each answer records `choices` (how many were shown) next to attempts and hints.
- Tests: three start levels (new, struggling, confident) and a golden for the 2×2 layout (`*-choices-four.png`). Verified in the web build: a hard round in Sound Hunt is followed by a two-choice round.
- Not done: missing letter recordings. Every clip needs a rights entry in `config/audio-rights.json` (`distributionApproved` + `licenseEvidence`) or the release audit blocks it, so new clips need the owner's approval of their voice source.

## Pending work resumed — 30 November 2026

- Letter clips via Azure AI Speech (owner's choice): `scripts/build-azure-letters.py` (+ `setup-azure-letters.ps1`, which asks for the key in the owner's terminal) generates the 15 missing letter names (EN j q w x y z; ID c d f q v w x y z, spelled ce/de/ef/ki/fe/we/eks/ye/zet) with the same Ana/Gadis neural voices, into a separate `letters-manifest.json` loaded by Flutter and kept by the export script. Rights entries are written only by `--approve "<owner statement>"` after the owner listens. Not yet generated.
- Weekly parent summary email, prepared but OFF (`WOPH_PARENT_SUMMARY=off` by default): the parent presses a button in the parent area; the device sends aggregate counts only (lessons, minutes, stars per area, clearly spoken word count, up to four activities to replay); the server validates the exact fields, requires the parent gate (and a verified email in production), sends to the account's own address, and allows one email per 20 hours. The server never opens family backups for this. `test` mode sends only to `WOPH_PARENT_SUMMARY_TEST_EMAILS`. Button stays hidden unless the server reports it enabled.
- Tests: backend `tests/test_parent_summary.py` (6), Flutter weekly summary shape. Backend suite: 137/138 pass; `test_release_gate.test_final_artifact_evidence_is_post_build_only` fails because `config/release.json` marks `finalArtifactPrelaunchPassed: true` since v12 (pre-existing, untouched here).
