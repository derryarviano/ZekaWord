"""Operator-only synthetic Play reviewer provisioning; no public API.
Read credentials from stdin, never print password. No email sent or real child data used.
"""
import argparse,datetime,json,sys,time
sys.path.insert(0,'backend')
from server import connect,password_hash,password_ok,encode
import parental_consent

EMAIL='play-review@woph.zeka.co.id'
ACCOUNT='woph-play-review'
PROFILE='woph-play-review-demo'

def provision(db,email,password,now=None):
    now=time.time() if now is None else now
    if email!=EMAIL or not isinstance(password,str) or not 24<=len(password)<=200:
        raise ValueError('Dedicated synthetic reviewer identity and strong password required')
    account=db.execute('SELECT id,password,role FROM accounts WHERE email=? OR id=?',(EMAIL,ACCOUNT)).fetchall()
    if account:
        if len(account)!=1 or account[0][0]!=ACCOUNT or account[0][2]!='parent':
            raise ValueError('Existing account identity mismatch; no changes applied')
        if not password_ok(password,account[0][1]):raise ValueError('Stored reviewer credential mismatch; no automatic reset')
    else:db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',(ACCOUNT,EMAIL,password_hash(password),'parent',now))
    prior=db.execute('SELECT account_id FROM profiles WHERE id=?',(PROFILE,)).fetchone()
    if prior and prior[0]!=ACCOUNT:raise ValueError('Profile identity mismatch')
    if not prior:
        settings={'uiLanguage':'en','language':'en','ageBand':'3-4','startingPoint':'unknown','minutes':30,'microphone':False}
        db.execute('INSERT INTO profiles VALUES(?,?,?,?)',(PROFILE,ACCOUNT,'Demo',encode(settings)))
    db.execute('INSERT OR REPLACE INTO verified_accounts VALUES(?,?)',(ACCOUNT,now))
    parental_consent.initialize(db)
    parental_consent.accept(db,ACCOUNT,parental_consent.VERSION,True,source='review-fixture',now=now)
    entitlement=db.execute('SELECT provider FROM entitlements WHERE account_id=?',(ACCOUNT,)).fetchone()
    if entitlement and entitlement[0]!='review':raise ValueError('Unexpected entitlement; no replacement')
    expires=now+180*86400
    db.execute('INSERT OR REPLACE INTO entitlements VALUES(?,?,?,?,NULL)',(ACCOUNT,'review','active',expires))
    return {'reviewerEmail':EMAIL,'syntheticAccount':True,'profile':'Demo','premiumProvider':'review','expiresUTC':datetime.datetime.fromtimestamp(expires,datetime.timezone.utc).isoformat(),'emailSent':False,'passwordPrinted':False}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--confirm-review-only',action='store_true');a=p.parse_args()
    if not a.confirm_review_only:p.error('Explicit reviewer-only confirmation required')
    payload=json.load(sys.stdin)
    with connect() as db:result=provision(db,payload.get('email'),payload.get('password'))
    print(json.dumps(result))
if __name__=='__main__':main()
