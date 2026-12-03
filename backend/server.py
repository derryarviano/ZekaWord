"""WOPH local service. See backend/requirements.txt and docs/SECURITY.md."""

import smtplib, ssl

from email.message import EmailMessage

import argparse, hashlib, hmac, json, mimetypes, os, re, secrets, sqlite3, time, uuid

# Windows MIME databases do not consistently register WebP.

mimetypes.add_type('image/webp', '.webp')

from contextlib import contextmanager

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

from pathlib import Path

from urllib.parse import urlparse, unquote, parse_qs

from urllib.request import Request, urlopen

from http.cookies import SimpleCookie

from seed import seed

import family_backup

import recovery_guard

import parental_consent

import parent_summary

from proxy_identity import client_ip

from subscription_policy import validate_subscription

from google_play_auth import access_token, CredentialUnavailable

import subscription_sync

ROOT=Path(__file__).resolve().parent.parent

DB=Path(os.getenv('WOPH_DB',str(ROOT/'backend/data/woph.sqlite3')))

MODE=os.getenv('WOPH_ENV','development')

MEDIA=Path(os.getenv('WOPH_MEDIA',str(ROOT/'backend/data/audio')))

MAX_BODY=1024*1024

class APIError(Exception):

    def __init__(self,status,message):self.status,self.message=status,message

def uid():return uuid.uuid4().hex

def encode(value):return json.dumps(value,ensure_ascii=False)

def digest(value):return hashlib.sha256(value.encode()).hexdigest()

def password_hash(password):

    salt=secrets.token_hex(16)

    value=hashlib.pbkdf2_hmac('sha256',password.encode(),salt.encode(),310000).hex()

    return f'pbkdf2${salt}${value}'

def password_ok(password,encoded):

    _,salt,value=encoded.split('$')

    return hmac.compare_digest(value,hashlib.pbkdf2_hmac('sha256',password.encode(),salt.encode(),310000).hex())

@contextmanager

def connect():

    db=sqlite3.connect(DB,timeout=10);db.row_factory=sqlite3.Row;db.execute('PRAGMA foreign_keys=ON');db.execute('PRAGMA secure_delete=ON')

    try:yield db;db.commit()

    except:db.rollback();raise

    finally:db.close()

def initialize():

    DB.parent.mkdir(parents=True,exist_ok=True);MEDIA.mkdir(parents=True,exist_ok=True)

    with connect() as db:

        db.executescript((ROOT/'backend/migrations/001_initial.sql').read_text());family_backup.initialize(db);parental_consent.initialize(db);subscription_sync.initialize(db);parent_summary.initialize(db)

        db.execute('DELETE FROM billing_tokens WHERE expires<=?',(time.time()-subscription_sync.RETENTION,))

        db.execute('CREATE TABLE IF NOT EXISTS password_resets (token TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires REAL NOT NULL)')

        if not db.execute('SELECT 1 FROM content').fetchone():db.execute('INSERT INTO content VALUES(1,?,?,?)',(encode(seed()),'published-development',time.time()))

def send_reset(email,token):

    host=os.getenv('WOPH_SMTP_HOST');sender=os.getenv('WOPH_SMTP_FROM');base=os.getenv('WOPH_PUBLIC_URL','').rstrip('/')

    if not host or not sender or not base:raise APIError(503,'Pemulihan email belum diaktifkan. Silakan coba lagi nanti.')

    if MODE=='production' and not base.startswith('https://'):raise APIError(503,'Pemulihan email belum diaktifkan.')

    msg=EmailMessage();msg['From']=sender;msg['To']=email;msg['Subject']='Atur ulang kata sandi WOPH'

    msg.set_content('Buka tautan ini untuk membuat kata sandi baru. Berlaku 20 menit dan hanya sekali pakai. Jika bukan Anda yang meminta, abaikan email ini.\n\n'+base+'/?reset='+token)

    try:

        with smtplib.SMTP_SSL(host,int(os.getenv('WOPH_SMTP_PORT','465')),timeout=12,context=ssl.create_default_context()) as smtp:

            if os.getenv('WOPH_SMTP_USER'):smtp.login(os.environ['WOPH_SMTP_USER'],os.environ['WOPH_SMTP_PASSWORD'])

            smtp.send_message(msg)

    except (OSError,smtplib.SMTPException):raise APIError(503,'Email belum dapat dikirim. Silakan coba lagi nanti.')

def send_summary(email,summary):

    host=os.getenv('WOPH_SMTP_HOST');sender=os.getenv('WOPH_SMTP_FROM')

    if not host or not sender:raise APIError(503,'Email is not configured')

    msg=EmailMessage();msg['From']=sender;msg['To']=email;parent_summary.compose(msg,summary)

    try:

        with smtplib.SMTP_SSL(host,int(os.getenv('WOPH_SMTP_PORT','465')),timeout=12,context=ssl.create_default_context()) as smtp:

            if os.getenv('WOPH_SMTP_USER'):smtp.login(os.environ['WOPH_SMTP_USER'],os.environ['WOPH_SMTP_PASSWORD'])

            smtp.send_message(msg)

    except (OSError,smtplib.SMTPException):raise APIError(503,'Email could not be sent. Please try again later.')

def content_row(db,version=None):

    row=db.execute('SELECT * FROM content WHERE version=?',(version,)).fetchone() if version else db.execute("SELECT * FROM content WHERE status LIKE 'published%' ORDER BY version DESC LIMIT 1").fetchone()

    if not row:raise APIError(404,'Content version not found')

    return row,json.loads(row['payload'])

def send_verification(email,token):

    host=os.getenv('WOPH_SMTP_HOST');sender=os.getenv('WOPH_SMTP_FROM');base=os.getenv('WOPH_PUBLIC_URL','').rstrip('/')

    if not host or not sender or not base or (MODE=='production' and not base.startswith('https://')):raise APIError(503,'Parent email verification is not configured')

    msg=EmailMessage();msg['From']=sender;msg['To']=email;msg['Subject']='Verify your WOPH parent account / Verifikasi akun orang tua'

    from verification_email import compose

    compose(msg,base,token,parental_consent.email_notice(base))

    try:

        with smtplib.SMTP_SSL(host,int(os.getenv('WOPH_SMTP_PORT','465')),timeout=12,context=ssl.create_default_context()) as smtp:

            if os.getenv('WOPH_SMTP_USER'):smtp.login(os.environ['WOPH_SMTP_USER'],os.environ['WOPH_SMTP_PASSWORD'])

            smtp.send_message(msg)

    except (OSError,smtplib.SMTPException):raise APIError(503,'Verification email could not be sent')

