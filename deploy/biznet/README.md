# WOPH on the existing Biznet GIO VPS

Prepared, not installed. User selected the same Biznet infrastructure as Zeka123.
Existing local documentation records NEO Lite, West Java, Ubuntu 24.04, Docker and host Nginx.
The live VPS has **not** been audited in this session: both the recorded recovery identity and the
explicitly authorized Codex identity were rejected by SSH. No server, DNS or family data changed.

Proposed separate hostname: **woph.zeka.co.id**. Proposed local port: **4480**.
Do not use api123's database, volumes, Firebase project, signing key or service-account credentials.
Compose project is `woph`; its volume is `woph_family-data`, runtime user UID 10001.
Zeka Edu Studio operates WOPH data; Don Yaku Studio is publisher only.

## Operator preparation — after SSH access is repaired

1. Inspect current RAM/disk/load, host Nginx config, port 4480, Docker networks and DNS. Existing
   documentation is not live evidence. Verify the actual VPS/data/recovery copies remain in Indonesia.
   Confirm `172.31.240.0/28` is unused before deploying; if changed update its single trusted gateway IP.
2. Use a NEW `/home/zekaadmin/woph` project directory and `/home/zekaadmin/woph-secrets` secret directory.
   Keep parent directory restricted. Existing apps remain online; do not run prune, remove volumes,
   overwrite global Nginx config or issue `compose down` against another project.
3. Use Python 3.12 Docker runtime from Dockerfile. Copy nonsecret examples to `runtime.env`/`compose.env`.
   Resolve SMTP host/sender/processing region using the user's chosen existing email setup. The local
   Zeka123 docs mention both Firebase and Resend, so the actual SMTP route is not assumed or copied.
4. Generate a **new 32-byte random AES key** on the host, base64 encode to the separate WOPH backup-key
   secret file. Do not reuse the Zeka123 key, print keys or regenerate after any backup exists. Keep a
   protected recovery copy under the operator's control. Set secret files to UID 10001, mode 0400 so
   the non-root runtime can read their individual read-only mounts. The database does not store the key.
5. Create the WOPH SMTP credential securely in its secret file; never put it in repository or image.
   Verify SPF/DKIM/DMARC and sender ownership before sending parent mail. Mount only WOPH secret files.
6. From this directory, `docker compose --env-file compose.env config --quiet` validates without printing
   interpolated secret values. Do not use plain `compose config` in shared logs.
7. Build tagged image and start only `woph` locally with Compose. Check internal `/api/health`, free disk,
   non-root filesystem permissions, and that port 4180 is NOT public. Do not activate public access until
   audio rights, privacy and external readiness blockers in the release checklist are resolved.
8. Add **one** new DNS record for WOPH and provision a separate certificate using the existing host's
   approved Certbot flow. Never enable the full HTTPS template before its certificate files exist.
   Install `woph-proxy.conf` as a new Nginx snippet; install `nginx-woph.conf` as a new virtual host.
   Validate `nginx -t` before reload, retain existing vhosts/certificates. No Cloudflare Tunnel is required
   by this template; existing tunnels are untouched. Do not change the existing zone's proxy setting.
9. TLS proxy overwrites forwarding headers. Backend trusts only its dedicated Docker host gateway,
   preventing spoofed IPs and avoiding one shared login limit for every parent behind the proxy.
   API/SQLite data is private; container has outbound access only for SMTP and configured services.
10. Test account creation/verification/reset, two profiles, both languages, actual backup A/restore B,
    conflict handling, profile deletion and outside-app account deletion with synthetic data first.
    Supply private dedicated reviewer credentials only after the live flow passes.

## Data retention and recovery

Application keeps only its current encrypted snapshot. Do **not** include WOPH data in the existing
Zeka123 blanket fourteen-day backup job without a deletion-aware policy and privacy disclosure.
Do not enable provider snapshots or offsite copies until locations and retention are approved.
Existing host-level snapshots may capture the WOPH volume: verify that before accepting accounts.
Deletion markers/profile purges and account deletion affect the live database, not old host snapshots.
Before going live, implement and test deletion replay/expiry for infrastructure recovery copies, or
verify such copies are disabled and disclose the resulting recovery limitation. Losing both DB and
its separate encryption key means losing backups; do not promise guaranteed disaster recovery.

## Rollback

Keep the prior immutable WOPH image tag. Roll back only the WOPH image after migration compatibility
is checked; retain its volume and key. Never restore an older family DB over live writes or deleted
accounts without reconciliation. No destructive rollback/deployment script is automated here.

## References

- Existing read-only source: ZEKA123/docs/PLATFORM_MIGRATION_20261015.md and SERVER_AUTH_AUDIT_20261024.md.
- Compose secrets: https://docs.docker.com/compose/how-tos/use-secrets/
- Nginx proxy module: https://nginx.org/en/docs/http/ngx_http_proxy_module.html
- Biznet NEO Lite: https://kb.biznetgio.com/id_ID/getting-started/getting-started-neo-lite-dan-neo-lite-pro
