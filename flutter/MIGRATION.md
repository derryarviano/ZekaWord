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
