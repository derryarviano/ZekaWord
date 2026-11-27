# WOPH — Production access checkpoint, 22 November 2026

## Observed in Google Play Console

App `com.zeka.woph`, Don Yaku Studio, app ID `4975460938045232629`.

The dashboard marks all three prerequisites completed:

- Published closed-testing release.
- At least 12 opted-in testers.
- At least 14 continuous days with at least 12 opted-in testers.

The **Apply for production** button remains disabled. Reloading the dashboard and visiting Test and release → Production did not expose an application form. Production says access has not yet been granted and directs the user back to the dashboard.

The visible account is `zekaeduplay@gmail.com`. An insufficient production permission is a possible explanation, not a verified diagnosis. No permissions were changed, disabled controls bypassed, or application submitted.

The testing overview confirms version `0.2.5-rc · Audio & Learning Update` was serving from 18 November. No unpublished changes were shown on that overview.

Evidence: `artifacts/production-access-20261122/production-access-disabled.jpg`.

## Next action for publisher owner

Ask the Don Yaku Studio owner to open the WOPH dashboard with the owner account and check whether **Apply for production** is enabled. If the owner can access it, use that authenticated session for the application or review the current user's WOPH production-release permissions. Grant only the access required; no broad account-admin grant is requested.

If the owner sees the same disabled button despite all completed prerequisites, use Play Console Help and support with the dashboard screenshot. Do not assume another testing period is required without a Google message establishing that.

## Factual application material prepared from project history

These are draft facts, not answers already submitted:

**Audience and value:** WOPH is an early-literacy learning game for children aged 2–5 with parent accompaniment. It offers English and Indonesian activities for recognising letters, listening to sounds, matching print and pictures, spelling, syllables, guided writing and shared stories. Parents manage child profiles and review practice.

**Reported feedback:** External feedback identified repeated questions, limited material and alphabet coverage, weak guidance for the next activity, layout issues, audio gaps, and account/profile friction. The project owner also reported email/password keyboard focus problems and parents being blocked by a parent-gate message after verification.

**Changes during testing:** Expanded material banks and varied answer order; improved keyboard/focus behaviour and parent onboarding; refined parent-area layout; added question-report controls; improved phoneme/syllable playback and local narration coverage; composed stories now play recorded sentences in order. Version 8 was submitted on 18 November and is now observed serving on the testing overview.

**Validation:** Latest recorded evidence includes 170 frontend and 104 backend tests, signed bundle and SDK checks, HTTPS/server health checks, and physical Android sample audio playback. The owner described the samples as clear and comfortable. This does not establish whole-catalog educator approval or engagement by every tester.

**Facts still requiring owner confirmation if the questionnaire asks:** exact recruitment channels, frequency/duration of actual tester use, which activities testers used, how feedback was collected, and whether testers' behaviour matched the intended audience. A tester list reused from Zeka123 was authorised; continuous opt-in is verified by the dashboard, but opt-in alone does not prove active use or all-feature coverage.

## Scope

This request concerns obtaining production access. Approval of access is distinct from publishing a production release. Production billing and other outstanding production-readiness items remain subject to the release checks; no new payment or privacy configuration was enabled here.