def validate_content(data,db,production=True):

    errors=[]

    for key in ['worlds','words','missions','rewards','config']:

        if key not in data:return [f'Missing {key}']

    worlds={w['id'] for w in data['worlds']};words={w['id']:w for w in data['words']};rewards={r['id'] for r in data['rewards']}

    if len(words)!=len(data['words']):errors.append('Duplicate word IDs')

    ids={m['id'] for m in data['missions']}

    if len(ids)!=len(data['missions']):errors.append('Duplicate mission IDs')

    def approved(audio_id):

        row=db.execute("SELECT path FROM audio WHERE id=? AND status='approved'",(audio_id,)).fetchone()

        return bool(row and row['path'] and (MEDIA/row['path']).is_file())

    for m in data['missions']:

        tag=m.get('id','?')

        if m.get('world') not in worlds or m.get('wordId') not in words or m.get('reward') not in rewards:errors.append(f'{tag}: invalid world/word/reward')

        if m.get('language') not in ['id','en']:errors.append(f'{tag}: invalid language')

        if m.get('prerequisite') and m['prerequisite'] not in ids:errors.append(f'{tag}: invalid prerequisite')

        if m.get('access') not in ['free','premium']:errors.append(f'{tag}: invalid access')

        if not m.get('activities'):errors.append(f'{tag}: no activities')

        for a in m.get('activities',[]):

            if a.get('engine') not in ['trace','match','speak']:errors.append(f'{tag}: unsupported engine')

            if a.get('engine')=='trace' and (not a.get('strokes') or any(len(s)<2 for s in a['strokes'])):errors.append(f'{tag}: missing stroke guides')

            if a.get('engine')=='match' and (len(a.get('choices',[]))<2 or a.get('target') not in a.get('choices',[])):errors.append(f'{tag}: incomplete matching choices')

            if any(c not in words for c in a.get('choices',[])):errors.append(f'{tag}: unknown choice')

        if production:

            word=words.get(m.get('wordId'),{})

            if word.get('review')!='approved':errors.append(f'{tag}: educator review missing')

            if word.get('imageReview')!='approved':errors.append(f'{tag}: illustration review missing')

            for field in ['audioWord','audioPhoneme']:

                if not approved(word.get(field)):errors.append(f'{tag}: approved {field} missing')

            if not approved(m.get('audioInstruction')):errors.append(f'{tag}: approved instruction audio missing')

    for m in data['missions']:

        seen=set();cursor=m

        while cursor.get('prerequisite'):

            if cursor['id'] in seen:errors.append('Prerequisite cycle');break

            seen.add(cursor['id']);cursor=next((x for x in data['missions'] if x['id']==cursor['prerequisite']),{})

    for w in data['words']:

        if not str(w.get('image','')).startswith(('/assets/','/art/','/uploads/')):errors.append(f'{w.get("id")}: image must be a local asset')

    return sorted(set(errors))

def tester_access_enabled():
    return os.getenv('WOPH_TESTER_ACCESS')=='1'

def billing_mode(account):
    configured=os.getenv('WOPH_BILLING','development')
    if configured=='google-qa':
        allowed={email.strip().casefold() for email in os.getenv('WOPH_BILLING_QA_EMAILS','').split(',') if email.strip()}
        return 'google' if account['email'].casefold() in allowed else 'disabled'
    return configured

def premium_until(db,account):
    now=time.time()
    paid=db.execute("SELECT expires FROM entitlements WHERE account_id=? AND expires>? AND state IN ('active','canceled','grace')",(account,now)).fetchone()
    tester=db.execute('SELECT MAX(expires) FROM tester_invites WHERE account_id=? AND expires>?',(account,now)).fetchone() if tester_access_enabled() else None
    return max((paid or [0])[0],(tester or [0])[0] or 0)

def entitled(db,account):
    return bool(premium_until(db,account))

def verify_google_subscription(token,account_id):

    # Refresh short-lived OAuth tokens from a server-only, restricted identity.
    try:access=access_token()
    except CredentialUnavailable:raise APIError(503,'Google Play verification is not configured') from None
    package='com.zeka.woph'

    from urllib.parse import quote

    req=Request(f'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{package}/purchases/subscriptionsv2/tokens/{quote(token,safe="")}',headers={'Authorization':'Bearer '+access})

    try:

        with urlopen(req,timeout=15) as res:data=json.load(res)

    except Exception:raise APIError(502,'Google verification unavailable')

    if os.getenv('WOPH_BILLING')=='google-qa' and 'testPurchase' not in data:
        raise APIError(403,'Only Google Play license-test purchases are accepted during billing QA')

    try:return validate_subscription(data,account_id)

    except PermissionError as exc:raise APIError(403,str(exc))

    except ValueError:raise APIError(502,'Google subscription response is incomplete')

