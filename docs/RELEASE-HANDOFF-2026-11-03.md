# Release preparation checkpoint — production preparation resumed

Identity decisions: Don Yaku Studio publishes; Zeka Edu Studio develops and controls data;
Play Console manager zekaeduplay@gmail.com; public privacy/support admin@zeka.co.id.
User approved existing Biznet GIO infrastructure, same as Zeka123, with WOPH data isolated.
Local documentation records West Java; fresh server and recovery-copy residency still unverified.

Audit access: recorded recovery SSH identity rejected. Auto-review initially rejected alternate
identity probing; user explicitly authorized read-only zeka-biznet-codex, and that attempt was allowed
but also rejected by the server's public-key authentication. No additional keys tried, no host-key
bypass, no DNS/server/account changes. Repair access through the operator's Biznet console first.

Prepared deployment: deploy/biznet Docker/Compose/Nginx, separate WOPH volume/key, secret-file reader,
explicit proxy trust, request timeouts and HEAD isolation. Not built/deployed. SMTP provider/credentials,
actual DNS/TLS and deletion-aware infrastructure backup retention remain unresolved. Do not silently
copy the existing Zeka123 fourteen-day host backup job or use its family DB/Firebase credentials.

Audio: current 1,788-file baseline inventory initially had no per-file commercial/listening evidence.
New preview care clips were subsequently generated. Run scripts/audit-audio-rights.py to refresh.
Preflight now checks per-file hashes/evidence, not just a checkbox. AUDIO-RELEASE-OPTIONS.md records
research candidates; none has been installed or cleared. Azure commercial output rights currently
require paid-tier customers; do not assume free tier is a commercial solution.

Latest Console checkpoint: owner created WOPH (app 4975460938045232629, package com.zeka.woph).
Six of eleven setup tasks now completed; EN/ID listing text/icon are drafts, IARC saved, ten countries
saved for Alpha. Production is still locked; subscriptions await first package upload. See
CONSOLE-CHECKPOINT-2026-11-03.md for exact remaining dependencies and evidence. Earlier access-denied
notes below are historical, resolved for this app; they are not current blockers.

Pet audit and care changes are complete in source. Four directional passes are required at every
dirt spot; one swipe or stationary holding does not clean it. See PET-FIT-AND-CARE-AUDIT-2026-11-03.md.
User has now authorized continuing toward production. No new APK/AAB, upload key, live billing or
Console submission has been made. User subsequently opened the authenticated Don Yaku Studio dashboard;
it identifies a personal account. Create app was attempted and Console explicitly rejected the action
because the current user lacks permission to create apps. Only Zeka123 is visible in the accessible app
list. User will ask the owner to create WOPH and grant access; no permissions or Zeka123 were changed.
Proposed HTTPS health/policy/deletion URLs could not be
verified through the browsing tool; this is not proof that the origin itself is down.

Package ID is com.zeka.woph; .dev is only the debug preview. Separate closed-testing and production
gates now prevent disabled Billing from being accepted for the agreed paid production release.
Gradle release tasks call the gate too, so the PowerShell wrapper cannot be bypassed accidentally.
Build phase omits final-artifact pre-launch evidence; publish phase requires it after an internal-track
candidate upload. Production versionName no longer contains a hardcoded preview suffix.

Subscription response validation now checks approved product/base plans, parent-account binding and
expiry timezone. Billing remains disabled: this policy hardening does not implement live purchases,
automatic entitlement refresh, acknowledgement delivery or RTDN. Publisher handoff is in
PUBLISHER-HANDOFF-2026-11-03.md. Do not mark readiness flags true without actual evidence.
