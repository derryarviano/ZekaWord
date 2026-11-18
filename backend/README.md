# WOPH account service

Install with Python 3.11+ using `python -m pip install -r backend/requirements.txt`.
Run `python backend/server.py --help`; default development service binds 127.0.0.1:4180.
The service reads process environment variables, not .env automatically.

Production needs WOPH_ENV=production, WOPH_DATA_REGION=ID, WOPH_PUBLIC_URL and
WOPH_SERVER_URL set to the same real HTTPS origin, WOPH_BACKUP_KEY (base64 32 random bytes),
SMTP_HOST/FROM/USER/PASSWORD/PORT (WOPH_ prefix), and WOPH_BILLING=disabled.
Bind the service privately behind a TLS reverse proxy. Never expose the development HTTP port.
See ../docs/SECURITY.md and ../docs/PARENT-ACCOUNTS-AND-BACKUP.md.

Test with `python -m unittest discover -s backend/tests`.
Database, media and development encryption key are local ignored files under backend/data.
Development accounts need no working SMTP. Production registration fails closed without SMTP;
production backup requires verified parent email, explicit consent, Indonesia region and AES key.
No infrastructure has been deployed by these source changes.
