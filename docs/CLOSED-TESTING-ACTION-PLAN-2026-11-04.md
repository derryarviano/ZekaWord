# WOPH closed-testing action plan — 4 November 2026

Package: com.zeka.woph. Working source: F:\Projects\ZEKA Word.
Status: NOT READY TO UPLOAD. No AAB built or submitted in this session.

## Evidence refreshed
- Build preflight: artifacts/closed-testing/preflight-2026-11-04.json.
- Audio inventory: artifacts/closed-testing/audio-rights-2026-11-04.json and CSV.
- 1,800 audio files, 0 files with complete per-file distribution/listening approval. This is missing evidence, not proof that every file is infringing.
- Live Console listing checked: EN default text, selected orange Wopi book icon, feature graphic present; phone screenshot slot empty. Unsaved-change warning was cancelled; no user draft discarded.
- Source package and target API 36 pass. Production environment values are absent in this shell; their failed checks do not prove no deployment exists elsewhere.

## Recommended candidate
Keep connected parent accounts and Indonesian storage as agreed. First closed-test candidate has billing disabled; no fake purchases or premium entitlement. Finish service, rights and signing before building. Do not silently replace the product with an offline-only release.

## Blockers and practical alternatives
1. AUDIO RIGHTS / QUALITY
   Preferred: record original EN and ID scripts with adult fluent narrators under written app-distribution/editing permission. Existing audio request scripts are in design/materials-v2/audio-requests.json.
   Alternative: obtain explicit distribution permission for the exact existing checkpoint/recordings, or use a TTS provider/plan with documented commercial output rights, then audition every released clip.
   F5 local is operational for evaluation, but the installed Indonesian model is noncommercial; installation does not clear WOPH distribution rights. Do not swap it into the release manifest.
2. BIZNET ACCESS / ACCOUNT BACKUP
   Preferred: operator restores the existing authorized SSH public key using Biznet console, then audit region and deploy the isolated WOPH service using deploy/biznet.
   Alternative: operator performs the prepared deployment directly and supplies nonsecret evidence (region, public health/policy URLs, SMTP delivery and deletion checks). Do not send private keys/passwords in chat.
   Offline-only candidate is a larger scope change; requires explicit product decision, manifest/declaration updates and full retest. It is not marked as implemented.
3. SMTP / POLICY
   Use existing managed domain email if authenticated SMTP, retention and processing location satisfy approved privacy scope. Alternative: a verified Indonesia-hosted SMTP setup. If any provider processes family data abroad, request a privacy decision first.
   Public HTTPS policy and external deletion flow must reflect real behavior; source HTML alone is insufficient.
4. UPLOAD SIGNING
   Use a dedicated WOPH upload key held securely by publisher/operator, with Play App Signing. Never reuse Zeka123's key automatically or place passwords in source.
   If already created, operator configures local secure environment; if absent, create and back up a dedicated key before the first signed candidate. Do not print secret values.
5. REVIEWER / DEVICE ACCEPTANCE
   After service deployment, create a synthetic reviewer family, verify login/recovery and accessibility of reviewed features. Parent completes any credential entry through the appropriate secure flow.
   Test EN/ID lessons, parent gate, timer, interruption, two-child isolation, two-device restore, conflict and deletion. Then upload a signed internal candidate for pre-launch results before promoting the same verified version to closed Alpha.
6. CONSOLE / TESTERS
   Finish privacy URL, app access, age group (5 and under), Data safety and final screenshots from the tested candidate. Existing listing and graphic can be reused after checking they match that candidate.
   Prepare 15–20 adult testers to reduce dropout risk. For the personal-account production gate, at least 12 must remain opted in continuously for 14 days; opt-in starts only once the closed test is available and testers actually join. This is not a 14-day prerequisite to opening closed testing.
