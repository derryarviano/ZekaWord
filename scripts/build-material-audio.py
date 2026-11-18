"""Build bilingual preview speech and explicit IPA syllables locally. No user data."""
from pathlib import Path
import hashlib, io, json, math, random, shutil, subprocess, sys, wave
from concurrent.futures import ThreadPoolExecutor, as_completed
import numpy as np
import onnxruntime
from piper import PiperVoice, SynthesisConfig
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'prototype/assets/audio/narrator'
sys.stdout.reconfigure(encoding='utf-8')

def encode(wav_data):
    return subprocess.run([shutil.which('ffmpeg'),'-hide_banner','-loglevel','error','-f','wav','-i','pipe:0','-af','loudnorm=I=-19:TP=-2:LRA=7','-codec:a','libmp3lame','-q:a','5','-f','mp3','pipe:1'],input=wav_data,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True).stdout

def main():
    requests=json.loads((ROOT/'design/materials-v2/audio-requests.json').read_text(encoding='utf-8'))
    manifest={};report=[];jobs={}
    primary={r['language']+'|'+r['key'][1:].rsplit(':',1)[0] for r in requests if r.get('phonemes')}
    for lang,model in [('en','en_US-ljspeech-high'),('id','id_ID-news_tts-medium')]:
        voice=PiperVoice.load(str(ROOT/'.models/piper'/f'{model}.onnx'))
        settings=onnxruntime.SessionOptions();settings.intra_op_num_threads=1;settings.inter_op_num_threads=1
        voice.session=onnxruntime.InferenceSession(str(ROOT/'.models/piper'/f'{model}.onnx'),sess_options=settings,providers=['CPUExecutionProvider'])
        rows=[r for r in requests if r['language']==lang]
        for i,row in enumerate(rows):
            key=lang+'|'+row['key'];text=row.get('phonemes')
            spoken='[['+text+']]' if text else row['text']
            name='learn-'+lang+'-'+hashlib.sha256((spoken+'|v1').encode()).hexdigest()[:20]+'.mp3'
            target=OUT/name
            manifest[key]=name
            report.append({'key':key,'file':name,'phonemes':text,'voice':model})
            if not target.exists() and name not in jobs:
                # Phonemize on one thread; only ONNX inference and encoding run concurrently.
                ids=[voice.phonemes_to_ids(p) for p in voice.phonemize(spoken)]
                priority=0 if text else 1 if key in primary else 2
                jobs[name]=(voice,ids,target,priority)
        print('Prepared',lang,len(rows),flush=True)
    def make(job):
        voice,ids,target,_=job;chunks=[]
        for sequence in ids:
            audio=voice.phoneme_ids_to_audio(sequence,SynthesisConfig(length_scale=1.15))
            peak=float(np.max(np.abs(audio)))
            if peak<1e-8:raise RuntimeError('Silent synthesis: '+target.name)
            chunks.append(np.clip(audio/peak*.85,-1,1))
        audio=np.concatenate(chunks);pcm=(audio*32767).astype(np.int16)
        buffer=io.BytesIO()
        with wave.open(buffer,'wb') as stream:
            stream.setnchannels(1);stream.setsampwidth(2);stream.setframerate(voice.config.sample_rate);stream.writeframes(pcm.tobytes())
        encoded=encode(buffer.getvalue())
        if len(encoded)<256:raise RuntimeError('Empty recording: '+target.name)
        target.write_bytes(encoded)
    with ThreadPoolExecutor(max_workers=3) as executor:
        futures=[executor.submit(make,job) for job in sorted(jobs.values(),key=lambda job:job[3])]
        for n,future in enumerate(as_completed(futures),1):
            future.result()
            if n%25==0:
                ready={k:f for k,f in manifest.items() if (OUT/f).exists()}
                (OUT/'expanded-manifest.json').write_text(json.dumps(ready,ensure_ascii=False,indent=2),encoding='utf-8')
                print('Recorded',n,'/',len(jobs),flush=True)
    for row in report:row['bytes']=(OUT/row['file']).stat().st_size
    (OUT/'expanded-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
    (ROOT/'artifacts/materials-v2/audio-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print('Bilingual recordings:',len(manifest),flush=True)

def drum():
    rate=24000;rng=random.Random(27);samples=[];phase=0;filtered=0
    for i in range(int(rate*.38)):
        t=i/rate;freq=92+90*math.exp(-t*25);phase+=2*math.pi*freq/rate
        filtered=.6*filtered+.4*rng.uniform(-1,1)
        attack=min(1,t/.004);tone=math.sin(phase)*math.exp(-t*13);snap=filtered*math.exp(-t*31)*.34
        sample=(tone*.72+snap)*attack
        samples.append(int(max(-.9,min(.9,sample))*32767))
    import struct
    b=io.BytesIO()
    with wave.open(b,'wb')as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(rate);w.writeframes(struct.pack('<'+'h'*len(samples),*samples))
    folder=ROOT/'prototype/assets/audio/sfx';folder.mkdir(parents=True,exist_ok=True)
    (folder/'drum-dung-v1.mp3').write_bytes(encode(b.getvalue()))

if __name__=='__main__':drum();main()
