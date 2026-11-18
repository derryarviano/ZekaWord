"""Private loopback API acceptance with synthetic reviewer data; no email sent.
Not a physical-device or public-HTTPS acceptance test. Credentials arrive on stdin.
"""
import json,os,secrets,sys,time,urllib.request,urllib.error
from http.cookies import SimpleCookie
sys.path.insert(0,'backend')
import server,recovery_guard,parental_consent

ORIGIN=os.getenv("WOPH_ACCEPTANCE_ORIGIN","http://127.0.0.1:4180")
if ORIGIN not in ["http://127.0.0.1:4180","https://woph.zeka.co.id"]:raise ValueError("Unapproved test origin")

class Client:
    def __init__(self):self.cookie='';self.cookie_flags=False
    def request(self,path,data=None):
        headers={'Content-Type':'application/json','Host':'woph.zeka.co.id','Origin':'https://woph.zeka.co.id'}
        if self.cookie:headers['Cookie']=self.cookie
        req=urllib.request.Request(ORIGIN+'/api/'+path,headers=headers,data=None if data is None else json.dumps(data).encode())
        try:
            with urllib.request.urlopen(req,timeout=12) as response:
                if ORIGIN.startswith('https:'):assert response.headers.get('Cache-Control')=='no-store'
                raw=response.headers.get('Set-Cookie')
                if raw:
                    cookie=SimpleCookie();cookie.load(raw);value=cookie.get('woph_session')
                    if value:
                        self.cookie='woph_session='+value.value
                        self.cookie_flags=bool(value['secure'] and value['httponly'] and value['samesite']=='Strict')
                return response.status,json.load(response)
        except urllib.error.HTTPError as error:return error.code,json.load(error)
    def ok(self,path,data=None):
        status,body=self.request(path,data)
        if status!=200:raise RuntimeError('Synthetic API check failed: '+path+' status '+str(status))
        return body

def main():
    credential=json.load(sys.stdin)
    if credential.get('email')!='play-review@woph.zeka.co.id':raise ValueError('Dedicated synthetic reviewer required')
    a=Client();a.ok('login',credential);me=a.ok('me');assert me['id']=='woph-play-review' and me['premium'] and me['emailVerified'] and a.cookie_flags
    profiles=me['profiles']
    if not any(p['nickname']=='Demo ID' for p in profiles):a.ok('profiles',{'nickname':'Demo ID','language':'id','uiLanguage':'id','ageBand':'3-4'})
    profiles=a.ok('me')['profiles'];assert {'en','id'}<={p['settings']['language'] for p in profiles}
    pid=profiles[0]['id'];marker='synthetic-'+secrets.token_hex(6)
    snapshot={'schema':1,'profiles':[{'id':p['id'],'practice':[],'wardrobe':None,'books':[]} for p in profiles]}
    snapshot['profiles'][0]['practice']=[{'id':marker,'profileId':'profile:'+pid,'language':'en','activityId':'spelling','startedAt':1000,'activeMs':3000,'status':'completed','answers':[{'questionId':'synthetic-cat','correct':True}]}]
    current=a.ok('backup/status');saved=a.ok('backup/save',{'snapshot':snapshot,'expectedRevision':current['revision'],'consentVersion':'full-history-v1'})
    b=Client();b.ok('login',credential);loaded=b.ok('backup/latest')
    assert loaded['snapshot']==snapshot and loaded['revision']==saved['revision']
    stale=b.request('backup/save',{'snapshot':snapshot,'expectedRevision':current['revision'],'consentVersion':'full-history-v1'})[0];assert stale==409
    other_id='qa-'+secrets.token_hex(12);other_password=secrets.token_urlsafe(32);other_email=other_id+'@woph.invalid';other=Client();created=False
    try:
        with server.connect() as db:db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',(other_id,other_email,server.password_hash(other_password),'parent',time.time()))
        created=True;other.ok('login',{'email':other_email,'password':other_password})
        assert other.request('profile/'+pid)[0]==404
        assert other.ok('backup/status')['available'] is False
        assert other.request('profiles',{'nickname':'Synthetic gate check','language':'en'})[0]==403
        verification=secrets.token_urlsafe(40)
        with server.connect() as db:db.execute('INSERT INTO verification_tokens VALUES(?,?,?)',(server.digest(verification),other_id,time.time()+300))
        other.ok('email/verification/confirm',{'token':verification})
        assert other.request('email/verification/confirm',{'token':verification})[0]==400
        assert other.request('profiles',{'nickname':'Synthetic gate check','language':'en'})[0]==403
        other.ok('parent/consent',{'noticeVersion':parental_consent.VERSION,'accepted':True,'password':other_password})
        op=other.ok('profiles',{'nickname':'Synthetic gate check','language':'en'})['id']
        child_snapshot={'schema':1,'profiles':[{'id':op,'practice':[],'wardrobe':None,'books':[]}]}
        other.ok('backup/save',{'snapshot':child_snapshot,'expectedRevision':0,'consentVersion':'full-history-v1'})
        other.ok('parent/consent/revoke',{'password':other_password,'confirmDelete':True})
        assert other.ok('me')['profiles']==[] and other.ok('backup/status')['available'] is False
        assert other.request('profiles',{'nickname':'Blocked after withdrawal','language':'en'})[0]==403
        other.ok('account/delete',{'password':other_password});created=False
        assert other.request('me')[0]==401
    finally:
        if created:
            with server.connect() as db:recovery_guard.invalidate(db);db.execute('DELETE FROM accounts WHERE id=?',(other_id,))
    temp=a.ok('profiles',{'nickname':'Demo temporary','language':'en','uiLanguage':'en'})['id']
    a.ok('profile/delete',{'profileId':temp,'password':credential['password']})
    assert temp not in [p['id'] for p in a.ok('me')['profiles']]
    a.ok('backup/delete',{'expectedRevision':a.ok('backup/status')['revision'],'password':credential['password']})
    assert b.ok('backup/status')['available'] is False
    snapshot['profiles'][0]['practice']=[]
    a.ok('backup/save',{'snapshot':snapshot,'expectedRevision':a.ok('backup/status')['revision'],'consentVersion':'full-history-v1'})
    a.ok('logout',{});b.ok('logout',{})
    print(json.dumps({'reviewerLogin':True,'secureHttpOnlySameSiteCookie':True,'englishAndIndonesianProfiles':True,'independentSessionsBackupRestore':True,'staleWriteRejected409':True,'crossAccountProfileAccessRejected404':True,'accountAndProfileDeletion':True,'backupDeletion':True,'demoProgressReset':True,'parentVerificationAndConsentGate':True,'consentWithdrawalRemovesCloudData':True,'verificationTokenSingleUse':True,'emailSent':False,'physicalTwoDeviceAcceptance':False,'publicHTTPSAcceptance':ORIGIN.startswith('https:'),'transport':ORIGIN,'physicalTwoDeviceAcceptance':False}))
if __name__=='__main__':main()