7. SUBSCRIPTIONS
   Defer real transactions in the first closed test (current intended build). After initial package upload, configure woph_family / six-months / annual and license testing, implement verification/acknowledgement/restore/refund lifecycle, then update IARC and declarations before a build with purchases. Production pricing remains IDR30,000/6 months and IDR49,000/year.

## Execution order
Rights decision + Biznet access in parallel; finalize service/mail/policy and secure signing; run release gate; build signed AAB; install/test matching APK; capture final screenshots; internal pre-launch; resolve findings; complete Console forms; submit closed Alpha; enroll testers and collect actual feedback. Google review and production access are not guaranteed.

Official references:
https://support.google.com/googleplay/android-developer/answer/14151465
https://support.google.com/googleplay/android-developer/answer/9845334
https://developer.android.com/google/play/requirements/target-sdk
https://github.com/SWivid/F5-TTS#license

## Backend verification
All 65 backend tests passed after test fixtures were changed to close SQLite connections explicitly and wait for request workers before deleting the temporary database. No live server data changed. This does not replace physical-device acceptance or production deployment evidence.

## Approved narration direction
User approved Zeka123 as WOPH's audio quality reference on 4 November 2026. See docs/NARRATION-QUALITY-STANDARD.md. Distribution evidence and listening review remain required; no active audio manifest changed.

## 4 November follow-up execution
- Azure candidate defaults now follow approved Zeka123 voice references; SSML XML/escaping validated for EN/ID. Dry-run validates 36 introductory clips, zero external requests.
- Exported existing 1,695 audio requests to release/closed-testing/audio-production/recording-script.json with pending review/rights fields. 854 EN and 841 ID; parity and complete curriculum coverage not certified.
- Requested user to open authenticated Biznet console to resolve rejected SSH; no new credentials probed or server changed.
- Zeka123 post-cutover hash verification passed; authorized C backup cleanup started separately. Source work continues on F.
- No audio generated, no entitlement bypass, no signed AAB or Console submission. Account, SMTP, rights, upload signing and physical-device evidence remain dependencies.

## Private staging and approved email route — 4 November 2026
SSH access is now verified using the existing recovery identity loaded by the user into Windows agent. Host ED25519 pin was independently matched through authenticated Biznet console, then stored separately with strict checking. No server authorization keys were added or removed.

Uploaded source archive SHA256: 41af3fc30f804fcff0404cf797d326dcde14f90f0496d8972c5d4d03931a0f2c. Server verified the archive before safe extraction into /home/zekaadmin/woph/releases/prep20261104-41af3fc30f80.
Built private image woph-account:prep20261104-41af3fc30f80, ID sha256:31eb07ae0cd2488435bf9aa26949809ec403aa569b0b904c43dad719983c0231. Import smoke test passed under UID 10001, read-only filesystem, no network, dropped capabilities, bounded memory/CPU. No account service was left running, no external port/vhost was opened, and old applications remained healthy. Host disk after build: about 18 GB free.

User explicitly approved Resend only for parent email address, verification/reset message and expiring link processing/storage in the US. Standard email/log retention noted as 30 days. No account password, child profile, answer history, photo or recording is sent to Resend. Account database/child backups remain Indonesia-only. This exception does not approve other foreign data flows.
Local config/release.json, app/privacy.html and runtime.resend.env.example now record that approved plan. Delivery remains unconfigured/unverified. The built prep image predates this privacy-source update; rebuild the final image from updated source before activation. Do not present this prep image as a final candidate.

Zeka123 provider flag audit found Resend configured and no direct SMTP host. Its key was not displayed/copied. WOPH requires its own appropriately scoped sending credential, verified sender/domain and actual mail delivery tests. Resend login tab was opened for user handoff. DNS woph.zeka.co.id did not resolve in the guest at audit time; only api123 TLS certificate was observed. DNS/TLS, mail, recovery-copy retention, audio distribution rights, upload signing and two-device acceptance remain dependencies. No readiness flag was set true solely from source preparation.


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
