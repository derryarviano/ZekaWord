# Parent privacy controls — implementation record, 4 November 2026

This is technical evidence, not a legal opinion, legal certification or COPPA safe-harbor approval.

## Implemented and deployed
- Child cloud writes (profile creation/settings, connected runs, decoration and manual backup uploads) require verified parent email plus explicit agreement to notice child-data-2026-11-v1 in production. Email verification alone is not consent. Parent password confirmation is required to accept or withdraw.
- Minimal consent record on Indonesia account server: notice version, acceptance/withdrawal times and follow-up operational status. No identity document, photo, extra contact method or consent IP log.
- Generic EN/ID direct notice accompanies parent verification. A follow-up consent notice is scheduled after24hours, processed by a15minute timer, with instructions to withdraw. Resend receives parent email/notice only, no child data/passwords. Ambiguous SMTP failure is flagged for operator review rather than automatic duplicate sends. Inspect failed systemd units and provider delivery; do not describe a scheduled notice as received.
- Withdrawal deletes child cloud profiles and current backup, prevents new child cloud writes, invalidates earlier infrastructure snapshots and cancels pending notices. Parent account deletion remains available without accepting a new notice. Local copies on other devices are managed there.
- Encrypted infrastructure copies stay on the verified Biznet West Java VM, expire within seven days, with deletion invalidation and purge. They are not offsite disaster recovery. Provider-level snapshots remain a separate verification item.
- Full-history backup stays separately opt-in. No child recordings/photos/transcripts in server snapshots. Android speech recognition and fallback TTS select on-device/offline capabilities; no ads or advertising IDs integrated in the audited source.
- Dedicated synthetic Google reviewer account is isolated from real families, has parent role only and review-scoped premium access. Its consent record is marked review-fixture, not evidence of real parental consent, and schedules no parent email. Google Console credentials saved after specific approval; trusted-partner device testing disabled.

## Verification
88 backend tests passed including consent/withdrawal and notice scheduling. Dedicated module tests re-ran after queue bounding. Actual HTTPS synthetic acceptance passed verified-email/consent rejection, one-use verification token, backup/restore, account isolation and withdrawal. EN/ID parent-notice UI verified in browser. Physical two-device testing remains pending.

## Before legal attestation
Responsible publisher/controller must determine applicable law, adequacy of the parental-consent method for actual data uses/territories, provider processing/transfer arrangements and retention obligations. Technical email ownership + explicit notice + delayed reminder is not, by itself, a guarantee of COPPA/GDPR compliance. The Console legal-compliance checkbox has not been selected merely to clear the checklist.

Official references checked4November2026:
- https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
- https://www.ftc.gov/business-guidance/resources/childrens-online-privacy-protection-rule-six-step-compliance-plan-your-business
- https://support.google.com/googleplay/android-developer/answer/9893335

## Rollback
Do not expose an older API image without consent gates after this change. If a rollback is required, return WOPH account routes to maintenance first, preserve current DB/key/external epoch, and retain the consent-aware API or obtain a reviewed migration plan. Never restore an older epoch/database to revive deleted data.
