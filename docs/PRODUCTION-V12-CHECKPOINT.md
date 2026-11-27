# WOPH production version 12 checkpoint

## Current status — verified 26 November 2026

Authenticated Play Console publishing overview displays **Perubahan yang sedang
ditinjau**, including production release `0.3.0 · WOPH First Release` and both
description/screenshot language updates. Submission is complete; approval and
public Play Store availability are not yet confirmed. This supersedes the
earlier pending-action notes below.

The final Play-origin v12 installation was also verified on the connected phone:
installer `com.android.vending`, profile selection, home and tracing opened.
The final automatic send attempt later hit the approval-review service usage
limit; the subsequent Console observation confirms submission occurred, without
claiming the agent completed the final click.

Evidence: `artifacts/production-v12-20261125/submission-observed-20261126.json`.

Package `com.zeka.woph`, version `0.3.0`, code `12`.

## Completed

- Billing reconnect fix shipped on internal version 11, Play-signed update
  installed without deleting app data.
- Actual license-test purchase, Google acknowledgement, restore and cancellation
  passed. Google reported ACTIVE/ACKNOWLEDGED/testPurchase=true, then CANCELED
  after the owner completed cancellation.
- All 132 backend tests passed. Twelve release-gate tests also pass after the
  source-bound first-public acceptance scope was added. Deferred quality checks
  are documented in `PRODUCTION-ACCEPTANCE-2026-11-25.md`.
- Server is healthy, production Google billing mode active, Indonesia data region,
  encrypted family volume and Google credential mount preserved.
- Signed production AAB v12 built; lintVital, bundletool, package/version/target36,
  archive integrity and secret-file/private-key scans passed.
- AAB SHA256: `826a418c46bc7db0884867763f9e02ab3e2a94706694065d5441f76a4ea8bc0e`.
- Uploaded to **production draft**, artifact `4860255320546444299`, release1 on
  track4697771753104299141. It is not yet submitted or publicly rolled out.
- Google-signed universal APK downloaded to `C:/Users/asus/Downloads/12.apk`;
  Play signing certificate matches installed app. ADB install -r returned
  Success, and dumpsys confirmed versionCode12/versionName0.3.0.
- Both descriptions updated and saved. English/Indonesian My Pet screenshots
  added from the actual renderer with an in-memory synthetic profile, no child
  identity, 1080x1920. Each language has three phone screenshots.
- Console validation: no blocking errors, one missing-deobfuscation warning;
  minification is disabled. Publishing overview has **five unsent changes**:
  production release and two description/two screenshot updates.

## Remaining final action

Owner disconnected the phone after v12 installation. Physical opening of v12
was not observed. A question asks the owner to open WOPH, choose a profile and
open an activity without reconnecting USB. Until answered, final acceptance and
submission remain false. Automatic approval review rejected marking final
prelaunch passed without that evidence; no bypass was performed.

When the owner reports the result, record it as owner-reported evidence (not an
automated Google prelaunch result), run the final publish gate against the exact
bundle, and send the five changes for Google review. Verify the Console's
"Changes in review" state before reporting submission complete.

## Official Play installation correction

The owner reported an update prompt that did not complete (displayed as about
49KB). Device inspection confirmed version12 with installerPackageName=null and
Google's "Get this game on Play" / "Update from Play" provenance prompt. No
installer identity was spoofed and app protection was not disabled.

After automatic review asked for the distinct internal-publication scope, the
owner explicitly answered "Boleh". The exact version12 bundle was selected from
the Play library and published to internal track4700596795679665052, release3,
only for the existing single-owner ZEKA123 Internal Billing Review list. Console
confirmed "Tersedia untuk penguji internal". The production changes remain
prepared and unsent. Waiting to finish official Play takeover on the phone and
observe profile/activity opening before final submission.
