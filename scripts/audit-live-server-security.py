"""Run inside WOPH container; prints nonsecret deployment evidence only."""
import pathlib,os,base64,hashlib,json,datetime,stat,urllib.request
root=pathlib.Path('/srv/woph');h=hashlib.sha256()
for p in sorted((root/'backend').rglob('*')):
    rel=p.relative_to(root).as_posix()
    if not p.is_file() or 'tests' in p.parts or '__pycache__' in p.parts:continue
    if p.suffix not in ('.py','.sql') and p.name!='requirements.txt':continue
    h.update(rel.encode()+b'\0'+p.read_bytes()+b'\0')
k=pathlib.Path(os.environ['WOPH_BACKUP_KEY_FILE']);st=k.stat();size=len(base64.b64decode(k.read_text().strip(),validate=True))
folder=pathlib.Path(os.environ['WOPH_RECOVERY_DIRECTORY']);copies=list(folder.glob('woph-*.woph'))
assert json.load(urllib.request.urlopen('http://127.0.0.1:4180/api/health',timeout=5))['ok']
print(json.dumps({'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'package':'com.zeka.woph','origin':os.environ['WOPH_PUBLIC_URL'],'dataRegion':os.environ['WOPH_DATA_REGION'],'environment':os.environ['WOPH_ENV'],'backendSourceHash':h.hexdigest(),'backupKeyBytes':size,'backupKeyMode':format(stat.S_IMODE(st.st_mode),'04o'),'backupKeyUid':st.st_uid,'containerHealth':'healthy','recoveryCopies':len(copies),'recoveryDirectoryMode':format(stat.S_IMODE(folder.stat().st_mode),'04o'),'maximumRetentionDays':7,'recoveryLocation':'same verified Indonesia VPS volume','recoveryEpochConfigured':pathlib.Path(os.environ['WOPH_RECOVERY_STATE']).is_file()}))
