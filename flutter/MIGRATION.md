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
