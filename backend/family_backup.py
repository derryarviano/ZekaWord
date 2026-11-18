"""Account-owned, opt-in encrypted snapshots. No PINs, credentials, photos or audio."""
import base64, json, math, os, re, secrets, time
from pathlib import Path

class BackupError(Exception):
    def __init__(self,status,message):self.status,self.message=status,message

def initialize(db):
    db.executescript('''
    CREATE TABLE IF NOT EXISTS family_backups(account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,revision INTEGER NOT NULL DEFAULT 0,payload BLOB,updated REAL NOT NULL,consented REAL);
    CREATE TABLE IF NOT EXISTS verified_accounts(account_id TEXT PRIMARY KEY REFERENCES accounts(id) ON DELETE CASCADE,verified REAL NOT NULL);
    CREATE TABLE IF NOT EXISTS verification_tokens(token TEXT PRIMARY KEY,account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,expires REAL NOT NULL);
    ''')

def text(value,maximum=200):
    if not isinstance(value,str) or len(value)>maximum or any(ord(c)<32 for c in value):raise BackupError(400,'Invalid backup text')
    return value

def number(value,maximum=10**15):
    if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value) or not 0<=value<=maximum:raise BackupError(400,'Invalid backup number')
    return value

def fields(value,allowed,required=()):
    if not isinstance(value,dict) or set(value)-set(allowed) or not set(required)<=set(value):raise BackupError(400,'Unsupported backup fields')

def array(value,maximum):
    if not isinstance(value,list) or len(value)>maximum:raise BackupError(400,'Backup list is too large')
    return value

def validate(payload,profile_ids,require_all=True):
    fields(payload,['schema','profiles'],['schema','profiles'])
    if payload['schema']!=1:raise BackupError(400,'Unsupported backup version')
    profiles=array(payload['profiles'],8);seen=set()
    for p in profiles:
        fields(p,['id','practice','wardrobe','books'],['id','practice','wardrobe','books']);pid=text(p['id'],64)
        if pid not in profile_ids or pid in seen:raise BackupError(409,'Profiles changed. Refresh your account before backing up.')
        seen.add(pid);local='profile:'+pid
        sessions=set()
        for r in array(p['practice'],500):
            fields(r,['id','profileId','language','activityId','worldId','startedAt','activeMs','status','helpCount','answers','completedAt','endedAt','wardrobeEligible','coinReward','coinSaveFailed'],['id','profileId','language','activityId','startedAt','activeMs','status'])
            if r['profileId']!=local or r['language'] not in ['en','id'] or r['status'] not in ['started','stopped','completed']:raise BackupError(400,'Invalid practice record')
            sid=text(r['id'],100)
            if sid in sessions:raise BackupError(400,'Duplicate practice session')
            sessions.add(sid);text(r['activityId'],80)
            if r.get('worldId') is not None:text(r['worldId'],80)
            for key in ['startedAt','activeMs','helpCount','completedAt','endedAt','coinReward']:
                if key in r:number(r[key])
            for key in ['wardrobeEligible','coinSaveFailed']:
                if key in r and type(r[key]) is not bool:raise BackupError(400,'Invalid practice flag')
            for a in array(r.get('answers',[]),300):
                fields(a,['questionId','correct','helped','assessment','objectiveId','at'],['questionId','correct'])
                for key in ['questionId','assessment','objectiveId']:
                    if key in a:text(a[key],600)
                if type(a['correct']) is not bool or ('helped'in a and type(a['helped']) is not bool):raise BackupError(400,'Invalid answer')
                if 'at'in a:number(a['at'])
        w=p['wardrobe']
        if w is not None:
            fields(w,['id','balance','owned','equipped','claimed','petStyle','pet'],['id','balance','owned','equipped','claimed'])
            if w['id']!=local or type(w['balance']) is not int:raise BackupError(400,'Invalid wardrobe')
            number(w['balance'],10**9)
            for key,limit in [('owned',100),('claimed',2000)]:
                for value in array(w[key],limit):text(value,100)
                if len(set(w[key]))!=len(w[key]):raise BackupError(400,'Duplicate inventory item')
            fields(w['equipped'],['top','bottom','outfit','neck','head','face','bag','bag-charm'])
            for slot,item in w['equipped'].items():
                if item is not None and text(item,80) not in w['owned']:raise BackupError(400,'Unowned equipped item')
            if w.get('petStyle','boy') not in ['boy','girl']:raise BackupError(400,'Invalid pet style')
            if 'pet'in w:
                pet=w['pet'];fields(pet,['name','stamina','fullness','sleepStartedAt','lastBrushedAt'],['name','stamina','fullness','sleepStartedAt']);text(pet['name'],20);number(pet['stamina'],100);number(pet['fullness'],100)
                if 'lastBrushedAt'in pet:number(pet['lastBrushedAt'])
                if pet['sleepStartedAt'] is not None:number(pet['sleepStartedAt'])
        for b in array(p['books'],20):
            fields(b,['id','profileId','language','createdAt','place','character','object','lines'],['id','profileId','language','createdAt','place','character','object','lines'])
            if b['profileId']!=local or b['language'] not in ['en','id']:raise BackupError(400,'Invalid story book')
            for key in ['id','place','character','object']:text(b[key],100)
            number(b['createdAt'])
            for line in array(b['lines'],8):text(line,240)
    if require_all and seen!=set(profile_ids):raise BackupError(409,'Include every current child profile in the backup')
    if len(json.dumps(payload,ensure_ascii=False).encode())>8*1024*1024:raise BackupError(413,'Backup exceeds 8 MiB')
    return payload

