# Account and backup security — release preparation

Parent email/password auth uses salted PBKDF2 hashes, expiring hashed HttpOnly SameSite=Strict
sessions and an additional five-minute parent unlock. Production cookies are Secure. POST
requests reject cross-origin/cross-site origins. The service bounds JSON body sizes and backup
schemas. Password reset invalidates sessions. Verification tokens are hashed, expiring, single-use.

Family queries scope by authenticated account. Child profile mutation and backup access require
parent unlock. Cloud deletion additionally requires the password. Backup is a strict whitelist,
not a dump of browser storage. No child media, transcripts, parent PINs or credentials enter it.
AES-256-GCM uses a random 12-byte nonce with account ID and revision as authenticated data.
It protects snapshot contents at rest; server operators holding the key can decrypt them.
It is NOT end-to-end encryption. Account/profile metadata remains in SQLite and requires
host-volume encryption and access controls. Keys must be stored outside the DB, repository,
mobile app, logs and shared folders. Rotation must re-encrypt existing snapshots atomically;
do not simply replace the key or overwrite undecryptable backups.

Optimistic revision matching prevents stale-device overwrite. Deletion retains a payload-free
revision marker until account deletion. Profile deletion re-encrypts the snapshot without that
profile; account deletion cascades. SQLite secure_delete is enabled, but this does not sanitize
host snapshots, SSD history or copies on other devices. Before live deployment, document and
implement infrastructure backup expiry and deletion replay after disaster recovery. Proposed
policy: retain no infrastructure family-data copies until an approved deletion-aware recovery
process exists. Do not silently enable provider snapshots outside Indonesia.

Deploy only in Indonesia; an environment flag is a guard, not proof of physical residency.
Verify provider region, replicas, backup locations, subprocessors and SMTP processing separately.
No hosting provider or SMTP provider is activated yet. Place TLS/rate limiting/request-size
controls before the private stdlib HTTP service. Disable body/token/query logging, restrict DB
permissions, patch host dependencies, monitor health without child identifiers, and test restore.
Do not activate admin audio generation with real family data; external TTS requests are only
curriculum scripts, never microphone input. OpenAI/Azure keys must not ship to clients.

Open risks before production: independent security review; real-device WebView checks;
verified provider contracts/retention; verified email deliverability; account recovery; operations
and deletion runbook. Source tests cannot prove these external controls.
