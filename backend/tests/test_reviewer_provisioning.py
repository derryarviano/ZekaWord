import importlib.util,sqlite3,sys,unittest
from pathlib import Path
from contextlib import closing
ROOT=Path(__file__).resolve().parents[2];sys.path.insert(0,str(ROOT/'backend'))
import family_backup
spec=importlib.util.spec_from_file_location('review_provision',ROOT/'scripts/provision-play-reviewer.py');review=importlib.util.module_from_spec(spec);spec.loader.exec_module(review)

class ReviewerProvisioningTests(unittest.TestCase):
    def setUp(self):
        self.db=sqlite3.connect(':memory:');self.db.executescript((ROOT/'backend/migrations/001_initial.sql').read_text());family_backup.initialize(self.db)
    def tearDown(self):self.db.close()
    def test_demo_is_parent_only_verified_and_has_account_scoped_access(self):
        result=review.provision(self.db,review.EMAIL,'Synthetic-review-passphrase-2026',now=100)
        self.assertFalse(result['emailSent']);self.assertEqual(self.db.execute('SELECT role FROM accounts').fetchone()[0],'parent')
        self.assertEqual(self.db.execute('SELECT count(*) FROM verified_accounts').fetchone()[0],1)
        self.assertEqual(self.db.execute('SELECT account_id,provider FROM entitlements').fetchone(),(review.ACCOUNT,'review'))
        review.provision(self.db,review.EMAIL,'Synthetic-review-passphrase-2026',now=200)
        self.assertEqual(self.db.execute('SELECT count(*) FROM accounts').fetchone()[0],1)
        self.assertEqual(self.db.execute('SELECT count(*) FROM profiles').fetchone()[0],1)
    def test_other_accounts_and_credentials_cannot_be_overwritten(self):
        with self.assertRaises(ValueError):review.provision(self.db,'actual-family@example.test','Synthetic-review-passphrase-2026')
        review.provision(self.db,review.EMAIL,'Synthetic-review-passphrase-2026')
        original=self.db.execute('SELECT password FROM accounts').fetchone()[0]
        with self.assertRaises(ValueError):review.provision(self.db,review.EMAIL,'Different-review-passphrase-2026')
        self.assertEqual(self.db.execute('SELECT password FROM accounts').fetchone()[0],original)
    def test_weak_password_rejected_without_account(self):
        with self.assertRaises(ValueError):review.provision(self.db,review.EMAIL,'short')
        self.assertEqual(self.db.execute('SELECT count(*) FROM accounts').fetchone()[0],0)
if __name__=='__main__':unittest.main()
