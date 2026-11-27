from contextlib import closing
import base64,json,os,secrets,sqlite3,sys,tempfile,time,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import recovery_guard as guard
import infrastructure_recovery as recovery

class RecoveryTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.root=Path(self.tmp.name)
        self.db=self.root/'live.sqlite3';self.state=self.root/'epoch.json';self.folder=self.root/'snapshots';self.key=self.root/'key'
        self.key.write_text(base64.b64encode(secrets.token_bytes(32)).decode());self.key.chmod(0o600)
        guard.write_epoch(self.state,secrets.token_hex(32))
        db=sqlite3.connect(self.db)
        db.executescript("CREATE TABLE accounts(id TEXT PRIMARY KEY);INSERT INTO accounts VALUES('synthetic');CREATE TABLE sessions(token TEXT);INSERT INTO sessions VALUES('old-session');")
        db.close()
    def tearDown(self):self.tmp.cleanup()
    def snapshot(self,now=None):return self.folder/recovery.snapshot(self.db,self.state,self.folder,self.key,now=now)['snapshot']
    def test_roundtrip_revokes_sessions_and_does_not_replace_live_db(self):
        snap=self.snapshot();output=self.root/'prepared.sqlite3'
        recovery.prepare_restore(snap,self.state,self.key,output)
        with closing(sqlite3.connect(output)) as db, db:
            self.assertEqual(db.execute('SELECT id FROM accounts').fetchone()[0],'synthetic')
            self.assertEqual(db.execute('SELECT count(*) FROM sessions').fetchone()[0],0)
        with closing(sqlite3.connect(self.db)) as db, db:self.assertEqual(db.execute('SELECT count(*) FROM sessions').fetchone()[0],1)
    def test_deletion_rejects_old_snapshot_and_new_snapshot_has_no_deleted_account(self):
        old=self.snapshot()
        with closing(sqlite3.connect(self.db)) as db, db:
            guard.invalidate(db,self.state);db.execute('DELETE FROM accounts')
        with self.assertRaises(ValueError):recovery.prepare_restore(old,self.state,self.key,self.root/'forbidden.sqlite3')
        new=self.snapshot();out=self.root/'safe.sqlite3';recovery.prepare_restore(new,self.state,self.key,out)
        with closing(sqlite3.connect(out)) as db, db:self.assertEqual(db.execute('SELECT count(*) FROM accounts').fetchone()[0],0)
        self.assertEqual(recovery.purge(self.folder,self.state),1)
        self.assertTrue(new.exists());self.assertFalse(old.exists())
    def test_missing_epoch_fails_closed_before_delete(self):
        self.state.unlink()
        with closing(sqlite3.connect(self.db)) as db, db:
            with self.assertRaises(guard.RecoveryError):guard.invalidate(db,self.state)
            self.assertEqual(db.execute('SELECT count(*) FROM accounts').fetchone()[0],1)
    def test_rolled_back_delete_conservatively_invalidates_snapshot(self):
        snap=self.snapshot();db=sqlite3.connect(self.db)
        try:guard.invalidate(db,self.state);db.execute('DELETE FROM accounts');db.rollback()
        finally:db.close()
        with self.assertRaises(ValueError):recovery.prepare_restore(snap,self.state,self.key,self.root/'old.sqlite3')
    def test_expiry_purges_only_managed_files(self):
        now=time.time();snap=self.snapshot(now=now);other=self.folder/'keep.txt';other.write_text('unrelated')
        with self.assertRaises(ValueError):recovery.prepare_restore(snap,self.state,self.key,self.root/'expired.sqlite3',now=now+recovery.RETENTION)
        self.assertEqual(recovery.purge(self.folder,self.state,now=now+recovery.RETENTION),1)
        self.assertTrue(other.exists())
    def test_tampering_does_not_create_restore_output(self):
        snap=self.snapshot();blob=bytearray(snap.read_bytes());blob[-1]^=1;snap.write_bytes(blob);out=self.root/'tampered.sqlite3'
        with self.assertRaises(Exception):recovery.prepare_restore(snap,self.state,self.key,out)
        self.assertFalse(out.exists())
    def test_existing_output_is_never_overwritten(self):
        snap=self.snapshot();out=self.root/'existing';out.write_text('keep')
        with self.assertRaises(ValueError):recovery.prepare_restore(snap,self.state,self.key,out)
        self.assertEqual(out.read_text(),'keep')

    def test_receipts_excluded_and_restored_paid_access_requires_verification(self):
        with closing(sqlite3.connect(self.db)) as db, db:
            db.executescript("CREATE TABLE billing_tokens(ciphertext BLOB);INSERT INTO billing_tokens VALUES('receipt-secret-sentinel');CREATE TABLE entitlements(provider TEXT,state TEXT,expires REAL);INSERT INTO entitlements VALUES('google','active',9999999999);")
        snap=self.snapshot();out=self.root/'receipts.sqlite3'
        # Inspect the decrypted snapshot before restore sanitation as well.
        import zlib
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        meta,aad,encrypted=recovery.header(snap)
        plain=zlib.decompress(AESGCM(recovery.key(self.key)).decrypt(base64.b64decode(meta['nonce']),encrypted,aad))
        self.assertNotIn(b'receipt-secret-sentinel',plain)
        recovery.prepare_restore(snap,self.state,self.key,out)
        with closing(sqlite3.connect(out)) as db, db:
            self.assertEqual(db.execute('SELECT count(*) FROM billing_tokens').fetchone()[0],0)
            self.assertEqual(db.execute('SELECT state,expires FROM entitlements').fetchone(),('pending',0))
        with closing(sqlite3.connect(self.db)) as db, db:
            self.assertEqual(db.execute('SELECT count(*) FROM billing_tokens').fetchone()[0],1)

if __name__=='__main__':unittest.main()
