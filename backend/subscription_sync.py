"""Encrypted receipt retention and periodic authoritative subscription checks."""
import hashlib
import secrets
import time
from subscription_policy import validate_subscription
from google_play_api import PlayTokenGone

INTERVAL = 300
RETENTION = 30 * 86400 - 3600  # Safety margin below the approved 30-day maximum.


def initialize(db):
    db.executescript('''CREATE TABLE IF NOT EXISTS billing_tokens (
        token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
        ciphertext BLOB NOT NULL, expires REAL NOT NULL, state TEXT NOT NULL,
        checked REAL NOT NULL, next_check REAL NOT NULL, attempts INTEGER NOT NULL DEFAULT 0);
        CREATE INDEX IF NOT EXISTS billing_tokens_due ON billing_tokens(next_check);''')


def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def aad(account, digest):
    return ('woph-play-receipt-v1:' + account + ':' + digest).encode()


def apply_entitlement(db, account, digest, state, expires, now):
    # Replaying an old receipt must not replace a newer paid subscription.
    db.execute('''INSERT INTO entitlements VALUES(?,?,?,?,?)
        ON CONFLICT(account_id) DO UPDATE SET provider=excluded.provider,state=excluded.state,
            expires=excluded.expires,token_hash=excluded.token_hash
        WHERE entitlements.token_hash=excluded.token_hash OR entitlements.provider!='google'
            OR entitlements.state NOT IN ('active','canceled','grace')
            OR entitlements.expires<=? OR excluded.expires>=entitlements.expires''',
        (account, 'google', state, expires, digest, now))


def remember(db, cipher, account, token, state, expires, now=None):
    now = time.time() if now is None else now
    digest = token_hash(token)
    owner = db.execute('SELECT account_id FROM billing_tokens WHERE token_hash=?', (digest,)).fetchone()
    if owner and owner[0] != account:
        raise PermissionError('Purchase already linked')
    # Already past retention: update entitlement but never keep the token.
    if expires <= now - RETENTION:
        db.execute('DELETE FROM billing_tokens WHERE token_hash=? AND account_id=?', (digest, account))
        return
    nonce = secrets.token_bytes(12)
    encrypted = nonce + cipher.encrypt(nonce, token.encode(), aad(account, digest))
    db.execute('''INSERT INTO billing_tokens VALUES(?,?,?,?,?,?,?,0)
        ON CONFLICT(token_hash) DO UPDATE SET ciphertext=excluded.ciphertext,
        expires=excluded.expires,state=excluded.state,checked=excluded.checked,
        next_check=excluded.next_check,attempts=0''',
        (digest, account, encrypted, expires, state, now, now))


def reconcile(db, cipher, client, now=None, limit=100):
    now = time.time() if now is None else now
    db.execute('PRAGMA secure_delete=ON')
    purged = db.execute('DELETE FROM billing_tokens WHERE expires<=?', (now-RETENTION,)).rowcount
    db.commit()
    rows = db.execute('''SELECT token_hash,account_id,ciphertext,expires,attempts
        FROM billing_tokens WHERE next_check<=? ORDER BY next_check LIMIT ?''', (now, limit)).fetchall()
    result = {'checked': 0, 'failed': 0, 'purged': purged, 'acknowledged': 0}
    for digest, account, encrypted, old_expiry, attempts in rows:
        acknowledge_failed = False
        try:
            token = cipher.decrypt(encrypted[:12], encrypted[12:], aad(account, digest)).decode()
            try:
                data = client.get(token)
                state, expires = validate_subscription(data, account)
                if (data.get('acknowledgementState') == 'ACKNOWLEDGEMENT_STATE_PENDING'
                        and state in ('active', 'canceled', 'grace') and expires > now):
                    try:
                        client.acknowledge(token)
                        result['acknowledged'] += 1
                    except Exception:
                        acknowledge_failed = True
            except PlayTokenGone:
                state, expires = 'expired', min(now, old_expiry)
            db.execute('BEGIN IMMEDIATE')
            if not db.execute('SELECT 1 FROM billing_tokens WHERE token_hash=? AND account_id=?', (digest, account)).fetchone():
                db.rollback()
                continue  # Account or receipt deleted while Google request was in flight.
            apply_entitlement(db, account, digest, state, expires, now)
            if expires <= now - RETENTION:
                db.execute('DELETE FROM billing_tokens WHERE token_hash=?', (digest,))
                result['purged'] += 1
            else:
                db.execute('''UPDATE billing_tokens SET expires=?,state=?,checked=?,next_check=?,attempts=?
                    WHERE token_hash=?''', (expires, state, now, now + (60 if acknowledge_failed else INTERVAL),
                                          1 if acknowledge_failed else 0, digest))
            db.commit()
            result['checked'] += 1
            if acknowledge_failed:
                result['failed'] += 1
        except Exception:
            db.rollback()
            # No secret, provider error, account identity or token enters output/logs.
            db.execute('UPDATE billing_tokens SET attempts=attempts+1,next_check=? WHERE token_hash=?',
                       (now + min(3600, 60 * 2**min(attempts, 6)), digest))
            db.commit()
            result['failed'] += 1
    return result
