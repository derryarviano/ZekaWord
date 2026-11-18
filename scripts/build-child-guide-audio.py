"""Offline English whole-instruction clips. No phoneme synthesis, no child data."""
from pathlib import Path
import io, wave, hashlib, json, shutil, subprocess
from piper import PiperVoice, SynthesisConfig
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'prototype/assets/audio/narrator'
def main():
    lines=json.loads((ROOT/'design/pet-ux/english-guide-lines.json').read_text(encoding='utf-8'))
    voice=PiperVoice.load(str(ROOT/'.models/piper/en_US-ljspeech-high.onnx'))
    ffmpeg=shutil.which('ffmpeg')
    if not ffmpeg: raise RuntimeError('ffmpeg unavailable')
    result={}
    for text in dict.fromkeys(lines):
        name='guide-en-'+hashlib.sha256(text.encode()).hexdigest()[:20]+'.mp3'
        target=OUT/name
        if not target.exists():
            output=io.BytesIO()
            with wave.open(output,'wb') as stream: voice.synthesize_wav(text,stream,syn_config=SynthesisConfig(length_scale=1.12,volume=.85))
            proc=subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-f','wav','-i','pipe:0','-codec:a','libmp3lame','-q:a','4','-f','mp3','pipe:1'],input=output.getvalue(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True)
            if len(proc.stdout)<256: raise RuntimeError('Empty recording')
            target.write_bytes(proc.stdout)
        result['en|'+text]=name
        print(text,flush=True)
    (OUT/'guide-manifest.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
    print('Local English instructions:',len(result),flush=True)
if __name__=='__main__':main()
