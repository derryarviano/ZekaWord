# Closed testing: verified outstanding work, 4 November 2026

Package: com.zeka.woph. Publisher: Don Yaku Studio. Developer/data controller: Zeka Edu Studio.

## Completed now
- SMTP accepted exactly one approved technical email to admin@zeka.co.id, at 06:03:58 UTC. Receipt pending; no parent account created.
- Reopened actual Console: six of eleven setup tasks complete, zero opted-in testers. Saved listing draft and confirmed Wopi icon / feature graphic attached.
- Confirmed target-audience form is gated by app-access declaration. Reviewer must have working access to restricted areas; do not declare unrestricted access.
- Edge preview APK is built and archive checked. Prototype 161 tests / backend 67 tests passed. This is not physical Android acceptance.

## Required sequence
1. Confirm inbox receipt and decide infrastructure recovery-copy retention (privacy decision already requested). Verify actual provider snapshots before accepting family accounts.
2. Rebuild current WOPH image, including privacy-source changes, from latest source; retain isolated DB/key and old image for rollback. No Zeka123 service changes.
3. Test isolated account login/verification/reset, backup/restore/conflict and deletion using synthetic families. Enable public service only after accurate policy and recovery behavior are verified.
4. Provide dedicated functioning reviewer access and English instructions securely in Console; no real family credentials. Then complete target audience and Data safety to match actual candidate.
5. Resolve packaged-audio distribution evidence and listen to phonics/EN/ID. Do not certify legacy IPA clips from file presence alone.
6. Test signed candidate on Android; capture actual phone screenshots, include at least two, and finish listing. Build signed AAB after release gates pass; use explicit unused version code.
7. Upload candidate, inspect pre-launch findings, correct blocking issues, submit closed Alpha and enroll invited adult testers. No email invitations are sent without explicit instruction.

## Evidence
- smtp-send-20261104.json
- apk-edge-verification-20261104.json
- console-audit-20261104.json
- preflight-configured-20261104.json

Google references checked 4 November 2026:
- https://support.google.com/googleplay/android-developer/answer/9845334
- https://support.google.com/googleplay/android-developer/answer/14151465
- https://support.google.com/googleplay/android-developer/answer/13327111


## Current private deployment follow-up
Updated source archive 5171ed0d6f804a514175b450c92e73be2ce15fe040c446f06be29ce99bc297bb verified on VPS. Image woph-account:prep20261104-5171ed0d6f80 built successfully, SHA256 e97c5aef8eec4d6b75b4951b52d00642ae9bd3d94b420ca33373368d9b395d45. Isolated smoke test passed UID10001, read-only, no network or database mounts; all 1,576 Edge clips present. Upgraded only private WOPH container using existing volume/secrets/network and persisted image tag. Health passed. Root/account public routes remain503. Old image retained.
Exactly one approved SMTP test message accepted for admin@zeka.co.id; inbox receipt not confirmed. No additional email sent and no parent account created.
Pending privacy decision: recovery copies max seven days ID-only versus no copies. Do not enable backups or public family accounts based on silence.


## Inbox and seven-day recovery completed
User confirmed the one test email arrived in inbox and approved recovery-copy retention up to seven days, Indonesia only. SMTP readiness is now evidenced.
Implemented and deployed epoch-based invalidation on account/profile/account-backup deletion. Earlier snapshots cannot be prepared for restoration. Encrypted local copy job succeeded; daily timer02:00UTC and purge timer15minutes active. Copies expire after167hours, below seven days; startup purges expired/invalidated copies. Location: local woph_family-data volume on the previously verified Biznet West Java VM. No offsite copy configured; loss of VM/key remains a recovery limitation. Provider snapshots remain a distinct audit item.
76 backend tests passed, including encrypted roundtrip, session revocation, deletion invalidation, expiry/tampering and API fail-closed behavior. Synthetic Linux image roundtrip/purge also passed without real family data. These checks do not establish physical two-device acceptance.
Image woph-account:recovery20261104-v3 (sha256:889eb0e2e8771d15c5c344baf396ea48463efc76696e2b7b49f354687806ce48) healthy. HTTPS privacy page200 with updated EN/ID retention disclosure; URL saved in Console. Actual dashboard now7/11 complete. Remaining Console tasks: app access, target audience (gated by app access), Data safety, listing screenshots. Account/root public routes remain503. No AAB submitted.
Current source/security hash matches the deployed backend; see server-security-20261104.json. Operator recovery procedure: docs/INFRASTRUCTURE-RECOVERY.md.


