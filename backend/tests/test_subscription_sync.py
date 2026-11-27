import datetime
import hashlib
import sqlite3
import sys
import unittest
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import subscription_sync as sync
from google_play_api import PlayTokenGone


class SyncTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.execute('PRAGMA foreign_keys=ON')
        self.db.executescript('''CREATE TABLE accounts(id TEXT PRIMARY KEY);
            INSERT INTO accounts VALUES('parent');INSERT INTO accounts VALUES('other');
            CREATE TABLE entitlements(account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,
            provider TEXT,state TEXT,expires REAL,token_hash TEXT UNIQUE);''')
        sync.initialize(self.db)
        self.cipher = AESGCM(AESGCM.generate_key(bit_length=256))
        self.now = 1800000000
        self.expiry = self.now + 86400

    def tearDown(self):
        self.db.close()

    def remember(self, token='synthetic-token', expiry=None):
        expiry = self.expiry if expiry is None else expiry
        sync.apply_entitlement(self.db, 'parent', sync.token_hash(token), 'active', expiry, self.now)
        sync.remember(self.db, self.cipher, 'parent', token, 'active', expiry, self.now)
        self.db.commit()

    def data(self, state='ACTIVE', expiry=None, account='parent', ack='ACKNOWLEDGED'):
        date = datetime.datetime.fromtimestamp(self.expiry if expiry is None else expiry, datetime.timezone.utc)
        return {'externalAccountIdentifiers': {'obfuscatedExternalAccountId': hashlib.sha256(account.encode()).hexdigest()},
                'subscriptionState': 'SUBSCRIPTION_STATE_' + state,
                'acknowledgementState': 'ACKNOWLEDGEMENT_STATE_' + ack,
                'lineItems': [{'productId': 'woph_family', 'offerDetails': {'basePlanId': 'monthly'}, 'expiryTime': date.isoformat()}]}

    def run_sync(self, data=None, error=None, ack_error=False, before=None):
        case = self
        class Client:
            acknowledged = 0
            def get(self, token):
                case.assertEqual(token, 'synthetic-token')
                if before: before()
                if error: raise error
                return data
            def acknowledge(self, token):
                if ack_error: raise RuntimeError('synthetic outage')
                self.acknowledged += 1
        client = Client()
        result = sync.reconcile(self.db, self.cipher, client, self.now)
        return result, client

    def test_encrypted_receipt_and_account_cascade(self):
        self.remember()
        blob = self.db.execute('SELECT ciphertext FROM billing_tokens').fetchone()[0]
        self.assertNotIn(b'synthetic-token', blob)
        with self.assertRaises(PermissionError):
            sync.remember(self.db, self.cipher, 'other', 'synthetic-token', 'active', self.expiry, self.now)
        self.db.execute("DELETE FROM accounts WHERE id='parent'")
        self.assertEqual(self.db.execute('SELECT count(*) FROM billing_tokens').fetchone()[0], 0)

    def test_renewal_extends_and_cancellation_preserves_paid_expiry(self):
        for state in ['ACTIVE', 'CANCELED', 'IN_GRACE_PERIOD']:
            with self.subTest(state=state):
                self.remember()
                result, _ = self.run_sync(self.data(state, self.expiry + 86400))
                self.assertEqual(result['checked'], 1)
                self.assertEqual(self.db.execute('SELECT expires FROM entitlements').fetchone()[0], self.expiry + 86400)

    def test_hold_pause_expiry_and_refund_remove_paid_access(self):
        for state, expected in [('ON_HOLD', 'on-hold'), ('PAUSED', 'paused'), ('EXPIRED', 'expired')]:
            with self.subTest(state=state):
                self.remember()
                self.run_sync(self.data(state))
                self.assertEqual(self.db.execute('SELECT state FROM entitlements').fetchone()[0], expected)
        self.remember()
        self.run_sync(error=PlayTokenGone())
        state, expiry = self.db.execute('SELECT state,expires FROM entitlements').fetchone()
        self.assertEqual(state, 'expired')
        self.assertLessEqual(expiry, self.now)

    def test_unacknowledged_verified_purchase_is_acknowledged(self):
        self.remember()
        result, client = self.run_sync(self.data(ack='PENDING'))
        self.assertEqual((result['acknowledged'], client.acknowledged), (1, 1))

    def test_ack_failure_retries_without_extending_unverified_access(self):
        self.remember()
        result, _ = self.run_sync(self.data(ack='PENDING'), ack_error=True)
        self.assertEqual(result['failed'], 1)
        self.assertEqual(self.db.execute('SELECT next_check FROM billing_tokens').fetchone()[0], self.now + 60)

    def test_outage_or_wrong_owner_never_extends_entitlement(self):
        for data, error in [(None, RuntimeError('provider secret')), (self.data(account='other'), None)]:
            self.remember()
            result, _ = self.run_sync(data, error)
            self.assertEqual(result['failed'], 1)
            self.assertEqual(self.db.execute('SELECT expires FROM entitlements').fetchone()[0], self.expiry)

    def test_tampering_is_rejected(self):
        self.remember()
        self.db.execute("UPDATE billing_tokens SET ciphertext=x'000102'")
        self.db.commit()
        result, _ = self.run_sync(self.data())
        self.assertEqual(result['failed'], 1)

    def test_deleted_account_is_not_resurrected_after_google_request(self):
        self.remember()
        def delete():
            self.db.execute("DELETE FROM accounts WHERE id='parent'")
            self.db.commit()
        result, _ = self.run_sync(self.data(), before=delete)
        self.assertEqual(result['checked'], 0)
        self.assertEqual(self.db.execute('SELECT count(*) FROM entitlements').fetchone()[0], 0)

    def test_receipt_deleted_at_retention_boundary(self):
        self.remember(expiry=self.now - sync.RETENTION + 1)
        result = sync.reconcile(self.db, self.cipher, object(), self.now + 1)
        self.assertEqual(result['purged'], 1)
        sync.remember(self.db, self.cipher, 'parent', 'old-token', 'expired', self.now - sync.RETENTION, self.now)
        self.assertEqual(self.db.execute('SELECT count(*) FROM billing_tokens').fetchone()[0], 0)

    def test_old_receipt_cannot_replace_newer_purchase(self):
        self.remember()
        self.db.execute('UPDATE entitlements SET token_hash=?,expires=?', (sync.token_hash('newer-token'), self.expiry + 86400))
        self.db.commit()
        self.run_sync(self.data('EXPIRED', self.now - 1))
        self.assertEqual(self.db.execute('SELECT token_hash FROM entitlements').fetchone()[0], sync.token_hash('newer-token'))
