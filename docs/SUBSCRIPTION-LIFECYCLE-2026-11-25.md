# Subscription lifecycle implementation — 25 November 2026

## Implemented and deployed

The owner approved encrypted Google purchase-token storage on the Indonesia backend, excluding progress backups, with deletion on account deletion or within 30 days of expiry. New code implements that policy; it is not a claim that billing acceptance or production distribution has passed.

- `billing_tokens`: AES-GCM encrypted token, account-bound associated data, unique SHA256 token identifier, expiry/state and scheduling metadata. The approved existing server encryption key is used with a distinct authenticated-data namespace and random 96-bit nonce. Plain tokens are not logged or returned in account/profile responses.
- Account deletion cascades receipt deletion. Secure deletion is enabled. Startup and the reconciliation worker remove expired retained receipts. The implementation has a one-hour safety margin below 30 days.
- No receipts in family progress backups. Infrastructure snapshots remove receipt rows and vacuum the temporary copy before encrypting it; recovered Google entitlements require Play restore instead of trusting an old paid flag.
- Timer wakes every minute; each successfully checked receipt is due again in five minutes. A run processes at most100 due receipts. Provider errors back off up to an hour and do not extend entitlement. Polling introduces delay and is not described as instantaneous RTDN. Timer failures require operational monitoring.
- Google V2 response validates account binding and product/base-plan allowlists. Renewal updates expiry; cancellation preserves paid access; grace remains accessible; hold/pause/expired remove paid access; permanently invalid token410 expires the current receipt. Older receipts cannot overwrite a newer paid purchase.
- Pending acknowledgement is retried server-side for verified active purchases, including if the client closed before acknowledging. Acknowledged purchases are not acknowledged again by the worker.
- Credential errors and upstream failures are sanitized. Google calls use a fixed WOPH package/API origin and a20-second timeout.
- QA mode is opt-in per parent email, defaults to disabled, and accepts only Google's `testPurchase` responses. Other families retain disabled checkout. Native billing can be enabled for an explicitly private signed closed-testing QA candidate. That candidate cannot pass the existing publication gate or production gate merely by enabling QA.

## Validation so far

Full backend suite126 tests passed after lifecycle/QA changes. Four additional Google client tests passed; the ten lifecycle tests passed again after the retention-edge correction. These cover encryption/tamper rejection, account deletion during an in-flight request, old-token replay, renewal/cancellation/grace/hold/pause/expiry/410, acknowledgement retry, outage behaviour, recovery exclusion, URL escaping and provider-error sanitization. These are synthetic tests, not evidence of a real Play transaction.

## Console work completed

All three approved base plans (`monthly` IDR10,000, `six-months` IDR30,000, `annual` IDR49,000) and monthly `trial-seven-days` now show **Active** in Play Console. Backend checkout remains disabled. No production release submitted.

## Immediate external dependencies

1. SSH Agent stopped again. It was restarted and the local unlock PowerShell reopened. The attempted new lifecycle upload failed authentication; the previous healthy `play-auth-20261125` backend remains live. The latest local source has not been falsely marked as deployed.
2. ADB currently lists no Android device. Supervised license-test checkout/restore/cancellation/refund must be exercised using an approved Google Play license tester. Never present an actual charge as a free license test.

After unlock: rebuild the source archive (the earlier staging archive is superseded), deploy via a separate immutable image and compose override, mount the existing Google secret read-only, enable receipt storage, install the subscription service/timer, verify health, live source hash and an empty/synthetic worker run, then build the signed private billing QA candidate. Do not enable public payments or claim purchase acceptance before the device test.

## Production gate remains open

Real license-test purchase/restore/refund evidence, current final native artifact/pre-launch evidence, and the outstanding recorded production audio/restore acceptance decisions still need resolution. Public catalog activation and126 unit tests do not satisfy those checks. No `.env`, private key or credential JSON belongs in APK/AAB, source archives, reports or git.

## Final checkpoint (supersedes the temporary SSH blocker above)