## Reviewer/private-account follow-up — 4 November 2026
- Dedicated synthetic reviewer parent provisioned with Demo EN and Demo ID profiles; server-scoped review entitlement, no admin role, no purchases or email. Credentials stored outside repo using Windows DPAPI. Never print or attach password. See reviewer-provisioned-20261104.json.
- Three operator-provisioning regression tests passed: fixed identity, strong credential, idempotent account-scoped access and no accidental overwrite. Existing backend suite76 remains the last full regression run.
- Live private production API acceptance passed: authenticated login, Secure/HttpOnly/SameSite cookie, independent-session encrypted backup/restore, stale revision409, cross-account profile404, account/profile/backup deletion and reset synthetic progress. See private-account-flow-20261104.json. No real family data or additional email used. This is not public HTTPS UI or physical two-device acceptance.
- Fresh recovery job succeeded after synthetic deletions invalidated old snapshots.
- Prepared reviewer-access-instructions-en.txt and data-safety-working-matrix.md under release/closed-testing. Do not submit instructions as functioning public access yet.
- Automatic approval review rejected proposed activation of public account/email-capable routes as a new privacy/data-processing boundary, requiring specific user approval. Rejected command did not execute. Asked user explicitly through async question; awaiting answer. Do not retry or work around the rejection. Nginx vhost and no-store/rate-limit preparations are source-only. Public root/account routes remain maintenance.
- No authorized Android devices detected. Physical acceptance and real candidate screenshots remain pending. No AAB built/submitted; Console remains7/11 until actual evidence supports the next declarations.


## User-requested pause — 4 November 2026
Work paused because user is moving location. Do not continue deployment/release work until user resumes.
Public WOPH HTTPS activation explicitly approved and completed. Reviewer credentials explicitly approved for private Google Console fields and saved; trusted-partner testing off. Browser login and Demo/Demo ID selection passed. Consent source child-data-2026-11-v1 deployed in image consent20261104-v2; 88 backend tests passed, live HTTPS consent/withdrawal/isolation tests passed, EN/ID notice UI verified. Parent-only delayed notices timer active; reviewer fixture excluded; no extra test email sent.
Console actual count8/11. Data safety draft saved at step5, six declared types (Name, Email, User IDs, Other personal info, App interactions, Other UGC); processor/user-initiated-sharing exceptions applied, no ads/audio/location collection declared. Target audience5-and-under selected but legal-compliance checkbox remains unselected. User says already reviewed, with a requirement to review other target countries too. Country review underway, not certified complete: official ICO/DPC/OPC/OAIC/NZOPC/PDPC sources collected; PH/ZA/ID and current provider/DPA/cross-border checks still to complete. Do not claim all countries compliant from a generic consent checkbox.
Added explicit PRIVATE QA candidate phase, requiring WOPH_ARTIFACT_PURPOSE=private-qa, closed-testing only. Existing build/publish distribution gates remain unchanged. Gate regression9tests passed. Offline first build failed missing official Android Lint; online official Google/Maven retry succeeded, including lintVital, signing, APK and AAB tasks. VersionCode4, versionName0.2.1-rc, com.zeka.woph. These are private QA artifacts only: no upload, publication or distribution approval. Artifact integrity/signature/manifest checks remain for resume. See pause-checkpoint-20261104.json.
Credentials remain only protected outside repo (F:/WOPH-Signing). Ephemeral credential transport ciphertext/public key removed; browser plaintext reference cleared after Console save. SSH agent was restarted and user re-unlocked existing recovery key locally; may need local unlock again after restart.
