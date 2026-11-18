# WOPH infrastructure recovery

Operator: Zeka Edu Studio. Approval: 4 November 2026, maximum seven days, Indonesia only.

## Scope and location
Encrypted SQLite recovery copies reside at /data/infrastructure-recovery in the existing woph_family-data Docker volume, on the verified Biznet GIO West Java VM. No foreign or offsite copy is configured by this tool. This same-host copy does not protect against loss of the VM/disk or encryption key. Provider-level snapshots remain a separate audit item.

The encryption key stays in /home/zekaadmin/woph-secrets/backup-key and is mounted read-only; no key is embedded in a snapshot. Infrastructure encryption derives a distinct key from it using HKDF context separation. Keep the external recovery-epoch.json outside every database snapshot. Never recreate or roll back that epoch to make an old snapshot acceptable. Losing the epoch requires starting a new epoch and discarding all prior snapshots, not restoring them.

## Retention and deletion
Daily snapshot timer: 02:00 UTC / 09:00 Asia/Jakarta. Purge: every 15 minutes while host/service runs, and before API startup. Snapshots expire after six days 23 hours, leaving a one-hour scheduling margin below the approved seven-day maximum. Unavailable hosts cannot execute deletion jobs; purge runs after restart.

Account deletion, child-profile deletion and manual account-backup deletion advance the durable external epoch before their database transaction commits. The snapshot writer acquires BEGIN IMMEDIATE and holds it while creating a consistent SQLite copy and reading the epoch. Every earlier snapshot is then ineligible for restoration and scheduled for removal; this deliberately invalidates all family snapshots, including other families, to avoid resurrecting deleted data. A fresh snapshot restores recovery coverage. A rolled-back deletion may conservatively invalidate copies. Missing/invalid epoch prevents deletion rather than silently omitting the guard.

## Restoration procedure (operator only)
1. Stop only the WOPH API and its recovery timers. Keep the current external epoch and encryption key. Do not replace the whole Docker volume from an old VM snapshot.
2. Use a one-off container from the current WOPH image with the existing volume, key mount and ID environment. Run infrastructure_recovery.py prepare-restore with --state, --directory, --key-file, --source, an unused --output, and --offline-service-stopped. This prepares a new file; it never replaces the active DB.
3. The tool rejects expired, deletion-invalidated or corrupted copies; checks SQLite integrity and foreign keys; and strips old sessions, password resets and verification tokens. Never bypass these checks or edit the epoch to accept a copy.
4. Inspect only non-sensitive validation results. Preserve the current DB separately under the same privacy policy. An operator must deliberately activate the prepared DB while the service is stopped; this is not automated. Confirm the epoch still matches immediately before activation.
5. Start WOPH, verify health, login, profiles and synthetic backup/restore/deletion acceptance. Resume only its timers. Do not touch Zeka123 services.

## Evidence
Seven dedicated local recovery tests plus API deletion regressions are included in the 76 passing backend tests. A separate Linux image smoke test confirmed synthetic encrypted roundtrip, old-session revocation, deletion-invalidated restore rejection and purge without production data or network. This is not a physical two-device acceptance test or proof of offsite recovery.