- SSH Agent was restarted. An elevated fingerprint-only check confirmed the authorised keys were already loaded, so no further passphrase input was needed. The earlier asynchronous unlock request is obsolete.
- Final full regression suite: **130 tests passed** in74.491seconds.
- Source archive SHA256 `934366fa6be22bd811b7046f65c5199ec91f9d3bb25ea040fd930f9781fc681e`. Immutable image `woph-account:billing-sync-20261125`, ID `sha256:3c933c0bcfc39e40259b6e642b6e676498a8ffdf7633627d605baf639f23f1fb`.
- Deployed with pre-change recovery snapshot and health-based rollback to `play-auth-20261125`. Family volume and Google secret mount preserved. Checkout remains disabled; encrypted receipt storage is enabled under the owner's approval, but no actual purchase token was introduced by testing.
- Installed `woph-subscriptions.service` and timer. Timer active; worker returned checked0/failed0/purged0/acknowledged0 and systemd result `success`. This verifies operation with no receipts, not a real purchase lifecycle.
- Security evidence `artifacts/production-prep-20261125/server-security-sync.json`: healthy, ID region, encryption key0400/UID10001, local recovery0700. Backend source hash `1ffd4207184ebe5ebc8251e4a14475993e1498577c58a610bc12dc034ddaa00a` matches local source. Live bilingual privacy page includes encrypted purchase-token processing and deletion policy.
- Private signed **version9 /0.3.0-rc** APK and AAB built. Native billing enabled for private QA; server public billing disabled. Bundletool validation, lintVital, AAB/APK signatures, package `com.zeka.woph`, targetSDK36 and archive integrity passed. No `.env`, credential/private-key files or PEM private-key markers detected. Evidence `artifacts/billing-qa-v9-20261125/artifact.json`. Artifacts in `output/WOPH-Billing-QA-v9-20261125.{apk,aab}`. They were **not uploaded** and do not have distribution approval. A direct-install APK may not replace a Play-signed installed app; do not uninstall/erase family data to work around that without a reviewed backup/restore plan.
- Production draft1 on track4697771753104299141 now has name `0.3.0 · WOPH First Release` and EN/ID notes saved. It still contains **no AAB**. The QA bundle was deliberately not substituted for a final production package.
- Added optional, non-ephemeral **Purchase history** to Data safety, for app functionality and fraud/security/compliance. Card/rekening details and credit scores remain unselected. No independent advertising/marketing sharing was declared; Google verification is covered by payment/provider-transfer exceptions. Official reference: https://support.google.com/googleplay/android-developer/answer/10787469 .
- Submitted **two administrative changes** (ten production countries and updated Data safety) for Google review. Publishing overview visibly says `Perubahan yang sedang ditinjau`; automatic quick checks showed up to14minutes. This submission contains **no production release/bundle** and must not be described as WOPH having launched publicly.
- ADB still had no connected phone. The question requesting a phone and the Google Play test-account email remains pending. Next: configure that exact license tester and parent QA allowlist, perform real supervised Play checkout/restore/cancellation/refund tests, then resolve final production gates and upload the actual production candidate.

## Owner-selected license test account and live QA checkpoint

### Restricted Play update path

The connected phone has version8 signed by Play, certificate SHA256
`5a9549dd458f3ef0bc0046a8eba090bd86bbdbf65d08b5122b36c83de5bce251`.
It cannot receive the upload-key-signed local APK as an in-place update. The app
was not uninstalled. Touch, parent-area navigation and whiteboard drawing work.

A separate internal-testing track was configured with only the explicitly
owner-selected ZEKA123 Internal Billing Review list (one member). Other lists
remain unchecked. A new internal-only acceptance audit checks the exact pinned
version9 bundle, package, lint/bundle validation, archive integrity, absence of
secret files, live account-specific QA mode, current server security, existing
owner-recorded audio distribution evidence and policy readiness. It rejects
production scope and expanded tester scope; existing production/closed-track
gates are unchanged. It does not claim full audio listening or real purchase QA.
Report: `artifacts/billing-qa-v9-20261125/internal-upload-approval.json`.

Version9 was uploaded to internal track4700596795679665052, release1, with
bilingual private-QA notes. Save/publish was confirmed; Console subsequently
showed **Aktif**, latest release `0.3.0-rc · Billing QA · Internal only`, and
**Tersedia untuk penguji internal**, updated25Nov15:52. There were no blocking
errors; only the nonblocking missing deobfuscation warning (minification is off).
Owner opt-in URL: https://play.google.com/apps/internaltest/4700596795679665052 .
Phone installation and actual checkout are not yet verified. This is internal
testing, not the production release or an expansion to general closed testers.

- Owner selected the existing ZEKA123 Internal Billing Review account and confirmed the same email is used to sign in to WOPH. The existing enabled license list was inspected read-only; no shared tester list was changed.
- Applied a separate `compose.license-qa.yml` override to the healthy billing-sync image. Only the owner-confirmed parent account receives `billingMode=google`; an unlisted synthetic account returns `disabled`. Global public checkout remains disabled. QA receipt verification rejects responses without Google's `testPurchase` marker; this is a code safeguard, not evidence that a checkout has completed.
- Verified container health after recreation and the subscription timer remains active. No purchase or charge has been performed. No account database was inspected to select the tester.
- Publishing overview now has no pending changes and displays last publication 25 November 2026. This concerns the submitted countries/Data safety metadata, not a production AAB. Production draft still has no app bundle.
- Console notification dated 9 November states the publisher's payments account has incomplete or updated information and asks the account owner to review it. The owner will ask Don Yaku Studio to inspect it. Its exact financial/account requirements were not accessed or guessed.
- ADB still lists no device despite Windows detecting a Redmi as a file-transfer device. Native install, actual Google license-test payment/restore and final-package checks remain unexecuted. Do not erase the existing app or family data to solve a signing mismatch.
- Production gates include project-defined acceptance checks as well as Play requirements; a two-physical-device test and whole-catalog listening are not represented as universal Google mandates. Existing evidence must not be relabelled as tests that did not occur.
