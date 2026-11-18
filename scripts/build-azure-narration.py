"""Build reviewed, static narration assets; no child text or recordings are accepted."""
import argparse, hashlib, json, os, re, sys
from pathlib import Path
from urllib.request import Request, urlopen
from xml.sax.saxutils import escape

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'prototype/assets/audio/narrator'
VOICES={'en':'en-US-AnaNeural','id':'id-ID-GadisNeural'}
RATES={'en':'-5%','id':'-8%'}
PITCHES={'en':'+2Hz','id':'+0Hz'}
def ssml(text,language,voice):
    locale={'en':'en-US','id':'id-ID'}[language]
    if not re.fullmatch(r'[A-Za-z0-9:-]+',voice):raise ValueError('Invalid voice name')
    return f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{locale}"><voice name="{voice}"><prosody rate="{RATES[language]}" pitch="{PITCHES[language]}">{escape(text)}</prosody></voice></speak>'
def main():
    parser=argparse.ArgumentParser();parser.add_argument('--dry-run',action='store_true');args=parser.parse_args()
    source=json.loads((ROOT/'design/azure-narration-script.json').read_text(encoding='utf-8'))
    region=os.getenv('AZURE_SPEECH_REGION','');key=os.getenv('AZURE_SPEECH_KEY','')
    if not args.dry_run and (not key or not re.fullmatch(r'[a-z0-9]+',region)):
        print('Set AZURE_SPEECH_KEY and AZURE_SPEECH_REGION securely before generating. No requests sent.');return 2
    manifest={};OUT.mkdir(parents=True,exist_ok=True)
    for lang,texts in source.items():
        voice=os.getenv('WOPH_AZURE_VOICE_'+lang.upper(),VOICES[lang])
        for text in dict.fromkeys(texts):
            markup=ssml(text,lang,voice);name=hashlib.sha256((lang+voice+markup).encode()).hexdigest()[:24]+'.mp3'
            if not args.dry_run and not (OUT/name).exists():
                req=Request(f'https://{region}.tts.speech.microsoft.com/cognitiveservices/v1',data=markup.encode(),headers={'Ocp-Apim-Subscription-Key':key,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'WOPH-content-build'})
                with urlopen(req,timeout=45) as response:data=response.read()
                if not data:raise RuntimeError('Azure returned empty audio')
                (OUT/name).write_bytes(data)
            manifest[lang+'|'+text.strip()]=name
    if not args.dry_run:
        temp=OUT/'manifest.tmp';temp.write_text(json.dumps(manifest,ensure_ascii=False),encoding='utf-8');temp.replace(OUT/'manifest.json')
    print(f'{len(manifest)} narration clips '+('validated; no requests sent.' if args.dry_run else 'ready. Listening review required.'))
    return 0
if __name__=='__main__':
    try:sys.exit(main())
    except Exception as error:
        print('Narration build failed: '+type(error).__name__+'. Check Azure configuration/service; existing manifest preserved.');sys.exit(1)
