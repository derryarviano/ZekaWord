"""Generate versioned Edge preview audio; keep IPA clips and switch only after validation."""
import argparse,asyncio,hashlib,json,os,shutil,sys,time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
VOICES={'en':('en-US-AnaNeural','-5%','+2Hz'),'id':('id-ID-GadisNeural','-8%','+0Hz')}
def read(p):return json.loads(p.read_text(encoding='utf-8'))
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def plan():
    folder=ROOT/'prototype/assets/audio/narrator'
    manifests={name:read(folder/name) for name in ('expanded-manifest.json','guide-manifest.json','manifest.json')}
    requests=read(ROOT/'design/materials-v2/audio-requests.json')
    protected={r['language']+'|'+r['key'] for r in requests if r.get('phonemes')}
    text_by_key={r['language']+'|'+r['key']:r['text'] for r in requests}
    for name,index in manifests.items():
        for key in index:
            if key not in protected:text_by_key.setdefault(key,key.split('|',1)[1])
    for lang,texts in read(ROOT/'design/azure-narration-script.json').items():
        for text in texts:text_by_key.setdefault(lang+'|'+text,text)
    maps={name:dict(index) for name,index in manifests.items()};jobs={}
    for key,text in text_by_key.items():
        if key in protected:continue
        lang=key.split('|',1)[0]
        if lang not in VOICES or not isinstance(text,str) or not text.strip():raise ValueError('Invalid narration request')
        voice,rate,pitch=VOICES[lang]
        ident=hashlib.sha256(json.dumps([lang,voice,rate,pitch,text],ensure_ascii=False).encode()).hexdigest()[:24]
        name=f'edge-{lang}-{ident}.mp3'
        jobs[name]={'language':lang,'voice':voice,'rate':rate,'pitch':pitch,'text':text}
        maps['expanded-manifest.json'][key]=name
        for index in maps.values():
            if key in index:index[key]=name
    return folder,manifests,maps,jobs,protected
async def main(args):
    folder,before,maps,jobs,protected=plan();stage=ROOT/'artifacts/edge-audio-replacement-20261104';files=stage/'files';files.mkdir(parents=True,exist_ok=True)
    summary={'uniqueNewClips':len(jobs),'protectedIPAKeys':len(protected),'languageClips':{l:sum(j['language']==l for j in jobs.values()) for l in VOICES},'previewOnly':True}
    print(json.dumps(summary),flush=True)
    if args.plan_only:return 0
    if args.runtime:sys.path.insert(0,str(args.runtime))
    import edge_tts,soundfile as sf
    def valid(path):
        if not path.is_file() or path.stat().st_size<512:return False
        try:
            a,sr=sf.read(path);return len(a)/sr>=.12 and float((a*a).mean())>1e-10
        except Exception:return False
    backup=stage/'before';backup.mkdir(exist_ok=True)
    for name,index in before.items():
        p=backup/name
        if not p.exists():p.write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
    source_hashes={name:digest(folder/name) for name in before}
    semaphore=asyncio.Semaphore(args.workers);failed=[];done=0;started=time.time()
    async def make(name,row):
        nonlocal done
        target=files/name
        async with semaphore:
            if not valid(target):
                success=False
                for attempt in range(4):
                    part=files/(name+'.part')
                    try:
                        await asyncio.wait_for(edge_tts.Communicate(row['text'],row['voice'],rate=row['rate'],pitch=row['pitch']).save(str(part)),timeout=40)
                        if not valid(part):raise RuntimeError('InvalidAudio')
                        part.replace(target);success=True;break
                    except Exception as error:
                        if attempt==3:failed.append({'file':name,'language':row['language'],'error':type(error).__name__})
                        else:await asyncio.sleep(2*(attempt+1))
                if not success:return
            done+=1
            if done%50==0:print(json.dumps({'validated':done,'total':len(jobs),'seconds':round(time.time()-started)}),flush=True)
    await asyncio.gather(*(make(name,row) for name,row in jobs.items()))
    report={'summary':summary,'validated':done,'failed':failed,'applied':False,'commercialDistributionApproved':False,'humanListeningApproved':False,'protectedIPAKeys':sorted(protected),'clips':{name:{**row,'sha256':digest(files/name)} for name,row in jobs.items() if valid(files/name)}}
    report_path=stage/'report.json'
    def save():report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    save()
    if failed:print(json.dumps({'failed':len(failed),'applied':False}),flush=True);return 1
    for name,expected in source_hashes.items():
        if digest(folder/name)!=expected:raise RuntimeError('Active manifests changed during generation; not applied')
    for key in protected:
        matches=[index[key] for index in maps.values() if key in index]
        if not matches or any(not (folder/name).is_file() for name in matches):raise RuntimeError('Protected IPA clip missing')
    for name in jobs:shutil.copyfile(files/name,folder/name)
    for name,index in maps.items():
        for key,file in index.items():
            if not (folder/file).is_file():raise RuntimeError('Manifest references a missing file')
    for name,index in maps.items():
        tmp=folder/(name+'.edge-tmp');tmp.write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8');os.replace(tmp,folder/name)
    report['applied']=True;save();print(json.dumps({'applied':True,'validatedNewClips':done,'retainedIPAKeys':len(protected)}),flush=True);return 0
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--plan-only',action='store_true');p.add_argument('--workers',type=int,default=3,choices=[1,2,3]);p.add_argument('--runtime',type=Path);args=p.parse_args()
    try:raise SystemExit(asyncio.run(main(args)))
    except Exception as e:print('Audio replacement stopped safely: '+type(e).__name__,flush=True);raise SystemExit(1)
