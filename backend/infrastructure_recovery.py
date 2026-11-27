"""Encrypted local ID-only recovery snapshots. No automatic database replacement.
Run on the approved Indonesian host. External epoch and key are not in snapshots.
"""
import argparse, base64, datetime, hashlib, json, os, re, secrets, sqlite3, tempfile, time, zlib
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from cryptography.hazmat.primitives import hashes
from recovery_guard import read_epoch, RecoveryError

RETENTION = 6*86400 + 23*3600  # One-hour safety margin below approved seven days.
NAME = re.compile(r'woph-[0-9]{8}T[0-9]{6}Z-[a-f0-9]{16}\.woph$')

def key(path):
    p=Path(path)
    if p.is_symlink() or p.stat().st_size>1024 or (os.name!='nt' and p.stat().st_mode & 0o077):
        raise ValueError('Unsafe recovery key file')
    raw=base64.b64decode(p.read_text().strip(),validate=True)
    if len(raw)!=32: raise ValueError('Recovery key must be 32 bytes')
    return HKDF(algorithm=hashes.SHA256(),length=32,salt=b'woph-infrastructure-v1',info=b'sqlite-recovery').derive(raw)

def directory(path):
    p=Path(path)
    if p.is_symlink():raise ValueError('Snapshot directory may not be a symlink')
    p.mkdir(mode=0o700,parents=True,exist_ok=True)
    if os.name!='nt':os.chmod(p,0o700)
    return p

def header(path):
    with Path(path).open('rb') as stream:
        line=stream.readline(2049)
        if len(line)>2048 or not line.endswith(b'\n'):raise ValueError('Invalid snapshot header')
        meta=json.loads(line)
        if meta.get('format')!=1 or meta.get('country')!='ID':raise ValueError('Unsupported snapshot')
        created=meta['created']; expires=meta['expires']
        if type(created) not in (int,float) or type(expires) not in (int,float) or not created<expires<=created+RETENTION:
            raise ValueError('Invalid snapshot retention')
        return meta,line.rstrip(b'\n'),stream.read()

def purge(folder,state,now=None):
    now=time.time() if now is None else now; epoch=read_epoch(state); removed=0
    for p in directory(folder).iterdir():
        if p.is_symlink() or not p.is_file() or not NAME.fullmatch(p.name):continue
        try:
            meta,_,_=header(p)
            invalid=meta['expires']<=now or meta['epoch']!=epoch or meta['created']>now+60
        except (OSError,ValueError,KeyError,TypeError): invalid=True
        if invalid:p.unlink();removed+=1
    return removed

def snapshot(db,state,folder,keyfile,now=None):
    now=time.time() if now is None else now; folder=directory(folder); k=key(keyfile)
    lock=sqlite3.connect(str(db),timeout=30)
    temp=None
    try:
        lock.execute('BEGIN IMMEDIATE')
        epoch=read_epoch(state)
        fd,temp=tempfile.mkstemp(prefix='.woph-snapshot-',dir=folder);os.close(fd)
        source=sqlite3.connect(Path(db).resolve().as_uri()+'?mode=ro',uri=True)
        target=sqlite3.connect(temp)
        try:
            source.backup(target)
            # Receipts are not included in recovery copies or progress backups.
            if target.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='billing_tokens'").fetchone():
                target.execute('PRAGMA secure_delete=ON')
                target.execute('DELETE FROM billing_tokens')
                target.commit()
                target.execute('VACUUM')
        finally:target.close();source.close()
        payload=Path(temp).read_bytes();nonce=secrets.token_bytes(12)
        meta={'format':1,'country':'ID','created':now,'expires':now+RETENTION,'epoch':epoch,'nonce':base64.b64encode(nonce).decode(),'sha256':hashlib.sha256(payload).hexdigest()}
        aad=json.dumps(meta,sort_keys=True,separators=(',',':')).encode()
        data=aad+b'\n'+AESGCM(k).encrypt(nonce,zlib.compress(payload),aad)
        stamp=datetime.datetime.fromtimestamp(now,datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
        out=folder/('woph-'+stamp+'-'+secrets.token_hex(8)+'.woph')
        fd=os.open(out,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
        with os.fdopen(fd,'wb') as stream:stream.write(data);stream.flush();os.fsync(stream.fileno())
        return {'snapshot':out.name,'encrypted':True,'country':'ID','expiresUTC':datetime.datetime.fromtimestamp(now+RETENTION,datetime.timezone.utc).isoformat()}
    finally:
        lock.rollback();lock.close()
        if temp and Path(temp).exists():Path(temp).unlink()

def prepare_restore(source,state,keyfile,output,now=None):
    now=time.time() if now is None else now
    meta,aad,cipher=header(source);epoch=read_epoch(state)
    if meta['epoch']!=epoch or not meta['created']<=now<meta['expires']:raise ValueError('Snapshot expired or invalidated by deletion')
    plain=zlib.decompress(AESGCM(key(keyfile)).decrypt(base64.b64decode(meta['nonce'],validate=True),cipher,aad))
    if hashlib.sha256(plain).hexdigest()!=meta['sha256']:raise ValueError('Snapshot integrity mismatch')
    out=Path(output)
    if out.exists() or out.is_symlink():raise ValueError('Restore output already exists')
    try:
        fd=os.open(out,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
        with os.fdopen(fd,'wb') as stream:stream.write(plain)
        db=sqlite3.connect(out)
        try:
            assert db.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
            assert not db.execute('PRAGMA foreign_key_check').fetchall()
            # Restored sessions / action links must never become valid again.
            for table in ['sessions','password_resets','verification_tokens','billing_tokens']:
                if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?",(table,)).fetchone():db.execute('DELETE FROM '+table)
            db.commit()
            # Receipt-less recovered entitlements need an authoritative Play restore.
            if db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='entitlements'").fetchone():
                db.execute("UPDATE entitlements SET state='pending',expires=0 WHERE provider='google'")
                db.commit()
        finally:db.close()
        if read_epoch(state)!=epoch:raise ValueError('Deletion occurred during restore preparation')
    except Exception:
        if out.exists():out.unlink()
        raise
    return {'prepared':True,'activated':False,'sessionsRevoked':True}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('action',choices=['snapshot','purge','prepare-restore']);p.add_argument('--state',required=True);p.add_argument('--directory',required=True);p.add_argument('--db');p.add_argument('--key-file');p.add_argument('--source');p.add_argument('--output');p.add_argument('--offline-service-stopped',action='store_true');a=p.parse_args()
    if os.environ.get('WOPH_DATA_REGION')!='ID':p.error('Verified Indonesian host configuration required')
    if a.action=='snapshot':result=snapshot(a.db,a.state,a.directory,a.key_file);result['purged']=purge(a.directory,a.state)
    elif a.action=='purge':result={'purged':purge(a.directory,a.state)}
    else:
        if not a.offline_service_stopped:p.error('Stop WOPH before preparing a restore; activation remains manual')
        result=prepare_restore(a.source,a.state,a.key_file,a.output)
    print(json.dumps(result))

if __name__=='__main__':main()
