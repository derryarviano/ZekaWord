"""Build short, local listening samples from the exact active lesson recordings."""
from pathlib import Path
import io
import json
import shutil
import subprocess
import wave
import numpy as np
import soundfile as sf

ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/'prototype/assets/audio/narrator'
OUT=ROOT/'artifacts/audio-repair-20261118'
manifest=json.loads((FOLDER/'expanded-manifest.json').read_text(encoding='utf-8'))
rows=json.loads((ROOT/'design/materials-v2/audio-requests.json').read_text(encoding='utf-8'))

for language,words,label in [('en',['hello','puppy','rabbit'],'English'),('id',['buku','ikan','topi','ayam','zebra'],'Indonesia')]:
    keys=['Tap each part. Then say the whole word.' if language=='en' else 'Ketuk setiap suku kata. Lalu ucapkan kata utuhnya.']
    for word in words:
        parts=[row['key'] for row in rows if row['language']==language and row['key'].startswith('@'+word+':')]
        keys.extend([word,*parts,word])
    audio=[]
    for key in keys:
        signal,rate=sf.read(FOLDER/manifest[language+'|'+key],dtype='float32')
        if rate!=24000:
            raise ValueError('Unexpected sample rate: '+key)
        if signal.ndim>1:
            signal=signal.mean(axis=1)
        audio.extend([signal,np.zeros(int(rate*.35),dtype='float32')])
    signal=np.concatenate(audio)
    buffer=io.BytesIO()
    with wave.open(buffer,'wb') as stream:
        stream.setnchannels(1);stream.setsampwidth(2);stream.setframerate(24000)
        stream.writeframes((np.clip(signal,-1,1)*32767).astype(np.int16).tobytes())
    output=OUT/('WOPH-audio-'+label+'.mp3')
    result=subprocess.run([shutil.which('ffmpeg'),'-hide_banner','-loglevel','error','-i','pipe:0','-codec:a','libmp3lame','-q:a','3','-f','mp3','pipe:1'],input=buffer.getvalue(),capture_output=True,check=True)
    output.write_bytes(result.stdout)
    print(label,round(len(signal)/24000,1),'seconds',flush=True)
