"""Generate local English whole-word preview narration, not phonemes or final audio."""
from pathlib import Path
import io, wave, hashlib, json, shutil, subprocess
from piper import PiperVoice, SynthesisConfig
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'prototype/assets/audio/narrator'
MODEL=ROOT/'.models/piper/en_US-ljspeech-high.onnx'
WORDS=['cat','sun','bus','apple','moon','yam','cup','fish','hat','hen','book','ant','map','leaf','sock','foot','bag','yellow','zebra','teddy','table','wheel','seed','shirt','cloud','snake','eyes','fire','one','two','three','four','five','ball','car','rabbit','kitten','pen','dog','lamp']
CUES=['cup','sock','bag','ant','map','yellow','hen','hat','cat','foot','bus','moon','sun','apple']
PHRASES=['Hello, little explorer! Let us play together.','Start at the yellow dot. Follow the arrows with your finger.']+['Which starts like '+x+'?' for x in CUES]
def main():
 ffmpeg=shutil.which('ffmpeg')
 if not ffmpeg:raise RuntimeError('ffmpeg is required')
 OUT.mkdir(parents=True,exist_ok=True)
 voice=PiperVoice.load(str(MODEL))
 manifest={}
 for text in dict.fromkeys(WORDS+PHRASES):
  name='piper-en-'+hashlib.sha256(text.encode()).hexdigest()[:20]+'.mp3'
  output=OUT/name
  if not output.exists():
   buf=io.BytesIO()
   with wave.open(buf,'wb') as w:voice.synthesize_wav(text,w,syn_config=SynthesisConfig(length_scale=1.08,volume=.85))
   proc=subprocess.run([ffmpeg,'-hide_banner','-loglevel','error','-f','wav','-i','pipe:0','-codec:a','libmp3lame','-q:a','4','-f','mp3','pipe:1'],input=buf.getvalue(),stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True)
   if len(proc.stdout)<256:raise RuntimeError('Empty clip')
   output.write_bytes(proc.stdout)
  manifest['en|'+text]=name
  print(text,flush=True)
 (OUT/'piper-preview-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
 print('Ready for adult review:',len(manifest),'whole-word/instruction clips; no isolated phonemes.',flush=True)
if __name__=='__main__':main()
