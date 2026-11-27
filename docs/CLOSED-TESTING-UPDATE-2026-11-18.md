# WOPH Alpha 8 — 18 November 2026

## Submitted to Google Play

- Package: `com.zeka.woph`.
- Version: `0.2.5-rc`, versionCode **8**.
- Release name: `0.2.5-rc · Audio & Learning Update`.
- Existing closed testing track: **Alpha**, track ID `4699913104822799236`.
- Release ID: `5`. Rollout requested: 100% of eligible Alpha testers.
- Console confirmed **Perubahan yang sedang ditinjau**, with automatic quick checks running before review dispatch. Approval and tester availability of version 8 are not yet confirmed.
- Managed publishing remains off. No production release was submitted.
- Existing tester selection and countries were retained. Dashboard observed 12 testers continuously opted in for 11 days before this submission; no tester list or enrollment changes were made.
- English and Indonesian release notes saved. Only this Alpha release was submitted.
- One nonblocking warning: no deobfuscation mapping. Release source has `minifyEnabled false`; no mapping was fabricated.

## Deployed service

Updated the existing isolated WOPH Compose service, preserving its volume, runtime configuration and secret mounts. Host verification used the previously verified `.tools/biznet-known-hosts` pin with strict checking.

- Image: `woph-account:alpha8-20261118-82db63464dee`.
- Source archive SHA-256: `82db63464dee810e4a2220a069db1e544170f173a168b9d2029dd674b0788c1f`.
- Release directory: `/home/zekaadmin/woph/releases/alpha8-20261118`.
- Existing approved infrastructure recovery service ran before replacement. New container passed health checks; previous image `woph-account:alpha7-20261111` remains available for rollback.
- Live backend source hash matches local: `cca879aa9c46e5d9238b64d1828973ef0ce07723c08ddbd24bcadfa64eb29eba`.
- Fresh audit: Indonesia, backup key 32 bytes / mode 0400 / UID 10001, recovery directory mode 0700, maximum retention seven days.
- HTTPS health/privacy/deletion pages passed. Live lesson script, audio manifest and selected English/Indonesian audio match source bytes. Requests for `.env` paths return 404.

## Artifact and checks

`output/WOPH-Alpha-v8-20261118.aab`: 2,369,266 bytes; SHA-256 `0e5f298b9e3b47cf012c4861f0690f530d729b0f7158430a596f3605e4b130e6`.

Bundletool validation, manifest package/version/API-36 checks, signature verification, archive integrity, lintVital and publish preflight passed. No `.env` file is present. This is the connected closed-testing client; lesson assets are served from the updated WOPH service.

170 frontend tests and 104 backend tests passed. Physical Android sample playback and owner sample listening passed; see `AUDIO-REPAIR-2026-11-18.md`. Full-catalog educator phonics listening remains deferred under the existing closed-testing route. Billing remains disabled for this track.

Evidence: `artifacts/release-alpha8-20261118/` contains source inventory, server-security audit, live HTTPS checks, final-artifact verification, publish preflight, release notes, `submission.json`, and `play-console-submitted.jpg`.
