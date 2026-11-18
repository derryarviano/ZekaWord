import base64, copy, json, os, secrets, sqlite3, sys, tempfile, time, unittest
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import family_backup as backup
import test_service as service
Client=service.Client
import server

def snapshot(pid):
    return {'schema':1,'profiles':[{'id':pid,'practice':[{'id':'lesson-1','profileId':'profile:'+pid,'language':'en','activityId':'spelling','startedAt':1000,'activeMs':3000,'status':'completed','answers':[{'questionId':'cat','correct':True}]}],'wardrobe':None,'books':[]}]}

class EncryptionTests(unittest.TestCase):
    def setUp(self):
        self.path=Path(__file__).resolve().parents[1]/'data'/('encryption-test-'+secrets.token_hex(8)+'.sqlite3')
        self.db=sqlite3.connect(':memory:');self.db.row_factory=sqlite3.Row;self.db.execute('PRAGMA foreign_keys=ON')
        self.db.executescript('CREATE TABLE accounts(id TEXT PRIMARY KEY);CREATE TABLE profiles(id TEXT PRIMARY KEY,account_id TEXT REFERENCES accounts(id) ON DELETE CASCADE);INSERT INTO accounts VALUES("a"),("b");INSERT INTO profiles VALUES("p","a"),("q","b");')
        backup.initialize(self.db);self.cipher=backup.key(self.path,'development')
    def tearDown(self):self.db.close();Path(str(self.path)+'.backup-key').unlink(missing_ok=True)
    def test_encrypted_roundtrip_isolation_and_stale_write(self):
        source=snapshot('p');backup.save(self.db,'a',source,0,self.cipher);self.db.commit()
        blob=self.db.execute('SELECT payload FROM family_backups').fetchone()[0]
        self.assertNotIn(b'spelling',blob);self.assertEqual(backup.load(self.db,'a',self.cipher)['snapshot'],source)
        with self.assertRaises(backup.BackupError):backup.load(self.db,'b',self.cipher)
        with self.assertRaises(backup.BackupError):backup.save(self.db,'a',source,0,self.cipher)
    def test_tamper_or_wrong_key_fails_without_overwrite(self):
        backup.save(self.db,'a',snapshot('p'),0,self.cipher);self.db.commit()
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        with self.assertRaises(backup.BackupError):backup.load(self.db,'a',AESGCM(secrets.token_bytes(32)))
        self.db.execute('UPDATE family_backups SET revision=2 WHERE account_id="a"');self.db.commit()
        with self.assertRaises(backup.BackupError):backup.save(self.db,'a',snapshot('p'),2,self.cipher)
        self.assertEqual(backup.status(self.db,'a')['revision'],2)
    def test_private_fields_and_foreign_profiles_rejected(self):
        for field in ['audio','photo','transcript','password','pin']:
            p=snapshot('p');p['profiles'][0][field]='private'
            with self.assertRaises(backup.BackupError):backup.validate(p,{'p'})
        with self.assertRaises(backup.BackupError):backup.validate(snapshot('q'),{'p'})
        p=snapshot('p');p['profiles'][0]['practice'][0]['profileId']='profile:q'
        with self.assertRaises(backup.BackupError):backup.validate(p,{'p'})
    def test_delete_tombstone_blocks_old_device(self):
        backup.save(self.db,'a',snapshot('p'),0,self.cipher);self.db.commit()
        self.assertFalse(backup.delete(self.db,'a',1)['available']);self.db.commit()
        with self.assertRaises(backup.BackupError):backup.save(self.db,'a',snapshot('p'),1,self.cipher)
    def test_profile_purge_and_account_cascade(self):
        backup.save(self.db,'a',snapshot('p'),0,self.cipher);self.db.commit()
        backup.remove_profile(self.db,'a','p',self.cipher);self.db.execute('DELETE FROM profiles WHERE id="p"');self.db.commit()
        self.assertEqual(backup.load(self.db,'a',self.cipher)['snapshot']['profiles'],[])
        self.db.execute('DELETE FROM accounts WHERE id="a"');self.assertIsNone(self.db.execute('SELECT * FROM family_backups').fetchone())
    def test_production_key_required(self):
        with patch.dict(os.environ,{'WOPH_BACKUP_KEY':''}):
            with self.assertRaises(backup.BackupError):backup.key(self.path,'production')
    def test_completed_brushing_timestamp_restores_without_gesture_or_media_data(self):
        source=snapshot('p');source['profiles'][0]['wardrobe']={'id':'profile:p','balance':5,'owned':['mint-shirt'],'equipped':{'top':'mint-shirt'},'claimed':['lesson-1'],'pet':{'name':'Demo','stamina':70,'fullness':65,'sleepStartedAt':None,'lastBrushedAt':123456}}
        backup.save(self.db,'a',source,0,self.cipher);self.db.commit()
        self.assertEqual(backup.load(self.db,'a',self.cipher)['snapshot']['profiles'][0]['wardrobe']['pet']['lastBrushedAt'],123456)
        source['profiles'][0]['wardrobe']['pet']['pointerPositions']=[1,2]
        with self.assertRaises(backup.BackupError):backup.validate(source,{'p'})

class BackupApiTests(service.ServiceTests):
    # Inherit existing service regression cases; use the same disposable server.
    def test_backup_two_devices_parent_gate_consent_and_deletion(self):
        a,p=self.family();me=a.request('me')[1];body={'snapshot':snapshot(p),'expectedRevision':0,'consentVersion':'full-history-v1'}
        self.assertEqual(a.request('backup/save',{**body,'consentVersion':'none'})[0],400)
        self.assertEqual(a.request('backup/save',body)[0],200)
        b=Client(self.base);self.assertEqual(b.request('login',{'email':me['email'],'password':'Testing-family-2026'})[0],200)
        self.assertEqual(b.request('backup/latest')[1]['snapshot'],snapshot(p))
        other,q=self.family();self.assertEqual(other.request('backup/latest')[0],404)
        self.assertEqual(other.request('backup/save',{**body,'expectedRevision':0})[0],409)
        self.assertEqual(b.request('backup/save',body)[0],409)
        b.request('parent/lock',{});self.assertEqual(b.request('backup/latest')[0],403)
        b.request('parent/unlock',{'password':'Testing-family-2026'})
        self.assertEqual(b.request('backup/delete',{'password':'wrong','expectedRevision':1})[0],403)
        self.assertEqual(b.request('profile/delete',{'profileId':p,'password':'Testing-family-2026'})[0],200)
        self.assertEqual(b.request('backup/latest')[1]['snapshot']['profiles'],[])
        self.assertEqual(b.request('account/delete',{'password':'Testing-family-2026'})[0],200)
        with server.connect() as db:self.assertIsNone(db.execute('SELECT * FROM family_backups WHERE account_id=?',(me['id'],)).fetchone())
    def test_verification_single_use_and_production_region_guard(self):
        a,p=self.family();tokens=[]
        with patch.object(server,'send_verification',side_effect=lambda email,token:tokens.append(token)):
            self.assertEqual(a.request('email/verification/request',{})[0],200)
        self.assertEqual(a.request('email/verification/confirm',{'token':tokens[0]})[0],200)
        self.assertEqual(a.request('email/verification/confirm',{'token':tokens[0]})[0],400)
        self.assertTrue(a.request('me')[1]['emailVerified'])
        with patch.object(server,'MODE','production'),patch.dict(os.environ,{'WOPH_DATA_REGION':'SG'}):
            self.assertEqual(a.request('backup/latest')[0],503)
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass();Path(str(cls.db)+'.backup-key').unlink(missing_ok=True)

if __name__=='__main__':unittest.main()
