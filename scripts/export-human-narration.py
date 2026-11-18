"""Export original WOPH scripts for human recording; no synthesis or approval changes."""
import argparse,csv,hashlib,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
FIELDS=['clip_id','filename','language','script','pronunciation_target_unreviewed','linguistic_review','recording_status','listening_status','rights_reference','sha256']
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--output',type=Path,default=ROOT/'release/closed-testing/human-narrator');args=parser.parse_args()
    source=ROOT/'design/materials-v2/audio-requests.json';requests=json.loads(source.read_text(encoding='utf-8'));out=args.output;out.mkdir(parents=True,exist_ok=True)
    rows=[];seen=set()
    for item in requests:
        lang=item['language'];key=item['key'];text=item['text']
        if lang not in ('en','id') or (lang,key) in seen:raise ValueError('Invalid/duplicate script key')
        seen.add((lang,key));digest=hashlib.sha256(json.dumps([lang,key,text,item.get('phonemes')],ensure_ascii=False,separators=(',',':')).encode()).hexdigest()[:20]
        clip=f'human-{lang}-{digest}'
        rows.append(dict(clip_id=clip,filename=clip+'.wav',language=lang,script=text,pronunciation_target_unreviewed=item.get('phonemes',''),linguistic_review='required-before-recording' if item.get('phonemes') else 'pending',recording_status='pending',listening_status='pending',rights_reference='',sha256=''))
    for lang in ('en','id'):
        with (out/f'recording-{lang}.csv').open('w',encoding='utf-8-sig',newline='') as stream:
            writer=csv.DictWriter(stream,fieldnames=FIELDS);writer.writeheader();writer.writerows(r for r in rows if r['language']==lang)
    (out/'clip-map.json').write_text(json.dumps({'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'purpose':'recording handoff, not an active playback manifest','items':[{**row,'sourceKey':requests[i]['key']} for i,row in enumerate(rows)]},ensure_ascii=False,indent=2),encoding='utf-8')
    summary={lang:{'total':sum(r['language']==lang for r in rows),'linguisticReviewBeforeRecording':sum(r['language']==lang and bool(r['pronunciation_target_unreviewed']) for r in rows)} for lang in ('en','id')}
    (out/'inventory.json').write_text(json.dumps(summary,indent=2),encoding='utf-8');print(json.dumps(summary))
if __name__=='__main__':main()