def key(db_path,mode):
    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    except ImportError:raise BackupError(503,'Backup encryption is not installed')
    raw=os.getenv('WOPH_BACKUP_KEY','')
    if raw:
        try:value=base64.b64decode(raw,validate=True)
        except Exception:raise BackupError(503,'Backup key is not configured correctly')
    else:
        if mode=='production':raise BackupError(503,'Production backup key is required')
        file=Path(str(db_path)+'.backup-key')
        try:
            fd=os.open(file,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
            with os.fdopen(fd,'wb')as f:f.write(secrets.token_bytes(32))
        except FileExistsError:pass
        value=file.read_bytes()
    if len(value)!=32:raise BackupError(503,'Backup key must contain 32 bytes')
    return AESGCM(value)

def status(db,account_id):
    row=db.execute('SELECT revision,payload IS NOT NULL AS available,updated,consented FROM family_backups WHERE account_id=?',(account_id,)).fetchone()
    return {'revision':row['revision'] if row else 0,'available':bool(row and row['available']),'updatedAt':row['updated'] if row and row['available'] else None,'consentVersion':'full-history-v1' if row and row['consented'] else None,'scope':'full-history','region':os.getenv('WOPH_DATA_REGION','local-development')}

def encrypted(cipher,aid,revision,payload):
    nonce=secrets.token_bytes(12);aad=f'woph-backup:1:{aid}:{revision}'.encode();return nonce+cipher.encrypt(nonce,json.dumps(payload,ensure_ascii=False,separators=(',',':')).encode(),aad)

def decrypted(cipher,row):
    try:return json.loads(cipher.decrypt(row['payload'][:12],row['payload'][12:],f"woph-backup:1:{row['account_id']}:{row['revision']}".encode()))
    except Exception:raise BackupError(503,'Backup could not be decrypted; do not replace it')

def save(db,aid,payload,expected,cipher,now=None):
    if type(expected)is not int or expected<0:raise BackupError(400,'Expected revision is required')
    if not db.in_transaction:db.execute('BEGIN IMMEDIATE')
    owned={r[0]for r in db.execute('SELECT id FROM profiles WHERE account_id=?',(aid,))};validate(payload,owned)
    current=status(db,aid)
    if expected!=current['revision']:raise BackupError(409,'Backup changed on another device. Download it before saving again.')
    if current['available']:decrypted(cipher,db.execute('SELECT * FROM family_backups WHERE account_id=?',(aid,)).fetchone())
    revision=expected+1;stamp=now or time.time();blob=encrypted(cipher,aid,revision,payload)
    db.execute('INSERT INTO family_backups VALUES(?,?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload,updated=excluded.updated,consented=excluded.consented',(aid,revision,blob,stamp,stamp))
    return status(db,aid)

def load(db,aid,cipher):
    row=db.execute('SELECT * FROM family_backups WHERE account_id=?',(aid,)).fetchone()
    if not row or row['payload'] is None:raise BackupError(404,'No account backup exists')
    payload=decrypted(cipher,row);owned={r[0]for r in db.execute('SELECT id FROM profiles WHERE account_id=?',(aid,))};validate(payload,owned,False)
    return {**status(db,aid),'snapshot':payload}

def delete(db,aid,expected):
    if type(expected)is not int:raise BackupError(400,'Expected revision is required')
    if not db.in_transaction:db.execute('BEGIN IMMEDIATE')
    current=status(db,aid)
    if expected!=current['revision']:raise BackupError(409,'Backup changed. Refresh before deleting it.')
    db.execute('INSERT INTO family_backups VALUES(?,?,NULL,?,NULL) ON CONFLICT(account_id) DO UPDATE SET revision=excluded.revision,payload=NULL,updated=excluded.updated,consented=NULL',(aid,expected+1,time.time()))
    return status(db,aid)

def remove_profile(db,aid,pid,cipher):
    row=db.execute('SELECT * FROM family_backups WHERE account_id=?',(aid,)).fetchone()
    if not row or row['payload'] is None:return
    payload=decrypted(cipher,row);payload['profiles']=[p for p in payload['profiles'] if p['id']!=pid]
    revision=row['revision']+1
    db.execute('UPDATE family_backups SET revision=?,payload=?,updated=? WHERE account_id=?',(revision,encrypted(cipher,aid,revision,payload),time.time(),aid))
