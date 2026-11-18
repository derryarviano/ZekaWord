# WOPH — Closed testing release preparation



Updated 3 November 2026. Status: SOURCE PREPARED, NOT READY TO UPLOAD. No signed AAB,

Console submission, live HTTPS policy, hosting deployment or production approval is claimed.

Publisher: Don Yaku Studio. Developer and data controller: Zeka Edu Studio.

Public support/privacy email approved: admin@zeka.co.id. Storage restriction: Indonesia.



## Completed in source

- compile/target SDK 36, min SDK 26; app ID com.zeka.woph; separate .dev offline preview.

- closedTesting build uses the HTTPS connected account app, production upload signing variables,

  explicit versionCode, no actual Billing connection. Release task rejects placeholder URL/missing keys.

- Parent account + up to eight children, password-protected parent actions, verified email before

  production backup; strict opt-in full-history snapshot with authenticated encryption and revisions.

- Restore confirmation, family isolation, local rollback journal; profile/account cloud deletion.

- Bilingual privacy, public verification and web account-deletion pages; source privacy contact/credits.

- Release preflight, store text drafts, factual Data safety inventory and reviewer test checklist.



## Required before first closed-testing upload

1. **Verify publisher account**: actual Play Console account belongs to the agreed publishing party;

   complete developer verification, payments-profile legal identity, address/contact/website and D-U-N-S

   if applicable to its organization account. Source credits do not change the verified account identity.

   Confirm package com.zeka.woph availability and developer verification/package registration in Console.

2. **Deploy Indonesia account service**: choose a verified Indonesia region, volumes, replicas and recovery

   copies; configure TLS and access controls; retain AES key securely outside DB; prove region. No other

   country is authorized. SMTP processing location/subprocessors and retention require privacy review.

3. **Activate mail**: admin@zeka.co.id must be controlled and monitored; verify sender SPF/DKIM/DMARC,

   parent email verification and reset delivery/expiry. Never store SMTP secrets in app or repository.

4. **Publish public pages**: actual HTTPS /privacy.html and /delete-account.html accessible without the

   installed app. Replace preparation notice with operative policy after provider/retention details are

   verified. Execute account deletion from outside app, including current backups and recovery replay.

5. **Clear content rights**: Indonesian Piper news_tts checkpoint carries a noncommercial restriction.

   Replace recordings with commercially licensed narration or obtain written distribution permission;

   review English voice/model/asset/music rights too. Do not assume free download grants commercial use.

   See design/materials-v2/README.md. This remains a distribution blocker even for a test candidate.

6. **End-to-end acceptance**: physical Android devices/tablet, both EN/ID, login/recovery, two child profiles,

   full lesson + audible instructions, time-limit lock, no clipping, restart/interruption, backup on A and

   restore on B, stale-device conflict, profile and account deletion, low-storage rollback. Confirm child

   microphone is opt-in/on-device only and picture fallback works without recognition. Test connected

   app with lost connectivity: first account build is not promised fully offline.

7. **Console declarations**: target audience ages 5 and under; Families; actual IARC questionnaire; ads No

   for this build; accurate App access reviewer credentials privately supplied in Console; Data safety

   reconciled against final APK/AAB and live backend/SMTP behavior. Do not infer 'no data collected'

   from encryption: emails, nicknames and optional full learning history go to an operator's server.

8. **Store assets**: selected orange Wopi reading icon, 512x512 store icon; final 1024x500 feature graphic;

   phone screenshots and relevant tablet screenshots captured from the actual release candidate. Existing

   design mockups are not evidence of final behavior. Validate current Console size/count prompts.

9. **Signing and build**: protect existing upload key if one exists; do not regenerate or overwrite it.

   Set signing environment (see .env.example), choose versionCode above all uploaded versions, enable Play

   App Signing. Set verified readiness evidence in config/release.json only after checks pass. Run preflight,

   then scripts/build-android.ps1 -ClosedTesting. Check final manifest, signature, permissions, SDKs, embedded

   secrets, downloads and 16KB compatibility if native libraries exist. Upload AAB, not debug APK.

10. **Closed track**: create release notes, tester list/Google Group, opt-in link, feedback route and staged

    test plan. Review Play pre-launch report and crashes/ANRs; fix findings before broader distribution.



## Test duration and production application

For PERSONAL developer accounts created after 13 November 2023, current Google guidance requires

at least 12 testers opted in continuously for at least 14 days before applying for production access.

Do not apply that condition blindly to organization accounts. Keep real feedback, fixes and test evidence;

production access is a separate application and is not automatic after day 14.



## Test acceptance evidence to retain

- Exact versionCode, AAB SHA-256/signing certificate, dependency/permission report and pre-launch result.

- Device/OS/locale matrix and actual recordings of critical flows using synthetic families.

- Indonesia provider proof, SMTP delivery tests, public policy/deletion URL checks, recovery-delete test.

- Content/audio rights inventory, narration QA by fluent EN/ID reviewer, child usability observations

  with parent consent (do not upload child media into project artifacts).

- Console App content and Data safety screenshots approved against the same candidate.



## Official sources checked 3 November 2026

- API level: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en

- Personal account testing: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en

- Families: https://support.google.com/googleplay/android-developer/answer/9893335?hl=en

- User data: https://support.google.com/googleplay/android-developer/answer/10144311?hl=en

- Deletion: https://support.google.com/googleplay/android-developer/answer/13327111?hl=en

- Developer verification: https://support.google.com/googleplay/android-developer/answer/13628312?hl=en



Console may show account-specific prerequisites; verify its live prompts at submission. This checklist

prepares evidence and implementation, and does not guarantee Google's review outcome.


## Premium configuration update
User approved Rp30,000 / six months and Rp49,000 / year. Four free letter engines; remaining modules,
worlds and pet/store premium. Policy gates are in connected-app source; billing remains non-live.
See PREMIUM-AND-SUBSCRIPTIONS.md for the actual integration backlog. Backup and parent reports are free.
Only account/profile interaction patterns were adapted from Zeka123; no provider or data migration.

## Production preparation resumed

See PUBLISHER-HANDOFF-2026-11-03.md for the Indonesian publisher brief and current blockers.
`scripts/play-preflight.py --track closed-testing --phase build` checks the first candidate;
`--phase publish` additionally requires its pre-launch evidence after internal-track upload.
`--track production` additionally requires the agreed paid production configuration and lifecycle
test evidence. `scripts/build-android.ps1 -Release` selects production; `-ClosedTesting` selects
closed testing. Both direct Gradle release tasks run the same build gate. Current gates fail;
no readiness flag has been upgraded without evidence. Local tests are not live deployment evidence.

Current verification: 65 backend tests and six pet-care gesture tests passed. Android build-script
PowerShell syntax was checked. These checks do not replace actual signed-candidate Android testing.
