"""Generate the letter-name clips the narration set lacks, with Azure AI Speech.

Reads AZURE_SPEECH_KEY / AZURE_SPEECH_REGION from the environment only (set by
scripts/setup-azure-letters.ps1); the key is never written anywhere. Clips go to
prototype/assets/audio/narrator and flutter/assets/art/audio/narrator, indexed by
a separate letters-manifest.json so existing narration manifests are untouched.

Rights entries are NOT written here. After the owner listens, run with
--approve "<owner's words>" to record distribution and listening approval.
"""
import argparse, datetime, hashlib, json, os, re, shutil, sys
from pathlib import Path
from urllib.request import Request, urlopen
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parents[1]
PROTO = ROOT / 'prototype/assets/audio/narrator'
FLUTTER = ROOT / 'flutter/assets/art/audio/narrator'
REVIEW = ROOT / 'artifacts/azure-letters-20261130/review.json'
RIGHTS = ROOT / 'config/audio-rights.json'
MANIFESTS = ['piper-preview-manifest', 'manifest', 'guide-manifest', 'expanded-manifest']
# Same neural voices and prosody as the current WOPH narration.
VOICES = {'en': ('en-US', 'en-US-AnaNeural', '-5%', '+2Hz'),
          'id': ('id-ID', 'id-ID-GadisNeural', '-8%', '+0Hz')}
# Indonesian letter names, spelled out so the voice says the name, not a guess.
ID_NAMES = {'a': 'a', 'b': 'be', 'c': 'ce', 'd': 'de', 'e': 'e', 'f': 'ef', 'g': 'ge',
            'h': 'ha', 'i': 'i', 'j': 'je', 'k': 'ka', 'l': 'el', 'm': 'em', 'n': 'en',
            'o': 'o', 'p': 'pe', 'q': 'ki', 'r': 'er', 's': 'es', 't': 'te', 'u': 'u',
            'v': 'fe', 'w': 'we', 'x': 'eks', 'y': 'ye', 'z': 'zet'}


def existing(lang):
    clips = {}
    for name in MANIFESTS:
        clips.update(json.loads((FLUTTER / f'{name}.json').read_text(encoding='utf-8')))
    return {c for c in 'abcdefghijklmnopqrstuvwxyz' if f'{lang}|{c}' in clips}


def ssml(lang, letter):
    locale, voice, rate, pitch = VOICES[lang]
    body = (f'<say-as interpret-as="characters">{escape(letter)}</say-as>'
            if lang == 'en' else escape(ID_NAMES[letter]))
    return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{locale}">'
            f'<voice name="{voice}"><prosody rate="{rate}" pitch="{pitch}">{body}</prosody></voice></speak>')


def load(path):
    return json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}


def build(dry_run):
    key, region = os.getenv('AZURE_SPEECH_KEY', ''), os.getenv('AZURE_SPEECH_REGION', '')
    if not dry_run and (not key or not re.fullmatch(r'[a-z0-9]+', region)):
        print('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION via scripts/setup-azure-letters.ps1. No requests sent.')
        return 2
    letters = load(FLUTTER / 'letters-manifest.json')
    review = load(REVIEW) or {'voiceSource': 'Microsoft Azure AI Speech (owner subscription)', 'clips': []}
    done = {c['file'] for c in review['clips']}
    for lang in VOICES:
        missing = [c for c in 'abcdefghijklmnopqrstuvwxyz'
                   if c not in existing(lang) and f'{lang}|{c}' not in letters]
        for letter in missing:
            markup = ssml(lang, letter)
            name = f'azure-{lang}-' + hashlib.sha256(markup.encode()).hexdigest()[:24] + '.mp3'
            print(f'{lang}|{letter} -> {name}' + (' (dry run)' if dry_run else ''))
            if dry_run:
                continue
            if not (PROTO / name).exists():
                req = Request(f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1',
                              data=markup.encode(),
                              headers={'Ocp-Apim-Subscription-Key': key,
                                       'Content-Type': 'application/ssml+xml',
                                       'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
                                       'User-Agent': 'WOPH-content-build'})
                with urlopen(req, timeout=45) as response:
                    data = response.read()
                if not data:
                    raise RuntimeError('Azure returned empty audio')
                (PROTO / name).write_bytes(data)
            shutil.copyfile(PROTO / name, FLUTTER / name)
            letters[f'{lang}|{letter}'] = name
            if name not in done:
                review['clips'].append({
                    'key': f'{lang}|{letter}',
                    'says': letter.upper() if lang == 'en' else ID_NAMES[letter],
                    'voice': VOICES[lang][1],
                    'file': name,
                    'sha256': hashlib.sha256((PROTO / name).read_bytes()).hexdigest(),
                })
    if not dry_run:
        text = json.dumps(letters, ensure_ascii=False, indent=1, sort_keys=True)
        for folder in (PROTO, FLUTTER):
            (folder / 'letters-manifest.json').write_text(text, encoding='utf-8')
        REVIEW.parent.mkdir(parents=True, exist_ok=True)
        REVIEW.write_text(json.dumps(review, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f'{len(review["clips"])} letter clips ready for listening review: {REVIEW}')
    return 0


def approve(statement):
    review = load(REVIEW)
    if not review.get('clips'):
        print('No generated clips to approve.')
        return 2
    rights = load(RIGHTS)
    today = datetime.date.today().isoformat()
    for clip in review['clips']:
        path = PROTO / clip['file']
        if hashlib.sha256(path.read_bytes()).hexdigest() != clip['sha256']:
            raise RuntimeError(f'{clip["file"]} changed since generation; regenerate before approving')
        rights['approvals']['narrator/' + clip['file']] = {
            'sha256': clip['sha256'],
            'distributionApproved': True,
            'listeningApproved': True,
            'licenseEvidence': (f'Generated with Microsoft Azure AI Speech ({clip["voice"]}) under the WOPH '
                                f'project owner\'s Azure subscription on {today}; the owner approved '
                                'distribution of Azure Speech output for WOPH.'),
            'listeningNote': f'Owner listening approval {today}: {statement}',
        }
    RIGHTS.write_text(json.dumps(rights, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Recorded approval for {len(review["clips"])} clips in {RIGHTS.relative_to(ROOT)}.')
    return 0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--approve', metavar='STATEMENT')
    args = parser.parse_args()
    return approve(args.approve) if args.approve else build(args.dry_run)


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Exception as error:
        print('Letter clip build failed: ' + type(error).__name__ + ': ' + str(error)[:200])
        sys.exit(1)