class Handler(SimpleHTTPRequestHandler):

    server_version='WOPH'

    def setup(self):

        super().setup();self.connection.settimeout(20)

    def client_ip(self):return client_ip(self.client_address[0],self.headers.get('X-Forwarded-For'),os.getenv('WOPH_TRUSTED_PROXIES',''))

    def do_HEAD(self):self.send_response(405);self.send_header('Allow','GET, POST');self.send_header('Content-Length','0');self.end_headers()

    def log_message(self,*args):pass # Do not log request bodies, recognition text, credentials or audio.

    def end_headers(self):

        self.send_header('X-Content-Type-Options','nosniff');self.send_header('Referrer-Policy','no-referrer')

        self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'self'; object-src 'none'; base-uri 'self'")

        self.send_header('Cache-Control',self.__dict__.pop('cache_control','no-store'));super().end_headers() # one response only

    def json(self,data,status=200,cookie=None):

        body=encode(data).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Content-Length',str(len(body)))

        if cookie:self.send_header('Set-Cookie',cookie)

        self.end_headers();self.wfile.write(body)

    def body(self):

        if self.headers.get('Content-Type','').split(';')[0]!='application/json':raise APIError(415,'JSON required')

        size=int(self.headers.get('Content-Length','0'))

        if not 0<size<=(9*1024*1024 if urlparse(self.path).path.startswith('/api/backup/') else MAX_BODY):raise APIError(413,'Request too large or empty')

        value=json.loads(self.rfile.read(size))

        if not isinstance(value,dict):raise APIError(400,'JSON object required')

        return value

    def account(self,db,parent=False,admin=False):

        cookie=SimpleCookie(self.headers.get('Cookie',''));token=cookie.get('woph_session');self.session_hash=digest(token.value) if token else ''

        row=db.execute('SELECT a.*,s.parent_until FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token=? AND s.expires>?',(self.session_hash,time.time())).fetchone()

        if not row:raise APIError(401,'Sign in required')

        if admin and row['role']!='admin':raise APIError(403,'Admin only')

        if parent and row['parent_until']<time.time():raise APIError(403,'Parent gate required')

        return row

    def profile(self,db,account,pid):

        row=db.execute('SELECT * FROM profiles WHERE id=? AND account_id=?',(pid,account['id'])).fetchone()

        if not row:raise APIError(404,'Profile not found')

        return row

    def do_GET(self):

        path=urlparse(self.path).path

        try:

            if path.startswith('/api/'):

                with connect() as db:self.get_api(path,db)

            else:self.static(path)

        except (APIError,family_backup.BackupError,recovery_guard.RecoveryError,parental_consent.ConsentError) as e:self.json({'error':e.message},e.status)

        except (ValueError,KeyError,TypeError):self.json({'error':'Invalid request'},400)

        except Exception:self.json({'error':'Internal service error'},500)

    def do_POST(self):

        try:

            origin=self.headers.get('Origin');host=self.headers.get('Host','')

            if origin and origin not in ['http://'+host,'https://'+host]:raise APIError(403,'Cross-origin request denied')

            if self.headers.get('Sec-Fetch-Site')=='cross-site':raise APIError(403,'Cross-site request denied')

            data=self.body()

            with connect() as db:self.post_api(urlparse(self.path).path,data,db)

        except (APIError,family_backup.BackupError,recovery_guard.RecoveryError,parental_consent.ConsentError) as e:self.json({'error':e.message},e.status)

        except sqlite3.IntegrityError:self.json({'error':'Duplicate or conflicting data'},409)

        except (ValueError,KeyError,TypeError):self.json({'error':'Invalid request'},400)

        except Exception:self.json({'error':'Internal service error'},500)

    def get_api(self,path,db):

        if path=='/api/release-info':return self.json({'app':'WOPH','publisher':'Don Yaku Studio','developer':'Zeka Edu Studio','dataController':'Zeka Edu Studio','privacyEmail':'admin@zeka.co.id','requiredDataRegion':'ID'})

        if path=='/api/health':return self.json({'ok':True,'environment':MODE,'billing':os.getenv('WOPH_BILLING','development'),'recognition':'native-on-device-only','audio':bool(os.getenv('OPENAI_API_KEY'))})

        a=self.account(db)

        if path=='/api/question-reports/status':
            return self.json({'enabled':os.getenv('WOPH_QUESTION_REPORTS','1' if MODE=='development' else '0')=='1',
                              'requiresTestingBuild':MODE!='development',
                              'homeMusicTrack':'woph-home-bgm-v2.mp3'})

        if path=='/api/admin/question-reports':
            self.account(db,admin=True)
            page=int(parse_qs(urlparse(self.path).query).get('page',['1'])[0])
            if not 1<=page<=100000:raise APIError(400,'Invalid report page')
            rows=db.execute('''SELECT r.*, COALESCE(v.status,'open') AS status, COALESCE(v.note,'') AS note
                FROM question_reports r LEFT JOIN question_report_reviews v ON r.id=v.report_id
                ORDER BY r.created DESC,r.id DESC LIMIT 51 OFFSET ?''',((page-1)*50,)).fetchall()
            return self.json({'reports':[dict(row) for row in rows[:50]],'hasMore':len(rows)>50})

        if path=='/api/me':

            profiles=[dict(r) for r in db.execute('SELECT id,nickname,settings FROM profiles WHERE account_id=?',(a['id'],))]

            for p in profiles:p['settings']=json.loads(p['settings'])
            premium_expiry=premium_until(db,a['id'])

            return self.json({'id':a['id'],'email':a['email'],'emailVerified':bool(db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone()),'verificationRequired':MODE=='production','backupAvailable':family_backup.status(db,a['id'])['available'],'role':a['role'],'parentUnlocked':a['parent_until']>time.time(),'profiles':profiles,'premium':bool(premium_expiry),'premiumUntil':premium_expiry,'testerAccessEnabled':tester_access_enabled(),'billingMode':billing_mode(a),'parentalConsent':parental_consent.status(db,a['id'],MODE=='production')})

        if path=='/api/parent/consent/status':

            return self.json(parental_consent.status(db,a['id'],MODE=='production',True))

        if path=='/api/parent/summary/status':

            return self.json({'enabled':parent_summary.allowed(a['email'])})

        if path in ['/api/backup/status','/api/backup/latest']:

            self.account(db,parent=True)

            if path.endswith('status'):return self.json({**family_backup.status(db,a['id']),'emailVerified':bool(db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone())})

            if MODE=='production' and not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone():raise APIError(403,'Verify your parent email first')

            if MODE=='production' and os.getenv('WOPH_DATA_REGION')!='ID':raise APIError(503,'Backup hosting must be configured in Indonesia')

            return self.json(family_backup.load(db,a['id'],family_backup.key(DB,MODE)))

        if path=='/api/content':

            row,data=content_row(db);return self.json({'version':row['version'],'status':row['status'],'data':data,'premium':entitled(db,a['id'])})

        if path.startswith('/api/profile/'):

            pid=path.split('/')[-1];p=self.profile(db,a,pid)

            runs=[dict(r) for r in db.execute('SELECT * FROM mission_runs WHERE profile_id=? ORDER BY updated DESC',(pid,))]

            return self.json({'profile':dict(p),'runs':runs,'inventory':[dict(r) for r in db.execute('SELECT * FROM inventory WHERE profile_id=?',(pid,))],'decorations':[dict(r) for r in db.execute('SELECT * FROM decorations WHERE profile_id=?',(pid,))]})

        if path.startswith('/api/run/'):

            row=db.execute('SELECT * FROM mission_runs WHERE id=?',(path.split('/')[-1],)).fetchone()

            if not row:raise APIError(404,'Run not found')

            self.profile(db,a,row['profile_id']);_,data=content_row(db,row['version'])

            mission=next(m for m in data['missions'] if m['id']==row['mission_id'])

            if mission.get('access')!='free' and mission['id'] not in data['config'].get('freeMissionIds',[]) and not entitled(db,a['id']):raise APIError(402,'Subscription access has expired')

            return self.json({'run':dict(row),'content':data})

        if path=='/api/admin/content':

            self.account(db,admin=True);row=db.execute('SELECT * FROM content ORDER BY version DESC LIMIT 1').fetchone()

            return self.json({'version':row['version'],'status':row['status'],'data':json.loads(row['payload']),'versions':[dict(r) for r in db.execute('SELECT version,status,created FROM content ORDER BY version DESC')],'audio':[dict(r) for r in db.execute('SELECT * FROM audio ORDER BY created DESC')]})

        raise APIError(404,'Not found')

    def post_api(self,path,d,db):

        now=time.time()

        if path in ['/api/password/forgot','/api/password/reset']:

            key='reset:'+self.client_ip();attempts=self.server.login_attempts.setdefault(key,[]);attempts[:]=[t for t in attempts if t>now-900]

            if len(attempts)>=5:raise APIError(429,'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')

            attempts.append(now)

            if path.endswith('forgot'):

                email=str(d.get('email','')).strip().lower()

                if not re.fullmatch(r'[^@\s]{1,100}@[^@\s]{1,100}\.[^@\s]{2,30}',email):raise APIError(400,'Masukkan email yang valid.')

                if not all(os.getenv(k) for k in ['WOPH_SMTP_HOST','WOPH_SMTP_FROM','WOPH_PUBLIC_URL']):raise APIError(503,'Pemulihan email belum diaktifkan. Silakan coba lagi nanti.')

                account=db.execute('SELECT id FROM accounts WHERE email=?',(email,)).fetchone()

                if account:

                    token=secrets.token_urlsafe(40);send_reset(email,token)

                    db.execute('DELETE FROM password_resets WHERE account_id=? OR expires<?',(account['id'],now))

                    db.execute('INSERT INTO password_resets VALUES(?,?,?)',(digest(token),account['id'],now+1200))

                return self.json({'ok':True})

            token=str(d.get('token',''));password=str(d.get('password',''))

            row=db.execute('SELECT * FROM password_resets WHERE token=? AND expires>?',(digest(token),now)).fetchone()

            if not row:raise APIError(400,'Tautan tidak valid atau kedaluwarsa. Minta tautan baru.')

            if not 8<=len(password)<=200:raise APIError(400,'Gunakan kata sandi 8–200 karakter.')

            db.execute('UPDATE accounts SET password=? WHERE id=?',(password_hash(password),row['account_id']))

            db.execute('DELETE FROM sessions WHERE account_id=?',(row['account_id'],))

            db.execute('DELETE FROM password_resets WHERE account_id=?',(row['account_id'],))

            return self.json({'ok':True})

        if path=='/api/email/verification/confirm':

            token=str(d.get('token',''));row=db.execute('SELECT account_id FROM verification_tokens WHERE token=? AND expires>?',(digest(token),now)).fetchone()

            if not row:raise APIError(400,'Verification link is invalid or expired')

            db.execute('INSERT OR REPLACE INTO verified_accounts VALUES(?,?)',(row['account_id'],now));db.execute('DELETE FROM verification_tokens WHERE account_id=?',(row['account_id'],));return self.json({'ok':True})

        if path in ['/api/register','/api/login']:

            email=str(d.get('email','')).lower().strip();password=str(d.get('password',''))

            if not re.fullmatch(r'[^@\s]{1,100}@[^@\s]{1,100}\.[^@\s]{2,30}',email) or not 8<=len(password)<=200:raise APIError(400,'Use a valid email and password of 8–200 characters')

            ip=self.client_ip();attempts=self.server.login_attempts.setdefault(ip,[]);attempts[:]=[t for t in attempts if t>now-60]

            if len(attempts)>=12:raise APIError(429,'Please wait before trying again')

            attempts.append(now)

            if path.endswith('register'):

                if MODE=='production' and not all(os.getenv(k) for k in ['WOPH_SMTP_HOST','WOPH_SMTP_FROM','WOPH_PUBLIC_URL']):raise APIError(503,'Parent email verification is not configured')

                aid=uid();db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',(aid,email,password_hash(password),'parent',now));a=db.execute('SELECT * FROM accounts WHERE id=?',(aid,)).fetchone()

            else:

                a=db.execute('SELECT * FROM accounts WHERE email=?',(email,)).fetchone()

                if not a or not password_ok(password,a['password']):raise APIError(401,'Email or password incorrect')

            if path.endswith('register') and all(os.getenv(k) for k in ['WOPH_SMTP_HOST','WOPH_SMTP_FROM','WOPH_PUBLIC_URL']):

                verify=secrets.token_urlsafe(40);send_verification(email,verify);db.execute('INSERT INTO verification_tokens VALUES(?,?,?)',(digest(verify),a['id'],now+86400))

            token=secrets.token_urlsafe(40);db.execute('INSERT INTO sessions VALUES(?,?,?,?)',(digest(token),a['id'],now+86400*7,now+300))

            secure='; Secure' if MODE=='production' else ''

            return self.json({'ok':True},cookie=f'woph_session={token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=604800{secure}')

        a=self.account(db)

        if path=='/api/admin/question-reports/review':
            self.account(db,admin=True)
            if not isinstance(d,dict) or set(d)!={'id','status','note'} or d['status'] not in ('open','reviewing','fixed'):
                raise APIError(400,'Invalid report review')
            if not isinstance(d['id'],str) or not isinstance(d['note'],str) or len(d['note'])>1000:
                raise APIError(400,'Invalid report review')
            if not db.execute('SELECT 1 FROM question_reports WHERE id=?',(d['id'],)).fetchone():
                raise APIError(404,'Report not found')
            db.execute('''INSERT INTO question_report_reviews(report_id,status,note) VALUES(?,?,?)
                ON CONFLICT(report_id) DO UPDATE SET status=excluded.status,note=excluded.note''',
                (d['id'],d['status'],d['note'].strip()))
            return self.json({'ok':True})

        if path=='/api/question-reports':
            if os.getenv('WOPH_QUESTION_REPORTS','1' if MODE=='development' else '0')!='1':
                raise APIError(404,'Question reporting is unavailable')
            fields={'id','activity','question','language','category','version'}
            if not isinstance(d,dict) or set(d)!=fields:
                raise APIError(400,'Invalid question report')
            patterns={'id':r'[0-9a-f-]{36}','activity':r'[a-z0-9-]{1,40}','question':r'[A-Za-z0-9_:-]{1,140}'}
            if any(not isinstance(d[key],str) or not re.fullmatch(pattern,d[key]) for key,pattern in patterns.items()):
                raise APIError(400,'Invalid question reference')
            if d['language'] not in ('id','en') or d['category'] not in ('audio','image','answer','controls','other'):
                raise APIError(400,'Invalid report category or language')
            if type(d['version']) is not int or not db.execute('SELECT 1 FROM content WHERE version=?',(d['version'],)).fetchone():
                raise APIError(400,'Invalid content version')
            rate=self.server.login_attempts.setdefault('question-report:'+a['id'],[])
            rate[:]=[sent for sent in rate if sent>now-3600]
            if len(rate)>=25:raise APIError(429,'Report limit reached. Try again later.')
            saved=db.execute('INSERT OR IGNORE INTO question_reports VALUES(?,?,?,?,?,?,?)',
                (d['id'],d['activity'],d['question'],d['language'],d['category'],d['version'],now))
            if saved.rowcount:rate.append(now)
            return self.json({'ok':True})

        if path in ['/api/parent/consent','/api/parent/consent/revoke']:

            if path.endswith('/revoke'):

                self.account(db,parent=True)

                if not password_ok(str(d.get('password','')),a['password']):raise APIError(403,'Parent password confirmation required')

                if d.get('confirmDelete') is not True:raise APIError(400,'Confirm removal of child cloud profiles and backup.')

                return self.json(parental_consent.revoke(db,a['id']))

            return self.json(parental_consent.accept(db,a['id'],d.get('noticeVersion'),d.get('accepted')))

        if path in ['/api/profiles','/api/settings','/api/run/start','/api/run/step','/api/decorate','/api/backup/save']:

            parental_consent.require(db,a['id'],MODE=='production')

        if path in ['/api/backup/save','/api/backup/delete','/api/email/verification/request']:

            if not path.endswith('/request'):self.account(db,parent=True)

            if path.endswith('/request'):

                if db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone():return self.json({'ok':True,'verified':True})

                attempts=self.server.login_attempts.setdefault('verify:'+a['id'],[]);attempts[:]=[t for t in attempts if t>now-300]

                if attempts:raise APIError(429,'Wait five minutes before requesting another email')

                verify=secrets.token_urlsafe(40);send_verification(a['email'],verify);attempts.append(now);db.execute('DELETE FROM verification_tokens WHERE account_id=?',(a['id'],));db.execute('INSERT INTO verification_tokens VALUES(?,?,?)',(digest(verify),a['id'],now+86400));return self.json({'ok':True})

            if path.endswith('/delete'):

                if not password_ok(str(d.get('password','')),a['password']):raise APIError(403,'Password confirmation required')

                recovery_guard.invalidate(db)

                return self.json(family_backup.delete(db,a['id'],d.get('expectedRevision')))

            if d.get('consentVersion')!='full-history-v1':raise APIError(400,'Explicit parent backup consent is required')

            if MODE=='production':

                if os.getenv('WOPH_DATA_REGION')!='ID':raise APIError(503,'Backup hosting must be configured in Indonesia')

                if not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone():raise APIError(403,'Verify your parent email first')

            return self.json(family_backup.save(db,a['id'],d.get('snapshot'),d.get('expectedRevision'),family_backup.key(DB,MODE)))

        if path=='/api/parent/summary/send':

            # Parent-pressed only: aggregate counts built on the device, sent to the
            # account's own address. Off unless WOPH_PARENT_SUMMARY allows it.
            self.account(db,parent=True)

            if not parent_summary.allowed(a['email']):raise APIError(403,'Weekly summary email is not enabled')

            if MODE=='production' and not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone():raise APIError(403,'Verify your parent email first')

            nicknames={r['nickname'] for r in db.execute('SELECT nickname FROM profiles WHERE account_id=?',(a['id'],))}

            try:

                summary=parent_summary.validate(d.get('summary'),nicknames);parent_summary.claim(db,a['id'])

            except parent_summary.SummaryError as error:raise APIError(error.status,error.message)

            try:send_summary(a['email'],summary)

            except APIError:

                db.execute('DELETE FROM parent_summary_log WHERE account_id=?',(a['id'],));raise

            return self.json({'ok':True})

        if path=='/api/logout':

            db.execute('DELETE FROM sessions WHERE token=?',(self.session_hash,));return self.json({'ok':True},cookie='woph_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')

        if path=='/api/parent/lock':

            db.execute('UPDATE sessions SET parent_until=0 WHERE token=?',(self.session_hash,));return self.json({'ok':True})

        if path=='/api/parent/challenge':
            # Parent gate: a multiplication question kept on the server for this
            # session, answered once. Destructive actions (delete profile/account,
            # consent withdrawal, backup delete) still confirm the password.
            x,y=secrets.choice(range(3,10)),secrets.choice(range(3,10))
            self.server.__dict__.setdefault('parent_challenges',{})[self.session_hash]=(x*y,now+180)
            return self.json({'a':x,'b':y})

        if path=='/api/parent/unlock':

            attempts=self.server.login_attempts.setdefault('gate:'+a['id'],[]);attempts[:]=[t for t in attempts if t>now-60]

            if len(attempts)>=5:raise APIError(429,'Please wait before trying again')

            attempts.append(now)

            if 'answer' in d:
                expected,expires=self.server.__dict__.setdefault('parent_challenges',{}).pop(self.session_hash,(None,0))
                if expected is None or expires<now or str(d.get('answer','')).strip()!=str(expected):raise APIError(403,'Parent answer incorrect')
            elif not password_ok(str(d.get('password','')),a['password']):raise APIError(403,'Parent password incorrect')

            db.execute('UPDATE sessions SET parent_until=? WHERE token=?',(now+300,self.session_hash));return self.json({'ok':True})

        if path=='/api/tester-access/redeem':
            if not tester_access_enabled():raise APIError(404,'Tester access is unavailable')
            self.account(db,parent=True)
            if MODE=='production' and not db.execute('SELECT 1 FROM verified_accounts WHERE account_id=?',(a['id'],)).fetchone():
                raise APIError(403,'Verify your parent email first')
            code=d.get('code')
            if not isinstance(code,str) or not re.fullmatch(r'[A-Za-z0-9_-]{24}',code):
                raise APIError(400,'Invalid tester code')
            attempts=self.server.login_attempts.setdefault('tester-code:'+a['id'],[])
            attempts[:]=[attempt for attempt in attempts if attempt>now-600]
            if len(attempts)>=10:raise APIError(429,'Please wait before trying another code')
            attempts.append(now)
            db.execute('BEGIN IMMEDIATE')
            invite=db.execute('SELECT expires,claimed_at,account_id FROM tester_invites WHERE token_hash=?',(digest(code),)).fetchone()
            if not invite or invite['expires']<=now or (invite['claimed_at'] is not None and invite['account_id']!=a['id']):
                raise APIError(400,'Invalid, expired or already used tester code')
            if invite['claimed_at'] is None:
                db.execute('UPDATE tester_invites SET claimed_at=?,account_id=? WHERE token_hash=?',(now,a['id'],digest(code)))
            db.commit()
            return self.json({'premiumUntil':premium_until(db,a['id'])})

        if path in ['/api/profiles','/api/settings','/api/profile/delete','/api/account/delete']:

            self.account(db,parent=True)

            if path=='/api/profiles':

                name=str(d.get('nickname','')).strip()[:30]

                if not name:raise APIError(400,'Nickname required')

                db.execute('BEGIN IMMEDIATE')

                if db.execute('SELECT count(*) FROM profiles WHERE account_id=?',(a['id'],)).fetchone()[0]>=3:raise APIError(400,'Maximum three child profiles per parent account')

                pid=uid();settings={'uiLanguage':d.get('uiLanguage','en'),'language':d.get('language','en'),'ageBand':d.get('ageBand','2-3'),'startingPoint':d.get('startingPoint','unknown'),'minutes':15,'microphone':False}

                if d.get('gender') in ['girl','boy']:settings['gender']=d['gender']

                allowed_interests={'logic','reading','drawing','puzzles','stories','quests'}

                if isinstance(d.get('interests'),list):settings['interests']=list(dict.fromkeys(i for i in d['interests'] if isinstance(i,str) and i in allowed_interests))

                if d.get('letterFamiliarity') in ['reading','most','some','not-yet']:settings['letterFamiliarity']=d['letterFamiliarity']

                if d.get('emotions') in ['independent','with-help','learning']:settings['emotions']=d['emotions']

                if settings['language'] not in ['id','en'] or settings['uiLanguage'] not in ['id','en']:raise APIError(400,'Invalid language')

                db.execute('INSERT INTO profiles VALUES(?,?,?,?)',(pid,a['id'],name,encode(settings)));return self.json({'id':pid})

            if path=='/api/settings':

                p=self.profile(db,a,d['profileId']);settings=json.loads(p['settings'])

                if 'nickname' in d:

                    name=str(d['nickname']).strip()

                    if not 1<=len(name)<=30:raise APIError(400,'Use a nickname with 1–30 characters')

                    db.execute('UPDATE profiles SET nickname=? WHERE id=?',(name,p['id']))

                for k in ['language','uiLanguage','minutes','microphone','ageBand','startingPoint','letterFamiliarity','emotions','gender','interests']:

                    if k in d:settings[k]=d[k]

                if 'ageBand' in d and settings.get('ageBand') not in ['2-3','4-5','6-7+']:raise APIError(400,'Invalid age group')
                if settings.get('letterFamiliarity') not in [None,'reading','most','some','not-yet']:raise APIError(400,'Invalid letter familiarity')
                if settings.get('emotions') not in [None,'independent','with-help','learning']:raise APIError(400,'Invalid emotion observation')
                if settings.get('gender') not in [None,'girl','boy']:raise APIError(400,'Invalid gender preference')
                if 'interests' in settings and (not isinstance(settings['interests'],list) or any(i not in ['logic','reading','drawing','puzzles','stories','quests'] for i in settings['interests'])):raise APIError(400,'Invalid interests')
                if settings['language'] not in ['id','en'] or settings['uiLanguage'] not in ['id','en'] or type(settings['minutes']) is not int or not 5<=settings['minutes']<=60 or type(settings['microphone']) is not bool:raise APIError(400,'Invalid settings')

                db.execute('UPDATE profiles SET settings=? WHERE id=?',(encode(settings),p['id']));return self.json({'ok':True})

            if not password_ok(str(d.get('password','')),a['password']):raise APIError(403,'Password confirmation required')

            if path=='/api/profile/delete':

                self.profile(db,a,d['profileId'])

                recovery_guard.invalidate(db)

                if family_backup.status(db,a['id'])['available']:family_backup.remove_profile(db,a['id'],d['profileId'],family_backup.key(DB,MODE))

                db.execute('DELETE FROM profiles WHERE id=?',(d['profileId'],))

            else:

                recovery_guard.invalidate(db)

                db.execute('DELETE FROM accounts WHERE id=?',(a['id'],))

            return self.json({'ok':True})

        if path=='/api/run/start':

            p=self.profile(db,a,d['profileId']);settings=json.loads(p['settings']);row,data=content_row(db)

            m=next((m for m in data['missions'] if m['id']==d['missionId']),None)

            if not m or m['language']!=settings['language']:raise APIError(400,'Mission does not match session language')

            free=m['id'] in data['config'].get('freeMissionIds',[]) or m.get('access')=='free'

            if not free and not entitled(db,a['id']):raise APIError(402,'Parent subscription required')

            pre=m.get('prerequisite')

            if pre and not db.execute("SELECT 1 FROM mission_runs WHERE profile_id=? AND mission_id=? AND status='completed'",(p['id'],pre)).fetchone():raise APIError(409,'Complete the previous mission first')

            run=db.execute("SELECT * FROM mission_runs WHERE profile_id=? AND mission_id=? AND status='active' ORDER BY updated DESC LIMIT 1",(p['id'],m['id'])).fetchone()

            if run:return self.json({'run':dict(run)})

            rid=uid();db.execute('INSERT INTO mission_runs VALUES(?,?,?,?,?,?,?,?,?)',(rid,p['id'],m['id'],row['version'],0,settings['language'],'active',now,now))

            return self.json({'run':dict(db.execute('SELECT * FROM mission_runs WHERE id=?',(rid,)).fetchone())})

        if path=='/api/run/step':

            run=db.execute('SELECT * FROM mission_runs WHERE id=?',(d['runId'],)).fetchone()

            if not run:raise APIError(404,'Run not found')

            self.profile(db,a,run['profile_id']);_,data=content_row(db,run['version']);m=next(m for m in data['missions'] if m['id']==run['mission_id'])

            if m.get('access')!='free' and m['id'] not in data['config'].get('freeMissionIds',[]) and not entitled(db,a['id']):raise APIError(402,'Subscription access has expired')

            step=d.get('step');eid=str(d.get('eventId',''))

            if not re.fullmatch('[a-zA-Z0-9-]{12,80}',eid):raise APIError(400,'Event ID required')

            if db.execute('SELECT 1 FROM events WHERE id=? AND run_id=?',(eid,run['id'])).fetchone():return self.json({'run':dict(run),'duplicate':True})

            if step!=run['step'] or run['status']!='active':raise APIError(409,'Step changed; reload the mission')

            activity=m['activities'][step];proof=d.get('proof',{});engine=activity['engine']

            if engine=='trace' and not (isinstance(proof.get('strokes'),int) and proof['strokes']==len(activity['strokes']) and proof.get('coverage',0)>=.85):raise APIError(422,'Complete the trace first')

            if engine=='match' and proof.get('choice')!=activity['target']:raise APIError(422,'Match the target first')

            if engine=='speak' and proof.get('mode') not in ['word-recognized','picture-fallback']:raise APIError(422,'Complete the speaking activity or picture alternative')

            # Store only game outcome. No transcript, waveform, recording or phonetic score.

            outcome='picture-fallback' if proof.get('mode')=='picture-fallback' else 'completed'

            db.execute('INSERT INTO events VALUES(?,?,?,?,?)',(eid,run['id'],step,outcome,now))

            completed=step+1==len(m['activities']);status='completed' if completed else 'active'

            db.execute('UPDATE mission_runs SET step=?,status=?,updated=? WHERE id=?',(step+1,status,now,run['id']))

            if completed:db.execute('INSERT OR IGNORE INTO inventory VALUES(?,?,?)',(run['profile_id'],m['reward'],now))

            return self.json({'run':dict(db.execute('SELECT * FROM mission_runs WHERE id=?',(run['id'],)).fetchone()),'reward':m['reward'] if completed else None})

        if path=='/api/decorate':

            self.profile(db,a,d['profileId'])

            if not db.execute('SELECT 1 FROM inventory WHERE profile_id=? AND item_id=?',(d['profileId'],d['itemId'])).fetchone():raise APIError(403,'Item is not in this profile inventory')

            x=float(d['x']);y=float(d['y'])

            if not 0<=x<=1 or not 0<=y<=1:raise APIError(400,'Invalid position')

            db.execute('INSERT OR REPLACE INTO decorations VALUES(?,?,?,?)',(d['profileId'],d['itemId'],x,y));return self.json({'ok':True})

        if path=='/api/billing/verify':

            self.account(db,parent=True)

            if billing_mode(a)!='google':raise APIError(503,'Development build: real purchases disabled')

            token=d.get('purchaseToken')
            if not isinstance(token,str) or not 1<=len(token)<=8192 or any(ord(c)<33 or ord(c)>126 for c in token):raise APIError(400,'Invalid purchase token')
            state,expires=verify_google_subscription(token,a['id']);token_hash=digest(token)

            owner=db.execute('SELECT account_id FROM entitlements WHERE token_hash=?',(token_hash,)).fetchone()

            if owner and owner['account_id']!=a['id']:raise APIError(403,'Purchase already linked')

            subscription_sync.apply_entitlement(db,a['id'],token_hash,state,expires,time.time())
            if os.getenv('WOPH_BILLING_TOKEN_STORAGE')=='1':
                subscription_sync.remember(db,family_backup.key(DB,MODE),a['id'],token,state,expires)
            return self.json({'premium':entitled(db,a['id'])})

        if path.startswith('/api/admin/'):

            self.account(db,admin=True)

            if path=='/api/admin/draft':

                data=d['data'];errors=validate_content(data,db,False)

                if errors:raise APIError(422,'; '.join(errors[:12]))

                version=db.execute('SELECT max(version)+1 FROM content').fetchone()[0]

                db.execute('INSERT INTO content VALUES(?,?,?,?)',(version,encode(data),'draft',now));db.execute('INSERT INTO admin_audit(account_id,action,version,created) VALUES(?,?,?,?)',(a['id'],'draft',version,now));return self.json({'version':version})

            if path in ['/api/admin/validate','/api/admin/publish']:

                row,data=content_row(db,int(d['version']));errors=validate_content(data,db,True)

                if path.endswith('publish'):

                    if row['status']!='draft':raise APIError(409,'Only drafts may be published')

                    if errors:return self.json({'error':'Publishing blocked by validation','errors':errors},422)

                    db.execute("UPDATE content SET status='published' WHERE version=?",(row['version'],));db.execute('INSERT INTO admin_audit(account_id,action,version,created) VALUES(?,?,?,?)',(a['id'],'publish',row['version'],now))

                return self.json({'valid':not errors,'errors':errors})

            if path=='/api/admin/dev-entitlement':

                if MODE!='development' or os.getenv('WOPH_BILLING','development')!='development':raise APIError(403,'Development adapter disabled')

                if not db.execute("SELECT 1 FROM accounts WHERE id=? AND role='parent'",(d['accountId'],)).fetchone():raise APIError(404,'Family account not found')

                state=d.get('state','active');seconds=int(d.get('seconds',3600))

                if state not in ['active','canceled','expired','pending','on-hold']:raise APIError(400,'Invalid entitlement state')

                db.execute('INSERT OR REPLACE INTO entitlements VALUES(?,?,?,?,NULL)',(d['accountId'],'development',state,now+min(max(seconds,-1),86400)))

                return self.json({'ok':True,'simulated':True})

            if path=='/api/admin/audio/generate':

                key=os.getenv('OPENAI_API_KEY')

                if not key:raise APIError(503,'Audio provider not configured; no audio generated')

                text=str(d.get('text','')).strip();language=d.get('language');kind=d.get('kind')

                if not text or len(text)>1000 or language not in ['id','en'] or kind not in ['word','phoneme','instruction','response']:raise APIError(400,'Invalid audio script')

                aid=uid();file=aid+'.mp3'

                request=Request('https://api.openai.com/v1/audio/speech',data=json.dumps({'model':os.getenv('WOPH_TTS_MODEL','gpt-4o-mini-tts'),'voice':os.getenv('WOPH_TTS_VOICE','coral'),'input':text,'instructions':'Speak warmly and clearly in '+('Indonesian' if language=='id' else 'English')+'. Do not add words.','response_format':'mp3'}).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'})

                try:

                    with urlopen(request,timeout=45) as res:audio=res.read(10*1024*1024)

                except Exception:raise APIError(502,'Audio provider unavailable; nothing published')

                (MEDIA/file).write_bytes(audio);db.execute('INSERT INTO audio VALUES(?,?,?,?,?,?,?,?)',(aid,text,language,kind,'openai','draft',file,now));return self.json({'id':aid,'status':'draft','url':'/media/'+file})

            if path=='/api/admin/image':

                import base64

                raw=base64.b64decode(d['data'],validate=True)

                if len(raw)>700000:raise APIError(413,'Maximum image size is 700KB')

                mime=d.get('type');ext={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}.get(mime)

                valid=(mime=='image/png' and raw.startswith(b'\x89PNG\r\n\x1a\n')) or (mime=='image/jpeg' and raw.startswith(b'\xff\xd8\xff')) or (mime=='image/webp' and raw.startswith(b'RIFF') and raw[8:12]==b'WEBP')

                if not ext or not valid:raise APIError(400,'A valid PNG, JPEG or WebP image is required')

                directory=ROOT/'backend/data/images';directory.mkdir(exist_ok=True);file=uid()+'.'+ext;(directory/file).write_bytes(raw)

                return self.json({'path':'/uploads/'+file})

            if path=='/api/admin/audio/review':

                if d.get('status') not in ['approved','rejected']:raise APIError(400,'Invalid review status')

                if not db.execute('SELECT 1 FROM audio WHERE id=?',(d['id'],)).fetchone():raise APIError(404,'Audio not found')

                db.execute('UPDATE audio SET status=? WHERE id=?',(d['status'],d['id']));return self.json({'ok':True})

        raise APIError(404,'Not found')

    def static(self,path):

        parts=unquote(path).replace(chr(92),'/').split('/')
        for part in parts:
            name=part.rstrip(' .').lower()
            if name=='.env' or name.startswith('.env.') or name.endswith('.env'):
                raise APIError(404,'File not found')

        if path.startswith('/media/'):

            with connect() as db:

                a=self.account(db);file=path.split('/')[-1];row=db.execute('SELECT status FROM audio WHERE path=?',(file,)).fetchone()

                if not row or (row['status']!='approved' and a['role']!='admin'):raise APIError(404,'Audio not found')

            base=MEDIA;relative=file

        elif path in ['/word-board.js','/word-board.css','/pet-care-core.js','/premium-access.js','/family-backup.js','/backup-panel.js','/syllable-content.js','/materials-expansion.js','/syllable-core.js','/syllable-player.js','/syllable-player.css','/child-guide.js','/pet-scenes.js','/child-ux.css','/child-ux.js','/wardrobe-2d.js','/wardrobe-core.js','/wardrobe-3d.js','/wardrobe-player.js','/wardrobe-player.css','/pet-player.js','/pet-player.css','/word-world-theme.css','/journey-rewards.js','/layout-refinement.css','/visual-kit.js','/materials-3d.css','/audio-manager.js','/music.css','/literacy-content.js','/literacy-core.js','/literacy-player.js','/literacy-player.css','/learning-catalog.js','/learning-progress.js','/world-home.js','/world-home.css','/world-tokens.css','/welcome.js','/welcome.css','/welcome-tokens.css','/welcome-icons.js','/discovery.js','/discovery.css','/trace-core.js','/trace-player.js','/trace-player.css','/twins-core.js','/twins-player.js','/twins-player.css','/spelling-core.js','/spelling-player.js','/spelling-player.css','/letters-core.js','/letters-player.js','/letters-player.css','/uppercase-journey.js','/uppercase-journey.css','/play-tokens.css','/play-core.js','/play-player.js','/play-player.css','/shapes-journey.js','/count-core.js','/count-player.js','/count-player.css']:base=ROOT/'prototype';relative=path.lstrip('/')

        elif path.startswith('/uploads/'):base=ROOT/'backend/data/images';relative=path[len('/uploads/'):]

        elif path.startswith('/assets/'):base=ROOT/'prototype/assets';relative=path[len('/assets/'):]

        elif path.startswith('/characters/'):base=ROOT/'design/characters';relative=path[len('/characters/'):]

        elif path.startswith('/art/'):

            from word_art import word_svg

            body=word_svg(path.split('/')[-1].removesuffix('.svg')).encode();self.send_response(200);self.send_header('Content-Type','image/svg+xml');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return

        else:base=ROOT/'app';relative=path.lstrip('/') or 'index.html'

        file=(base/unquote(relative)).resolve()

        if not file.is_relative_to(base.resolve()) or not file.is_file():raise APIError(404,'File not found')

        body,encoding,self.cache_control=static_payload(file,path,urlparse(self.path).query,self.headers.get('Accept-Encoding',''))
        self.send_response(200);self.send_header('Content-Type',mimetypes.guess_type(file.name)[0] or 'application/octet-stream')
        if encoding:self.send_header('Content-Encoding',encoding)
        self.send_header('Vary','Accept-Encoding');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)

