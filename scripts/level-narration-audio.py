"""Stage consistent narration levels, then merge versioned mappings safely."""
from concurrent.futures import ThreadPoolExecutor, as_completed
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import soundfile as sf
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT/'prototype/assets/audio/narrator'
STAGE = ROOT/'artifacts/audio-repair-20261118/levels'
INDEXES = ['expanded-manifest.json','guide-manifest.json','manifest.json','piper-preview-manifest.json']


def run(phase):
    STAGE.mkdir(parents=True, exist_ok=True)
    if phase == 'stage':
        # Repaired IPA clips already have the new target; avoid another lossy encode.
        sources = {name for index in INDEXES for name in json.loads((FOLDER/index).read_text(encoding='utf-8')).values() if not name.startswith('learn-')}
        def convert(name):
            source = FOLDER/name
            ident = hashlib.sha256(source.read_bytes()+b'|woph-loudnorm-19-tp2-v1').hexdigest()[:24]
            target_name = '-'.join(name.split('-')[:2])+'-'+ident+'.mp3'
            target = STAGE/target_name
            if not target.exists():
                result = subprocess.run([shutil.which('ffmpeg'),'-hide_banner','-loglevel','error','-i',str(source),
                    '-af','loudnorm=I=-19:TP=-2:LRA=7','-ar','24000','-codec:a','libmp3lame','-q:a','4','-f','mp3','pipe:1'],capture_output=True,check=True)
                target.write_bytes(result.stdout)
            audio, rate = sf.read(target,dtype='float32')
            peak = float(np.max(np.abs(audio)))
            if not np.isfinite(audio).all() or peak<1e-6:
                raise ValueError('Invalid normalized clip: '+name)
            return {'source':name,'file':target_name,'seconds':round(len(audio)/rate,4),'peakDbfs':round(20*np.log10(peak),2),'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
        rows = []
        print('Level staging clips:',len(sources),flush=True)
        with ThreadPoolExecutor(max_workers=4) as executor:
            for future in as_completed([executor.submit(convert,name) for name in sorted(sources)]):
                rows.append(future.result())
                if len(rows)%200==0:
                    print('Level validated',len(rows),'/',len(sources),flush=True)
        (STAGE/'report.json').write_text(json.dumps({'clips':rows,'targetLufs':-19,'truePeakTarget':-2,'humanListeningApproved':False},indent=2),encoding='utf-8')
    else:
        rows=json.loads((STAGE/'report.json').read_text(encoding='utf-8'))['clips']
        mapping={row['source']:row['file'] for row in rows}
        for row in rows:
            source=STAGE/row['file']
            if hashlib.sha256(source.read_bytes()).hexdigest()!=row['sha256']:
                raise ValueError('Staged clip changed')
            shutil.copyfile(source,FOLDER/row['file'])
        changed=0
        for index in INDEXES:
            path=FOLDER/index
            before=path.read_bytes()
            current=json.loads(before)
            changed+=sum(file in mapping for file in current.values())
            current={key:mapping.get(file,file) for key,file in current.items()}
            (STAGE/(index+'.before')).write_bytes(before)
            temp=path.with_suffix('.level-tmp')
            temp.write_text(json.dumps(current,ensure_ascii=False,indent=2),encoding='utf-8')
            os.replace(temp,path)
        print('Applied normalized keys:',changed,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('phase',choices=['stage','apply'])
    run(parser.parse_args().phase)
