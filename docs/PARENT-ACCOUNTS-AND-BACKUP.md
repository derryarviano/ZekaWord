# Parent accounts, multi-child profiles and cross-device backup

Decision record, 3 November 2026: publisher Don Yaku Studio; developer and data controller
Zeka Edu Studio; public support/privacy admin@zeka.co.id. User approved full answer-history
backup, no photos or recordings; production storage Indonesia only. Another region needs a
new decision. Don Yaku Studio is not granted family-data access by being the publisher.

## Parent flow
1. Parent creates an email/password account, then verifies email from the one-use emailed link.
2. Parent creates up to eight child profiles (nickname and age band, not legal name/birth date).
3. Child chooses a profile and plays. Modern practice stays local until parent chooses Backup.
4. Parent unlocks with account password, reviews profile/session counts and full-history consent.
5. Backup uploads that account's practice, answers, coins, owned/equipped pet items, pet state and
   created books. Existing server child names/settings are read from the account on sign-in.
6. On another device, same parent signs in, unlocks Parent area, reviews backup and chooses Restore.
   Restore replaces only profiles in that snapshot, preserving other families on the device.
   An interrupted activity restores as stopped, never as an unearned completion/reward.
7. Existing cloud revision must match the device's last confirmed revision before replacement.
   If another device saved newer progress, restore first. First version has explicit manual backup,
   not live automatic merging. Unsaved local history can be replaced only after confirmation.
8. Parent may delete backup while keeping local practice, delete one profile, or delete family account.
   Account deletion is also available outside the installed app at /delete-account.html.

## Scope and limits
Practice storage retains the latest 500 sessions per installation; this is not an indefinite learning
archive. Books keep up to 20 per profile; payload capped at 8 MiB. Sessions retain up to 300 answer
records. Parent PINs, time-limit device settings, login credentials/cookies and microphone material
never travel in the snapshot. Time-limit policy must be configured separately on each device.
Coins and reward-claim IDs move together to avoid awarding the same lesson twice. Purchases,
when eventually enabled, require Google Play entitlement verification and are not backup currency.
Earlier legacy missions already live on the account server; they are not duplicated in local snapshot.
Local restore journals roll back all three stores on write failure and recover before practice loads.

## Preview versus production
The existing offline APK com.zeka.woph.dev uses a separate app ID/origin and no connected parent
account. Its data does not automatically migrate into com.zeka.woph. The new closedTesting build
loads the configured HTTPS account backend, has no .dev suffix and disables native Billing.
It requires internet for app loading; offline connected-app caching is not implemented. Do not market
this first account build as fully offline. No APK/AAB from earlier sessions includes these changes.

## Deployment not yet done
Production needs Indonesia host and volume, TLS URL, SMTP verification/reset delivery, protected
AES key, deletion-aware recovery policy, operational access controls and real two-device tests.
The flag ID alone does not establish residency. No family data uploaded, no provider provisioned.
Run scripts/play-preflight.py to see explicit readiness failures; never switch false readiness
attestations until evidence exists. See PLAY-CONSOLE-PREPARATION.md.

## Zeka123 interaction pattern adopted
Read-only reference: ZEKA123/flutter_app/lib/screens/entry_auth_screen.dart and family_entry.dart.
Only account and profile selection behavior is adapted: one input per step (email, then password),
verification screen in production, a clear child chooser before entering play, parent-protected profile
creation. WOPH keeps its own onboarding questions, benefits summary, Wopi artwork and game flow.
No Firebase dependency, provider, cross-app account sharing or Zeka123 family data was imported.
WOPH retains its stronger existing 10-character password minimum, not Zeka123's six-character rule.

## Cosmetic pet care update
Pet state now optionally includes lastBrushedAt, so completed brushing is consistent after restore.
Existing snapshots without that field remain valid and initialize a clean timestamp when viewed.
Partial gesture positions and microphone data are not stored in the account backup.
