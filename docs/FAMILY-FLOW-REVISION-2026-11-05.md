# Family-flow revision - 5 November 2026

Live image: woph-account:family20261105-v2. HTTPS health200 and app.js/premium-access.js/welcome.js/wardrobe-player.js/child-ux.css SHA256 match local source. No family database copied or removed; WOPH volume, region, secrets, consent/recovery workers retained. Earlier image is retained for rollback, but rollback to pre-consent code is not permitted while public.

## Requested changes
1. Keyboard: browser resize retained focus on email and password. Added keyboard/navigation config-change handling so Android need not recreate WebView for keyboard configuration changes. Root handles IME bottom inset, only changes padding when needed, consumes already-applied system insets. Exact phone-specific cause has NOT been reproduced or established. Physical verification pending; no authorized ADB phone was detected. Do not call this confirmed fixed.
2. Password minimum8, maximum200, for registration/login/reset and deletion UI. Admin setup policy remains stronger. Existing credentials unchanged.
3. Verification email plain-text link first; HTML verification button near top. Full direct child-data notice remains below the short action section. No shortening service or tracking added. Template tested; no extra production test email sent.
4. Full initial parent questionnaire is default, including interests, letter familiarity, feelings and summary; not a validated developmental test. Direct-account first use also reaches it. Parent area includes Review child setup for existing profiles.
5. Home header top spacing28px to10px plus browser safe-area; native insets applied once. Portrait screenshot checked.
6. Child settings includes nickname editing; parent-gated API update maintains profile ID/history. Browser save verified with synthetic QA profile. Legacy age bands do not block name-only edits.
7. New child creation capped3/account under SQLite immediate transaction; UI hides add action atlimit. Existing over-limit accounts are not destructively trimmed; existing backup schema remains compatible.
8-9. Cards show Free/Gratis or Premium+lock. Free activities: uppercase,lowercase,twins; syllable-read,spelling,reader; tracing,speech,shapes. Free worlds:home,market,school. Other standalone activities/worlds locked. Free-world mission contexts stay accessible; locked-world contexts cannot be entered via free-engine bypass.
10. My Pet is free for feeding/sleeping and naming. Brush and clothing purchase/equip are premium, guarded in the core mutation methods as well as UI. Store browsing does not itself purchase. Prices/coins retained.
11. Speaking path / A word today is free.
12. Latest user steering: consent acceptance needs verified parent email+authenticated session+explicit current-notice checkbox; no password re-entry or unlocked gate. Withdrawal/account deletion and parent settings retain password safeguards. Consent version/time and follow-up retained.

## Validation
Full JS suite162passed; added pet mutation guard case6/6 targeted passed. Full backend94passed; additional legacy-profile rename case passed. Browser: full questionnaire progression, free/premium labels, blocked premium module, free pet entry/brush lock, password-free consent UI, and nickname rename checked using synthetic local account. No real child data.

Connected QA APK built/signed, package com.zeka.woph.dev, versionCode5, versionName0.2.2-connected-preview. It points to public WOPH service and uses existing parent accounts. It is a separate debug-signed QA app, not the Play-signed package. Source Android build succeeded, signature and manifest verified. File: artifacts/closed-testing/WOPH-connected-preview-v5-20261105.apk. Native changes are NOT in submitted Alpha4. No new AAB uploaded or Alpha submission replaced during this revision.

Before next Play binary update: physical keyboard acceptance; refresh source/security report; update listing free/premium wording to match new offer; build/sign actual com.zeka.woph binary with higher versionCode. Source release-gate flags are not fabricated as passing.
