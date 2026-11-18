import sqlite3,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import parental_consent as consent,family_backup

class ConsentTests(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:');self.db.row_factory=sqlite3.Row;self.db.execute('PRAGMA foreign_keys=ON')
        self.db.executescript((Path(__file__).resolve().parents[1]/'migrations/001_initial.sql').read_text());family_backup.initialize(self.db);consent.initialize(self.db)
        self.db.execute("INSERT INTO accounts VALUES('parent','parent@example.test','fixture-hash','parent',1)")
    def tearDown(self):self.db.close()
    def verify(self):self.db.execute("INSERT INTO verified_accounts VALUES('parent',2)")
    def accept(self,**kwargs):self.verify();return consent.accept(self.db,'parent',consent.VERSION,True,**kwargs)
    def test_production_gate_requires_both_verification_and_consent(self):
        with self.assertRaises(consent.ConsentError):consent.require(self.db,'parent',True)
        self.verify()
        with self.assertRaises(consent.ConsentError):consent.require(self.db,'parent',True)
        consent.accept(self.db,'parent',consent.VERSION,True);consent.require(self.db,'parent',True)
    def test_consent_cannot_be_inferred_from_email_or_string_flag(self):
        self.verify()
        for version,accepted in [(consent.VERSION,False),(consent.VERSION,'true'),('old-version',True)]:
            with self.assertRaises(consent.ConsentError):consent.accept(self.db,'parent',version,accepted)
        self.assertEqual(self.db.execute('SELECT count(*) FROM parent_consents').fetchone()[0],0)
    def test_duplicate_acceptance_does_not_move_followup_or_send_twice(self):
        self.accept(now=100);consent.accept(self.db,'parent',consent.VERSION,True,now=9999)
        self.assertEqual(self.db.execute('SELECT accepted,confirmation_due FROM parent_consents').fetchone()[:],(100,86500))
        sent=[];self.assertEqual(consent.deliver_due(self.db,sent.append,now=86499)['sent'],0)
        self.assertEqual(consent.deliver_due(self.db,sent.append,now=86500)['sent'],1)
        self.assertEqual(consent.deliver_due(self.db,sent.append,now=90000)['sent'],0)
        self.assertEqual(sent,['parent@example.test'])
    def test_review_fixture_never_schedules_parent_email(self):
        self.accept(source='review-fixture',now=100)
        self.assertIsNone(self.db.execute('SELECT confirmation_due FROM parent_consents').fetchone()[0])
        self.assertEqual(consent.deliver_due(self.db,lambda email:self.fail('Synthetic reviewer must not receive email'),now=999999)['sent'],0)
    def test_withdrawal_removes_child_records_and_cancels_notice(self):
        self.accept(now=100);self.db.execute("INSERT INTO profiles VALUES('child','parent','Synthetic','{}')")
        result=consent.revoke(self.db,'parent',now=200)
        self.assertFalse(result['accepted']);self.assertTrue(result['revoked'])
        self.assertEqual(self.db.execute('SELECT count(*) FROM profiles').fetchone()[0],0)
        self.assertFalse(family_backup.status(self.db,'parent')['available'])
        self.assertEqual(consent.deliver_due(self.db,lambda email:self.fail('Revoked consent must not receive notice'),now=999999)['sent'],0)
        with self.assertRaises(consent.ConsentError):consent.require(self.db,'parent',True)
        self.assertEqual(self.db.execute('SELECT count(*) FROM accounts').fetchone()[0],1)
    def test_ambiguous_smtp_failure_is_not_automatically_resent(self):
        self.accept(now=100);calls=[]
        def failed(email):calls.append(email);raise OSError('Potentially sensitive provider detail must not be stored')
        self.assertEqual(consent.deliver_due(self.db,failed,now=86500)['failed'],1)
        self.assertEqual(consent.deliver_due(self.db,failed,now=999999)['failed'],0)
        self.assertEqual(len(calls),1);self.assertEqual(self.db.execute('SELECT confirmation_error FROM parent_consents').fetchone()[0],'OSError')
    def test_account_deletion_cascades_consent_metadata(self):
        self.accept();self.db.execute("DELETE FROM accounts WHERE id='parent'")
        self.assertEqual(self.db.execute('SELECT count(*) FROM parent_consents').fetchone()[0],0)

if __name__=='__main__':unittest.main()
