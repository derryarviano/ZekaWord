"""Inventory local audio with per-file rights and listening evidence. No audio is uploaded."""
import argparse, csv, hashlib, json
from pathlib import Path
from release_audio import release_clips
ROOT=Path(__file__).resolve().parents[1]

def audit(root=ROOT, *, release=False, alpha=False, require_listening=True):
    folder=root/'prototype/assets/audio';ledger=json.loads((root/'config/audio-rights.json').read_text(encoding='utf-8'))['approvals']
    references={}
    if release:
        references=release_clips(folder, alpha=alpha)
    else:
        for index in (folder/'narrator').glob('*manifest.json'):
            for key,name in json.loads(index.read_text(encoding='utf-8')).items():
                if isinstance(name,str):references.setdefault('narrator/'+name,[]).append(key)
    rows=[]
    paths=(folder/name for name in references) if release else folder.rglob('*.mp3')
    for path in sorted(paths):
        relative=path.relative_to(folder).as_posix();checksum=hashlib.sha256(path.read_bytes()).hexdigest();evidence=ledger.get(relative,{})
        matches=evidence.get('sha256')==checksum
        distribution=matches and evidence.get('distributionApproved') is True and bool(evidence.get('licenseEvidence'))
        listening=matches and evidence.get('listeningApproved') is True
        approved=distribution and (listening or not require_listening)
        keys=references.get(relative,[])
        reason=('listening-deferred' if approved and not listening else 'cleared' if approved else 'listening-pending' if distribution else
                'distribution-pending' if listening else 'distribution-and-listening-pending')
        rows.append({'file':relative,'sha256':checksum,'bytes':path.stat().st_size,'keys':keys,'approved':approved,'distributionApproved':distribution,'listeningApproved':listening,'reason':reason})
    return {'ready':bool(rows) and all(r['approved'] for r in rows),'files':len(rows),'approved':sum(r['approved'] for r in rows),'items':rows}

def main():
    parser=argparse.ArgumentParser();parser.add_argument('--report',type=Path,default=ROOT/'artifacts/closed-testing/audio-rights-audit.json');parser.add_argument('--check',action='store_true');parser.add_argument('--release',action='store_true');args=parser.parse_args()
    report=audit(release=args.release);args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf-8')
    with args.report.with_suffix('.csv').open('w',encoding='utf-8-sig',newline='') as stream:
        writer=csv.writer(stream);writer.writerow(['file','sha256','bytes','approved','reason','speech keys'])
        for r in report['items']:writer.writerow([r['file'],r['sha256'],r['bytes'],r['approved'],r['reason'],' / '.join(r['keys'])])
    print(f"Audio inventory: {report['files']} files; {report['approved']} approved. No files changed or uploaded.")
    return 1 if args.check and not report['ready'] else 0
if __name__=='__main__':raise SystemExit(main())
