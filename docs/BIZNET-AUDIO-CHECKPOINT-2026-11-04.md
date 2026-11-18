# Biznet and audio checkpoint — 4 November 2026

## Verified read-only through authenticated Biznet portal and noVNC
- Existing zeka123-api-01: Active/Running; West Java; Ubuntu 24.04; 2 vCPU; 4 GB RAM; 60 GB disk.
- Guest df reports 58 GB filesystem, 39 GB used, 19 GB available (68%). free reports about 3 GB available memory, no swap. Point-in-time observations only.
- Docker lists existing Zeka API/participant/VPS services healthy, database/cache containers healthy; cloudflared running. No stop/restart/rebuild/resize or server configuration changes made.
- Port 4480 is absent from ss listening output. WOPH not observed among running containers. No deployment claimed.
- Recovery key public fingerprint is listed in authorized_keys; zeka-biznet-codex fingerprint is not observed. No authorized_keys changes made.
- Server host fingerprint was checked in authenticated console and matched SSH's ED25519 identity. A separate local known-hosts pin was written only after programmatic fingerprint match. Existing global known_hosts was not overwritten and strict checking was retained.
- Windows ssh-keyscan fails on unsupported sntrup KEX; a local PyPI Paramiko helper retrieved the public key for fingerprint comparison without authentication.
- Recovery private key is encrypted (PasswordRequiredException). Batch SSH authentication still fails. Do not request passphrase through chat. User can unlock the existing key in a local agent, or explicitly approve a narrowly scoped alternate access method. No extra key identities probed.
- Region of main VM is verified; backup/replica/email processing residency, SMTP, TLS/DNS and WOPH restore/deletion are still unverified. Readiness flags remain unchanged.

## Audio work performed alongside audit
- Existing materials request inventory: EN 854 and ID 841; every request has a referenced local file larger than 255 bytes. EN/ID each have 69 explicit phonics/syllable rows. Presence is not proof of decoding, pronunciation, equal curriculum coverage, or rights.
- Detailed inventory: artifacts/closed-testing/audio-coverage-2026-11-04.json and CSV.
- Four Edge-path audition MP3s were generated using the Zeka123 voice references, from generic WOPH scripts only. No child or family content submitted. Indonesian requests initially returned HTTP 503 and succeeded on one retry.
- Samples are in artifacts/closed-testing/audio-audition-zeka123 with hashes and pending listening/distribution approval. They are outside the app audio tree; no active manifest replaced. No Azure charges initiated.
- Commercial distribution rights remain unresolved; F5 Indonesian checkpoint remains evaluation-only. No voice quality score or human listening approval fabricated.

## Next dependencies
Unlock the existing recovery key locally without sharing its passphrase, or agree a specific secure access repair. Then verify backups/SMTP residency and deploy isolated WOPH service. In parallel, audition the four samples and establish distribution permission before generating/replacing release narration.

## Private staging and approved email route — 4 November 2026
SSH access is now verified using the existing recovery identity loaded by the user into Windows agent. Host ED25519 pin was independently matched through authenticated Biznet console, then stored separately with strict checking. No server authorization keys were added or removed.

Uploaded source archive SHA256: 41af3fc30f804fcff0404cf797d326dcde14f90f0496d8972c5d4d03931a0f2c. Server verified the archive before safe extraction into /home/zekaadmin/woph/releases/prep20261104-41af3fc30f80.
Built private image woph-account:prep20261104-41af3fc30f80, ID sha256:31eb07ae0cd2488435bf9aa26949809ec403aa569b0b904c43dad719983c0231. Import smoke test passed under UID 10001, read-only filesystem, no network, dropped capabilities, bounded memory/CPU. No account service was left running, no external port/vhost was opened, and old applications remained healthy. Host disk after build: about 18 GB free.

User explicitly approved Resend only for parent email address, verification/reset message and expiring link processing/storage in the US. Standard email/log retention noted as 30 days. No account password, child profile, answer history, photo or recording is sent to Resend. Account database/child backups remain Indonesia-only. This exception does not approve other foreign data flows.
Local config/release.json, app/privacy.html and runtime.resend.env.example now record that approved plan. Delivery remains unconfigured/unverified. The built prep image predates this privacy-source update; rebuild the final image from updated source before activation. Do not present this prep image as a final candidate.

Zeka123 provider flag audit found Resend configured and no direct SMTP host. Its key was not displayed/copied. WOPH requires its own appropriately scoped sending credential, verified sender/domain and actual mail delivery tests. Resend login tab was opened for user handoff. DNS woph.zeka.co.id did not resolve in the guest at audit time; only api123 TLS certificate was observed. DNS/TLS, mail, recovery-copy retention, audio distribution rights, upload signing and two-device acceptance remain dependencies. No readiness flag was set true solely from source preparation.


## DNS, key and private service completed
User explicitly approved three DNS records and a domain-restricted Sending access key. All three records added; Resend domain Verified. Key installed at the WOPH secret path with 0400 UID/GID 10001. RSA-OAEP transport kept local transfer ciphertext-only; temporary transport keys/ciphertext removed after installation. SMTP authentication returned 235; no email sent. Private service woph-api-1 is running healthy on 127.0.0.1:4480, production mode with billing disabled, distinct volume/network and encryption key. Existing services remain healthy. No public vhost activated. Prep image must be rebuilt with latest privacy source before activation. User states audio permission is obtained; provider/model and permission reference requested, no bulk audio or listening approval claimed.


## Latest verified checkpoint — Edge preview packaged, 4 November 2026
This section supersedes earlier pending SSH/DNS/audio observations above.
- Active app manifests now use 1,576 new decoded non-silent Edge clips: Ana EN 795, Gadis ID 781. 138 IPA syllable keys retain previous clips; these are not newly approved recordings.
- Syllable player accepts the versioned Edge filenames; 161 prototype tests and 67 backend tests passed.
- Debug APK built successfully and archive integrity verified; all 1,576 Edge MP3s are packaged. APK: artifacts/closed-testing/WOPH-preview-edge-audio-20261104.apk (130,656,673 bytes), SHA256 70bc86bccf4e9394734324822a21c8118fe9883b7cf78b7b591c288914d8f559. Physical listening is still pending.
- Dedicated upload signing key created outside repository with DPAPI-protected credentials; scripts/load-woph-signing.ps1 loads credentials without printing them. Preserve F:/WOPH-Signing securely. No signed AAB uploaded.
- Public hostname/TLS and health endpoint verified. Root and account routes remain maintenance 503. Updated source must be deployed before enabling accounts.
- Domain-restricted Resend SMTP authentication verified. No test email sent; specific user permission request remains pending.
- Remaining release gates: audio distribution/listening evidence, working public privacy/deletion and account/recovery flows, email delivery, reviewer access, physical two-device restore/deletion acceptance, Console declarations/screenshots and candidate pre-launch. No readiness flags fabricated.
- No new privacy decisions are implied by technical authorization. Existing approved ID hosting and limited Resend exception remain in force.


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
