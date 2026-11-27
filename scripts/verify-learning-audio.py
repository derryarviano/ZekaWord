"""Validate current release references and authored speech inventory locally."""
import csv
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from release_audio import release_clips

ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/'prototype/assets/audio'
OUT=ROOT/'artifacts/audio-repair-20261118'


def main():
    OUT.mkdir(parents=True,exist_ok=True)
    references=release_clips(FOLDER)
    indexes=[json.loads((FOLDER/'narrator'/name).read_text(encoding='utf-8')) for name in ['expanded-manifest.json','guide-manifest.json','manifest.json']]
    requests=json.loads((ROOT/'design/materials-v2/audio-requests.json').read_text(encoding='utf-8'))
    missing=[row['language']+'|'+row['key'] for row in requests if not any(row['language']+'|'+row['key'] in index for index in indexes)]
    rows=[];failed=[]
    for name,keys in references.items():
        try:
            audio,rate=sf.read(FOLDER/name,dtype='float32')
            peak=float(np.max(np.abs(audio)))
            if not np.isfinite(audio).all() or peak<1e-6:
                raise ValueError('Invalid or silent audio')
            rows.append({'file':name,'keys':' / '.join(keys),'seconds':round(len(audio)/rate,4),'peakDbfs':round(20*np.log10(peak),2)})
        except Exception as error:
            failed.append({'file':name,'error':type(error).__name__})
    parts=json.loads((OUT/'phonemes-report.json').read_text(encoding='utf-8'))['clips']
    syllables=[row for row in parts if not row['key'].startswith('@blend:')]
    summary={'requested':len(requests),'languages':{lang:sum(row['language']==lang for row in requests) for lang in ['en','id']},
        'missing':missing,'releaseFiles':len(references),'decoded':len(rows),'failures':failed,
        'syllableKeys':len(syllables),'phonemeKeys':len(parts)-len(syllables),
        'shortestSyllableSeconds':min(row['seconds'] for row in syllables),
        'shortestSyllableActiveSpanSeconds':min(row['activeSpanSeconds'] for row in syllables),
        'narrationPeaksAboveZero':[row['file'] for row in rows if row['file'].startswith('narrator/') and row['peakDbfs']>=0],
        'humanListeningApproved':False}
    with (OUT/'release-decode.csv').open('w',newline='',encoding='utf-8-sig') as output:
        writer=csv.DictWriter(output,fieldnames=['file','keys','seconds','peakDbfs']);writer.writeheader();writer.writerows(rows)
    (OUT/'audio-health.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
    print(json.dumps(summary))
    if missing or failed:
        raise SystemExit(1)


if __name__=='__main__':
    main()
