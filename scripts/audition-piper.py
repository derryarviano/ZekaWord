"""Local audition only. Does not publish clips or alter application narration."""
import json,wave
from pathlib import Path
from piper import PiperVoice,SynthesisConfig
ROOT=Path(__file__).resolve().parents[1]
def main():
    model=ROOT/'.models/piper/en_US-ljspeech-high.onnx'
    voice=PiperVoice.load(str(model))
    out=ROOT/'artifacts/piper-audition';out.mkdir(parents=True,exist_ok=True)
    cases={
      'wopi-en-gentle':('Hello, little explorer! Let us play together. Take your time. You can try again. Well done for trying!',1.1),
      'words-en':('Cat. Sun. Bus. Cup. Apple. Moon.',1.06),
      'instruction-en':('Start at the yellow dot. Follow the arrow with your finger.',1.1)
    }
    report=[]
    for name,(text,speed) in cases.items():
        path=out/(name+'.wav')
        with wave.open(str(path),'wb') as stream:
            voice.synthesize_wav(text,stream,syn_config=SynthesisConfig(length_scale=speed,volume=.85))
        with wave.open(str(path),'rb') as stream:
            report.append({'file':path.name,'text':text,'seconds':stream.getnframes()/stream.getframerate(),'sample_rate':stream.getframerate()})
        print(name+' generated',flush=True)
    (out/'report.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
if __name__=='__main__':main()
