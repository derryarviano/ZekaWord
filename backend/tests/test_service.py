import http.cookiejar,json,os,secrets,sqlite3,sys,tempfile,time,unittest,urllib.request,urllib.error,threading
import unittest.mock

from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]

sys.path.insert(0,str(ROOT/'backend'))

from seed import seed,STROKES

from server import password_hash,validate_content

import server

class Client:

    def __init__(self,base):self.base=base;self.opener=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))

    def request(self,path,data=None,origin=None):

        headers={'Content-Type':'application/json'}

        if origin:headers['Origin']=origin

        req=urllib.request.Request(self.base+'/api/'+path,data=json.dumps(data).encode() if data is not None else None,headers=headers)

        try:

            with self.opener.open(req,timeout=8) as res:return res.status,json.load(res)

        except urllib.error.HTTPError as err:return err.code,json.load(err)

class ServiceTests(unittest.TestCase):

    @classmethod

    def setUpClass(cls):

        (ROOT/'backend/data').mkdir(exist_ok=True)

        cls.db=ROOT/'backend/data'/('test-'+secrets.token_hex(8)+'.sqlite3');cls.port=4192

        server.DB=cls.db;server.MODE='development';os.environ['WOPH_BILLING']='development';os.environ.pop('OPENAI_API_KEY',None);server.initialize()

        cls.httpd=server.ThreadingHTTPServer(('127.0.0.1',0),server.Handler);cls.httpd.login_attempts={};cls.httpd.daemon_threads=False

        cls.thread=threading.Thread(target=cls.httpd.serve_forever,daemon=True);cls.thread.start()

        cls.base=f'http://127.0.0.1:{cls.httpd.server_port}'

        with server.connect() as db:db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',('admin-test','admin@woph.test',password_hash('Testing-admin-2026'),'admin',time.time()))

    @classmethod

    def tearDownClass(cls):

        cls.httpd.shutdown();cls.httpd.server_close();cls.thread.join(timeout=5)

        import gc;gc.collect()

        if cls.db.parent.resolve()==(ROOT/'backend/data').resolve():cls.db.unlink(missing_ok=True)

    def setUp(self):self.httpd.login_attempts.clear()

    def family(self):

        c=Client(self.base);email=secrets.token_hex(6)+'@woph.test';self.assertEqual(c.request('register',{'email':email,'password':'Testing-family-2026'})[0],200)

        pid=c.request('profiles',{'nickname':'Test child','language':'id'})[1]['id'];return c,pid

    def admin(self):

        c=Client(self.base);self.assertEqual(c.request('login',{'email':'admin@woph.test','password':'Testing-admin-2026'})[0],200);return c

    def test_tester_invite_requires_parent_unlock_is_single_use_and_expires(self):
        family,_=self.family()
        other,_=self.family()
        code=secrets.token_urlsafe(18)
        expires=time.time()+3600
        with server.connect() as db:
            db.execute('INSERT INTO tester_invites(token_hash,expires) VALUES(?,?)',(server.digest(code),expires))
        with unittest.mock.patch.dict(os.environ,{'WOPH_TESTER_ACCESS':'1'}):
            self.assertEqual(family.request('parent/lock',{})[0],200)
            self.assertEqual(family.request('tester-access/redeem',{'code':code})[0],403)
            for client in (family,other):
                self.assertEqual(client.request('parent/unlock',{'password':'Testing-family-2026'})[0],200)
            self.assertEqual(family.request('tester-access/redeem',{'code':code}),(200,{'premiumUntil':expires}))
            self.assertEqual(family.request('tester-access/redeem',{'code':code}),(200,{'premiumUntil':expires}))
            self.assertTrue(family.request('me')[1]['premium'])
            self.assertEqual(other.request('tester-access/redeem',{'code':code})[0],400)
            self.assertFalse(other.request('content')[1]['premium'])
            with server.connect() as db:
                db.execute('UPDATE tester_invites SET expires=? WHERE token_hash=?',(time.time()-1,server.digest(code)))
            self.assertFalse(family.request('content')[1]['premium'])
        with unittest.mock.patch.dict(os.environ,{'WOPH_TESTER_ACCESS':'0'}):
            self.assertEqual(family.request('tester-access/redeem',{'code':code})[0],404)

    def test_eight_character_password_and_three_profile_limit(self):

        c=Client(self.base);email=secrets.token_hex(6)+'@woph.test'

        self.assertEqual(c.request('register',{'email':email,'password':'Abc1234'})[0],400)

        self.assertEqual(c.request('register',{'email':email,'password':'Abc12345'})[0],200)

        ids=[]

        for name in ['One','Two','Three']:

            code,body=c.request('profiles',{'nickname':name});self.assertEqual(code,200);ids.append(body['id'])

        self.assertEqual(c.request('profiles',{'nickname':'Four'})[0],400)

        self.assertEqual(c.request('settings',{'profileId':ids[0],'nickname':'New nickname'})[0],200)

        self.assertEqual(c.request('me')[1]['profiles'][0]['nickname'],'New nickname')

        self.assertEqual(c.request('settings',{'profileId':ids[0],'nickname':'   '})[0],400)

        other,_=self.family()

        self.assertEqual(other.request('settings',{'profileId':ids[0],'nickname':'Not mine'})[0],404)

    def test_legacy_age_group_does_not_block_nickname_edit(self):
        c,pid=self.family()
        with server.connect() as db:
            settings=json.loads(db.execute('SELECT settings FROM profiles WHERE id=?',(pid,)).fetchone()[0]);settings['ageBand']='3-4'
            db.execute('UPDATE profiles SET settings=? WHERE id=?',(json.dumps(settings),pid))
        self.assertEqual(c.request('settings',{'profileId':pid,'nickname':'Renamed legacy'})[0],200)
        self.assertEqual(c.request('settings',{'profileId':pid,'ageBand':'not-valid'})[0],400)

    def test_verified_consent_acceptance_needs_no_password(self):

        import parental_consent

        c=Client(self.base);email=secrets.token_hex(6)+'@woph.test'

        self.assertEqual(c.request('register',{'email':email,'password':'Abc12345'})[0],200)

        aid=c.request('me')[1]['id'];body={'noticeVersion':parental_consent.VERSION,'accepted':True}

        self.assertEqual(c.request('parent/consent',body)[0],403)

        with server.connect() as db:db.execute('INSERT INTO verified_accounts VALUES(?,?)',(aid,time.time()))

        c.request('parent/lock',{})

        self.assertEqual(c.request('parent/consent',dict(body,accepted=False))[0],400)

        self.assertEqual(c.request('parent/consent',body)[0],200)

        self.assertEqual(c.request('parent/consent/revoke',{'confirmDelete':True})[0],403)

    def test_privacy_deletions_invalidate_recovery_and_fail_closed(self):

        from unittest.mock import patch

        import recovery_guard

        with tempfile.TemporaryDirectory() as folder:

            state=Path(folder)/'epoch.json';recovery_guard.write_epoch(state,secrets.token_hex(32))

            with patch.dict(os.environ,{'WOPH_RECOVERY_STATE':str(state)}):

                c,pid=self.family();before=recovery_guard.read_epoch(state)

                self.assertEqual(c.request('profile/delete',{'profileId':pid,'password':'wrong-password'})[0],403)

                self.assertEqual(recovery_guard.read_epoch(state),before)

                self.assertEqual(c.request('profile/delete',{'profileId':pid,'password':'Testing-family-2026'})[0],200)

                self.assertNotEqual(recovery_guard.read_epoch(state),before)

                before=recovery_guard.read_epoch(state)

                self.assertEqual(c.request('account/delete',{'password':'Testing-family-2026'})[0],200)

                self.assertNotEqual(recovery_guard.read_epoch(state),before)

                c,pid=self.family();state.unlink()

                self.assertEqual(c.request('profile/delete',{'profileId':pid,'password':'Testing-family-2026'})[0],503)

                with server.connect() as db:self.assertIsNotNone(db.execute('SELECT id FROM profiles WHERE id=?',(pid,)).fetchone())

    def test_production_profile_consent_gate_and_withdrawal(self):

        from unittest.mock import patch

        import parental_consent

        c=Client(self.base);email=secrets.token_hex(6)+'@woph.test';password='Testing-consent-family-2026'

        self.assertEqual(c.request('register',{'email':email,'password':password})[0],200)

        aid=c.request('me')[1]['id']

        with patch.object(server,'MODE','production'):

            self.assertEqual(c.request('profiles',{'nickname':'Synthetic','language':'en'})[0],403)

            body={'noticeVersion':parental_consent.VERSION,'accepted':True,'password':password}

            self.assertEqual(c.request('parent/consent',body)[0],403)

            with server.connect() as db:db.execute('INSERT INTO verified_accounts VALUES(?,?)',(aid,time.time()))

            self.assertEqual(c.request('profiles',{'nickname':'Synthetic','language':'en'})[0],403)

            self.assertFalse(c.request('me')[1]['parentalConsent']['accepted'])

            self.assertEqual(c.request('parent/consent',{**body,'accepted':False})[0],400)

            self.assertEqual(c.request('parent/consent',body)[0],200)

            self.assertEqual(c.request('profiles',{'nickname':'Synthetic','language':'en'})[0],200)

            self.assertEqual(c.request('parent/consent/revoke',{'password':password})[0],400)

            self.assertEqual(c.request('parent/consent/revoke',{'password':password,'confirmDelete':True})[0],200)

            self.assertEqual(c.request('me')[1]['profiles'],[])

            self.assertEqual(c.request('profiles',{'nickname':'Blocked','language':'en'})[0],403)

            self.assertEqual(c.request('account/delete',{'password':password})[0],200)

    def run(self,*args,**kwargs):return super().run(*args,**kwargs)

    def test_password_recovery(self):

        from unittest.mock import patch

        c=Client(self.base);email=secrets.token_hex(6)+'@woph.test';old='Testing-password-2026';new='Changed-password-2026'

        self.assertEqual(c.request('register',{'email':email,'password':old})[0],200)

        self.assertEqual(c.request('password/forgot',{'email':email})[0],503)

        sent=[]

        with patch.dict(os.environ,{'WOPH_SMTP_HOST':'test','WOPH_SMTP_FROM':'test@woph.test','WOPH_PUBLIC_URL':'https://woph.test'}),patch.object(server,'send_reset',side_effect=lambda email,token:sent.append(token)):

            self.assertEqual(c.request('password/forgot',{'email':email})[0],200)

            self.assertEqual(c.request('password/forgot',{'email':'unknown@woph.test'})[1],{'ok':True})

        self.assertEqual(len(sent),1)

        token=sent[0]

        with server.connect() as db:self.assertNotEqual(db.execute('SELECT token FROM password_resets').fetchone()[0],token)

        self.assertEqual(c.request('password/reset',{'token':token,'password':new})[0],200)

        self.assertEqual(c.request('me')[0],401)

        self.assertEqual(c.request('password/reset',{'token':token,'password':new})[0],400)

        self.assertEqual(c.request('login',{'email':email,'password':old})[0],401)

        self.assertEqual(c.request('login',{'email':email,'password':new})[0],200)

    def test_01_auth_required(self):self.assertEqual(Client(self.base).request('content')[0],401)

    def test_question_reports_are_anonymous_to_studio_and_reviewable_only_by_admin(self):
        family,_=self.family()
        admin=self.admin()
        version=family.request('content')[1]['version']
        report={'id':secrets.token_hex(4)+'-1234-4234-a234-123456789abc',
                'activity':'spelling','question':'spelling:id:apel','language':'id','category':'audio','version':version}
        with unittest.mock.patch.dict(os.environ,{'WOPH_QUESTION_REPORTS':'0','WOPH_AUDIO_PROFILE':'full'}):
            self.assertEqual(family.request('question-reports/status'),(200,{'enabled':False,'requiresTestingBuild':False,'homeMusicTrack':'woph-home-bgm-v2.mp3'}))
            self.assertEqual(family.request('question-reports',report)[0],404)
        with unittest.mock.patch.dict(os.environ,{'WOPH_QUESTION_REPORTS':'1'}):
            self.assertEqual(Client(self.base).request('question-reports',report)[0],401)
            self.assertEqual(family.request('question-reports',{**report,'nickname':'Private'})[0],400)
            self.assertEqual(family.request('question-reports',report)[0],200)
            self.assertEqual(family.request('question-reports',report)[0],200)
        self.assertEqual(family.request('admin/question-reports')[0],403)
        review={'id':report['id'],'status':'fixed','note':'Audio replaced'}
        self.assertEqual(family.request('admin/question-reports/review',review)[0],403)
        self.assertEqual(admin.request('admin/question-reports/review',review)[0],200)
        rows=admin.request('admin/question-reports?page=1')[1]['reports']
        self.assertEqual(len(rows),1)
        self.assertEqual(set(rows[0]),{'id','activity','question','language','category','content_version','created','status','note'})
        self.assertEqual((rows[0]['status'],rows[0]['note']),('fixed','Audio replaced'))

    def test_02_family_isolation(self):

        a,pa=self.family();b,pb=self.family();self.assertEqual(b.request('profile/'+pa)[0],404);self.assertEqual(b.request('decorate',{'profileId':pa,'itemId':'flower','x':.5,'y':.5})[0],404)

    def test_03_parent_gate_enforced(self):

        c,p=self.family();c.request('parent/lock',{});self.assertEqual(c.request('settings',{'profileId':p,'minutes':10})[0],403)
        # Multiplication gate: no answer without a challenge, wrong answer burns it, right answer unlocks.
        self.assertEqual(c.request('parent/unlock',{'answer':'12'})[0],403)
        status,q=c.request('parent/challenge',{});self.assertEqual(status,200);self.assertTrue(3<=q['a']<=9 and 3<=q['b']<=9)
        self.assertEqual(c.request('parent/unlock',{'answer':str(q['a']*q['b']+1)})[0],403)
        status,q=c.request('parent/challenge',{});self.assertEqual(c.request('parent/unlock',{'answer':str(q['a']*q['b'])})[0],200);self.assertEqual(c.request('settings',{'profileId':p,'minutes':10})[0],200)
        c.request('parent/lock',{});self.assertEqual(c.request('parent/unlock',{'password':'wrong'})[0],403);self.assertEqual(c.request('parent/unlock',{'password':'Testing-family-2026'})[0],200);self.assertEqual(c.request('settings',{'profileId':p,'minutes':10})[0],200)

    def test_04_completion_inventory_idempotency(self):

        c,p=self.family();r=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run'];rid=r['id'];self.assertEqual(c.request('run/step',{'runId':rid,'step':1,'eventId':'bad-step-event-id','proof':{'choice':'id-a'}})[0],409)

        proof=[{'strokes':2,'coverage':1},{'choice':'id-a'},{'mode':'picture-fallback'}]

        for step,answer in enumerate(proof):

            data={'runId':rid,'step':step,'eventId':f'event-for-{rid}-{step}','proof':answer};self.assertEqual(c.request('run/step',data)[0],200);self.assertEqual(c.request('run/step',data)[0],200)

        out=c.request('profile/'+p)[1];self.assertEqual(len(out['inventory']),1);self.assertEqual(out['runs'][0]['status'],'completed');self.assertEqual(c.request('decorate',{'profileId':p,'itemId':'flower','x':.4,'y':.7})[0],200);self.assertEqual(len(c.request('profile/'+p)[1]['decorations']),1)

    def test_05_invalid_game_proof(self):

        c,p=self.family();rid=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run']['id'];self.assertEqual(c.request('run/step',{'runId':rid,'step':0,'eventId':'invalid-proof-id','proof':{'strokes':0,'coverage':.2}})[0],422)

    def test_06_profile_progress_separate(self):

        c,p=self.family();other=c.request('profiles',{'nickname':'Sibling'})[1]['id'];c.request('run/start',{'profileId':p,'missionId':'id-a'});self.assertEqual(c.request('profile/'+other)[1]['runs'],[])

    def test_07_language_enforced(self):

        c,p=self.family();self.assertEqual(c.request('run/start',{'profileId':p,'missionId':'en-a'})[0],400);c.request('settings',{'profileId':p,'language':'en'});self.assertEqual(c.request('run/start',{'profileId':p,'missionId':'en-a'})[0],200)

    def test_08_entitlement_states(self):

        c,p=self.family();aid=c.request('me')[1]['id'];admin=self.admin();self.assertEqual(c.request('run/start',{'profileId':p,'missionId':'id-e'})[0],402)

        for state,seconds,allowed in [('active',3600,True),('canceled',3600,True),('expired',-1,False),('pending',3600,False),('on-hold',3600,False)]:

            self.assertEqual(admin.request('admin/dev-entitlement',{'accountId':aid,'state':state,'seconds':seconds})[0],200);self.assertEqual(c.request('me')[1]['premium'],allowed)

        self.assertEqual(c.request('admin/dev-entitlement',{'accountId':aid,'seconds':3600})[0],403)

    def test_09_admin_draft_validation_and_pinning(self):

        c,p=self.family();run=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run'];admin=self.admin();old=admin.request('admin/content')[1];data=old['data'];data['words'][0]['word']='changed draft';version=admin.request('admin/draft',{'data':data})[1]['version'];self.assertGreater(version,run['version']);self.assertEqual(c.request('run/'+run['id'])[1]['content']['words'][0]['word'],'apel');status,result=admin.request('admin/publish',{'version':version});self.assertEqual(status,422);self.assertTrue(result['errors']);self.assertNotEqual(c.request('content')[1]['version'],version)

    def test_10_cross_origin_rejected(self):

        c,p=self.family();self.assertEqual(c.request('decorate',{'profileId':p,'itemId':'flower','x':0,'y':0},'https://evil.test')[0],403)

    def test_11_account_deletion_cascade(self):

        c,p=self.family();c.request('run/start',{'profileId':p,'missionId':'id-a'});self.assertEqual(c.request('account/delete',{'password':'Testing-family-2026'})[0],200);self.assertEqual(c.request('me')[0],401)

        with server.connect() as db:self.assertEqual(db.execute('SELECT count(*) FROM profiles WHERE id=?',(p,)).fetchone()[0],0);self.assertEqual(db.execute('SELECT count(*) FROM mission_runs WHERE profile_id=?',(p,)).fetchone()[0],0)

    def test_12_microphone_data_not_stored(self):

        with server.connect() as db:

            columns=[r[1] for r in db.execute('PRAGMA table_info(events)')];self.assertFalse(any(word in str(columns) for word in ['transcript','recording','waveform','audio']))

        self.assertEqual(Client(self.base).request('speech/upload',{'audio':'not-supported'})[0],401)

    def test_13_seed_curricula(self):

        data=seed();self.assertEqual(len(STROKES),26);self.assertEqual(len(data['missions']),68);self.assertEqual(len(data['worlds']),4);self.assertNotEqual(data['words'][2]['phoneme'],data['words'][28]['phoneme'])

    def test_14_audio_adapter_unconfigured(self):

        admin=self.admin();status,_=admin.request('admin/audio/generate',{'text':'apel','language':'id','kind':'word'});self.assertEqual(status,503)

    def test_15_no_real_billing_in_dev(self):

        c,p=self.family();self.assertEqual(c.request('billing/verify',{'purchaseToken':'fake-token'})[0],503)

    def test_16_auth_rate_limit(self):

        c=Client(self.base)

        for _ in range(12):self.assertEqual(c.request('login',{'email':'missing@woph.test','password':'Testing-family-2026'})[0],401)

        self.assertEqual(c.request('login',{'email':'missing@woph.test','password':'Testing-family-2026'})[0],429)

    def test_17_resume_after_network_retry(self):

        c,p=self.family();run=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run'];data={'runId':run['id'],'step':0,'eventId':'network-retry-event','proof':{'strokes':2,'coverage':1}}

        c.request('run/step',data);same=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run'];self.assertEqual(same['id'],run['id']);self.assertEqual(same['step'],1);self.assertTrue(c.request('run/step',data)[1]['duplicate'])

    def test_everyday_catalog_assets_have_correct_types(self):

        with urllib.request.urlopen(self.base+'/assets/worlds/market-3d-v1.webp') as response:

            self.assertEqual(response.headers.get_content_type(),'image/webp')

            self.assertEqual(response.read(4),b'RIFF')

        for path in ['/literacy-content.js','/literacy-core.js','/literacy-player.js','/literacy-player.css','/learning-catalog.js','/learning-progress.js','/world-home.js','/world-home.css','/world-tokens.css']:

            with urllib.request.urlopen(self.base+path) as response:

                self.assertEqual(response.status,200)

                self.assertNotEqual(response.headers.get_content_type(),'text/html')

    def test_18_valid_publish_keeps_active_version(self):

        import wave

        c,p=self.family();run=c.request('run/start',{'profileId':p,'missionId':'id-a'})[1]['run'];admin=self.admin();data=seed();data['missions']=data['missions'][:1];data['words']=data['words'][:2];data['config']['freeMissionIds']=['id-a'];file='test-validation-'+secrets.token_hex(6)+'.wav';path=server.MEDIA/file

        with wave.open(str(path),'wb') as audio:audio.setnchannels(1);audio.setsampwidth(2);audio.setframerate(8000);audio.writeframes(b'\0\0'*80)

        aid='fixture-'+secrets.token_hex(6)

        # Structural publish test only. This silent WAV is never seed/production learning audio.

        with server.connect() as db:db.execute('INSERT INTO audio VALUES(?,?,?,?,?,?,?,?)',(aid,'test fixture','id','word','test','approved',file,time.time()))

        data['words'][0].update(review='approved',imageReview='approved',audioWord=aid,audioPhoneme=aid,word='test-published-word');data['missions'][0]['audioInstruction']=aid

        try:

            version=admin.request('admin/draft',{'data':data})[1]['version'];self.assertEqual(admin.request('admin/publish',{'version':version})[0],200);self.assertEqual(c.request('content')[1]['version'],version);self.assertEqual(c.request('run/'+run['id'])[1]['content']['words'][0]['word'],'apel')

        finally:path.unlink(missing_ok=True)

    def test_restore_of_older_token_keeps_newer_active_subscription(self):
        c,pid=self.family()
        with server.connect() as db:
            account=db.execute('SELECT account_id FROM profiles WHERE id=?',(pid,)).fetchone()[0]
            db.execute('INSERT INTO entitlements VALUES(?,?,?,?,?)',(account,'google','active',time.time()+86400,server.digest('new-token')))
        with unittest.mock.patch.dict(os.environ,{'WOPH_BILLING':'google'}):
            with unittest.mock.patch.object(server,'verify_google_subscription',return_value=('expired',time.time()-60)):
                self.assertEqual(c.request('billing/verify',{'purchaseToken':'old-token'})[0],200)
                with server.connect() as db:
                    row=db.execute('SELECT state,token_hash FROM entitlements WHERE account_id=?',(account,)).fetchone()
                self.assertEqual(row['state'],'active')
                self.assertEqual(row['token_hash'],server.digest('new-token'))
                self.assertEqual(c.request('billing/verify',{'purchaseToken':'new-token'})[0],200)
                with server.connect() as db:
                    self.assertEqual(db.execute('SELECT state FROM entitlements WHERE account_id=?',(account,)).fetchone()[0],'expired')

    def test_environment_files_are_never_public(self):
        with tempfile.TemporaryDirectory() as directory:
            root=Path(directory)
            (root/'app').mkdir()
            (root/'prototype/assets/nested').mkdir(parents=True)
            (root/'app/index.html').write_text('public audit fixture')
            for filename in ['.env','.env.production','.env.example','runtime.env']:
                (root/'app'/filename).write_text('PRIVATE-TEST-SENTINEL')
            (root/'prototype/assets/nested/.env').write_text('PRIVATE-TEST-SENTINEL')
            with unittest.mock.patch.object(server,'ROOT',root):
                for route in ['/.env','/%2eenv.production','/.env.example','/runtime.env','/assets/nested/.env']:
                    with self.subTest(route=route):
                        with self.assertRaises(urllib.error.HTTPError) as failure:
                            urllib.request.urlopen(self.base+route)
                        self.assertEqual(failure.exception.code,404)
                        self.assertNotIn(b'PRIVATE-TEST-SENTINEL',failure.exception.read())
                with urllib.request.urlopen(self.base+'/') as response:
                    self.assertEqual(response.status,200)

if __name__=='__main__':unittest.main(verbosity=2)