STATIC_TEXT={'.js','.css','.html','.json','.svg','.txt','.map'}
_gzip_cache={}

def static_payload(file,path,query,accept):
    """Bytes, Content-Encoding and Cache-Control for a static file.

    Files requested with a ?v= version are immutable for a year. Images, audio and
    fonts under /assets/ use versioned file names, so a week is safe. Pages,
    manifests and unversioned files keep no-store so a deploy is seen at once.
    Text is gzip-compressed (cached per file and modification time)."""
    import gzip
    suffix=file.suffix.lower()
    if 'v=' in query and suffix in STATIC_TEXT-{'.html','.json'}:policy='public, max-age=31536000, immutable'
    elif path.startswith('/assets/') and suffix not in {'.json','.html'}:policy='public, max-age=604800'
    else:policy='no-store'
    if suffix in STATIC_TEXT and 'gzip' in accept.lower():
        stat=file.stat();key=str(file)
        hit=_gzip_cache.get(key)
        if not hit or hit[0]!=stat.st_mtime_ns:
            raw=file.read_bytes()
            hit=(stat.st_mtime_ns,gzip.compress(raw,6,mtime=0) if len(raw)>1024 else None,raw)
            if len(_gzip_cache)>600:_gzip_cache.clear()
            _gzip_cache[key]=hit
        if hit[1] is not None:return hit[1],'gzip',policy
        return hit[2],'',policy
    return file.read_bytes(),'',policy

def serve(host='127.0.0.1',port=4180):

    if MODE=='production':

        if os.getenv('WOPH_DATA_REGION')!='ID':raise RuntimeError('Production account hosting must be in Indonesia')

        family_backup.key(DB,MODE)

        if not all(os.getenv(k) for k in ['WOPH_SMTP_HOST','WOPH_SMTP_FROM','WOPH_PUBLIC_URL']):raise RuntimeError('Production email delivery must be configured')

        if not os.environ['WOPH_PUBLIC_URL'].startswith('https://'):raise RuntimeError('Production requires HTTPS')

    initialize();server=ThreadingHTTPServer((host,port),Handler);server.login_attempts={}

    print(f'WOPH: http://{host}:{port} | admin: /admin.html | {MODE}',flush=True);server.serve_forever()

if __name__=='__main__':

    parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=4180);parser.add_argument('--host',default='127.0.0.1');parser.add_argument('--create-admin',action='store_true');args=parser.parse_args()

    if args.create_admin:

        import getpass

        initialize();email=input('Admin email: ').strip().lower();password=getpass.getpass('Admin password (minimum 10): ')

        if len(password)<10:raise SystemExit('Password too short')

        with connect() as db:db.execute('INSERT INTO accounts VALUES(?,?,?,?,?)',(uid(),email,password_hash(password),'admin',time.time()))

        print('Admin created. No default admin password exists.')

    else:serve(args.host,args.port)

