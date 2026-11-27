"""Versioned WOPH audio repair. Sends only authored lesson text to Edge TTS.

Stages and validates new clips before changing the active manifest. Never marks
human listening approved. Run using .tools/piper-venv/Scripts/python.exe.
"""
import argparse
import asyncio
import hashlib
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import wave

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
FOLDER = ROOT / 'prototype/assets/audio/narrator'
STAGE = ROOT / 'artifacts/audio-repair-20261118'
VOICES = {'en': ('en-US-AnaNeural', '-5%', '+2Hz'),
          'id': ('id-ID-GadisNeural', '-8%', '+0Hz')}
# These Indonesian chunks have unambiguous ordinary spellings. The news model
# makes some isolated versions click-like; use the fluent narrator for them.
# Do not generalise this to English fragments or Indonesian ambiguous e vowels.
ID_CLEAR_CHUNKS = {'to':'to', 'i':'i', 'kan':'kan', 'an':'an', 'u':'u',
                   'mut':'mut', 'jam':'yam', 'lin':'lin', 'zɛ':'ze'}
sys.stdout.reconfigure(encoding='utf-8')


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def sha(data):
    return hashlib.sha256(data).hexdigest()


def measure(path):
    audio, rate = sf.read(path, dtype='float32')
    if not audio.size or not np.isfinite(audio).all():
        raise ValueError('Invalid samples: ' + str(path))
    peak = float(np.max(np.abs(audio)))
    if peak < 1e-6:
        raise ValueError('Silent clip: ' + str(path))
    return {'seconds': round(len(audio)/rate, 4), 'activeSpanSeconds': active_span(audio,rate),
            'peakDbfs': round(20*np.log10(peak), 2), 'sha256': sha(path.read_bytes())}


def active_span(audio, rate):
    """Estimate speech extent independently of codec/utterance boundary silence."""
    if audio.ndim>1:
        audio=audio.mean(axis=1)
    step=max(1,int(rate*.01))
    rms=np.array([np.sqrt(np.mean(audio[i:i+step]**2)) for i in range(0,len(audio),step)])
    voiced=np.flatnonzero(rms>max(float(rms.max())*.06,1e-4))
    return round((voiced[-1]-voiced[0]+1)*step/rate,4) if len(voiced) else 0


def encode(data, target, tempo=1):
    # Boundaries/tempo are authored at synthesis, never fixed by padding silence.
    result = subprocess.run([shutil.which('ffmpeg'), '-hide_banner', '-loglevel', 'error',
        '-i', 'pipe:0', '-af', f'atempo={tempo},loudnorm=I=-19:TP=-2:LRA=7', '-ar', '24000',
        '-codec:a', 'libmp3lame', '-q:a', '4', '-f', 'mp3', 'pipe:1'],
        input=data, capture_output=True, check=True)
    target.write_bytes(result.stdout)
    return measure(target)


async def run(phase):
    STAGE.mkdir(parents=True, exist_ok=True)
    files = STAGE / 'files'
    files.mkdir(exist_ok=True)
    path = FOLDER / 'expanded-manifest.json'
    before = path.read_bytes()
    manifest = json.loads(before)
    requests = read(ROOT / 'design/materials-v2/audio-requests.json')
    report = {'phase': phase, 'humanListeningApproved': False, 'clips': [], 'failures': []}
    updated = dict(manifest)
    if phase == 'phonemes':
        from piper import PiperVoice, SynthesisConfig
        import onnxruntime
        voices = {}
        for lang, model in [('en', 'en_US-ljspeech-high'), ('id', 'id_ID-news_tts-medium')]:
            voice = PiperVoice.load(str(ROOT / '.models/piper' / (model+'.onnx')))
            settings = onnxruntime.SessionOptions()
            settings.intra_op_num_threads = 2
            settings.inter_op_num_threads = 1
            voice.session = onnxruntime.InferenceSession(str(ROOT / '.models/piper' / (model+'.onnx')),
                sess_options=settings, providers=['CPUExecutionProvider'])
            voices[lang] = voice
        cache = {}
        for row in requests:
            if not row.get('phonemes'):
                continue
            lang, ipa = row['language'], row['phonemes']
            is_blend = row['key'].startswith('@blend:')
            if lang=='id' and not is_blend and ipa in ID_CLEAR_CHUNKS:
                import edge_tts
                spoken=ID_CLEAR_CHUNKS[ipa]
                name='edge-id-'+sha(('syllable-gadis-v3|'+spoken).encode())[:24]+'.mp3'
                target=files/name
                if not target.exists():
                    raw=files/(name+'.raw')
                    await asyncio.wait_for(edge_tts.Communicate(spoken,'id-ID-GadisNeural',rate='-15%',pitch='+0Hz').save(str(raw)),45)
                    encode(raw.read_bytes(),target)
                    raw.unlink()
                info=measure(target)
                if info['seconds']<.20 or info['activeSpanSeconds']<.13:
                    raise ValueError('Indonesian chunk requires listening review: '+row['key'])
                updated[lang+'|'+row['key']]=name
                report['clips'].append({**row,'file':name,'voice':'id-ID-GadisNeural','spokenText':spoken,**info})
                continue
            # Isolated syllables need an utterance boundary and nucleus stress.
            # Consonant sounds keep their IPA; do not add a schwa/letter name.
            voiced = any(c in ipa for c in 'aeiouæɛɪʊʌəɚɔɑɒɜ')
            nucleus=next((i for i,c in enumerate(ipa) if c in 'aeiouæɛɪʊʌəɚɔɑɒɜ'),None)
            # Match eSpeak's model input convention: stress immediately before
            # the vowel nucleus, after the onset consonants.
            sequence = (ipa[:nucleus]+'ˈ'+ipa[nucleus:] if nucleus is not None else ipa)+'.'
            ident = sha((lang+'|'+sequence+'|phonics-boundary-v3-active-span').encode())[:24]
            name = 'learn-'+lang+'-'+ident+'.mp3'
            target = files / name
            minimum = .09 if is_blend and not voiced else .20
            minimum_active = (.07 if voiced else .03) if is_blend else .13
            if name not in cache and target.exists():
                info = measure(target)
                if info['seconds'] >= minimum and info['activeSpanSeconds'] >= minimum_active:
                    cache[name] = info
            if name not in cache:
                voice = voices[lang]
                ids = voice.phonemes_to_ids(list(sequence))
                # Reject unsupported IPA rather than silently dropping phonemes.
                unsupported = set(sequence) - set(voice.config.phoneme_id_map)
                if unsupported:
                    raise ValueError('Unsupported IPA: '+repr(unsupported))
                for scale in [1.55, 2.0, 2.5, 3.0]:
                    signal = voice.phoneme_ids_to_audio(ids, SynthesisConfig(length_scale=scale))
                    if len(signal)/voice.config.sample_rate >= minimum and active_span(signal,voice.config.sample_rate)>=minimum_active:
                        break
                signal = signal / max(float(np.max(np.abs(signal))), 1e-6) * .8
                buffer = io.BytesIO()
                with wave.open(buffer, 'wb') as output:
                    output.setnchannels(1)
                    output.setsampwidth(2)
                    output.setframerate(voice.config.sample_rate)
                    output.writeframes((np.clip(signal, -1, 1)*32767).astype(np.int16).tobytes())
                duration = len(signal)/voice.config.sample_rate
                # Small residual timing adjustment stretches speech itself, not
                # silence. Do not disguise a failed synthesis by padding it.
                tempo = 1 if duration >= minimum else min(1, duration/(minimum+.12))
                if tempo < .5:
                    raise ValueError('Speech requires excessive stretching: '+name)
                info = encode(buffer.getvalue(), target, tempo)
                if info['seconds'] < minimum or info['activeSpanSeconds'] < minimum_active:
                    info = encode(buffer.getvalue(), target, .5)
                if info['seconds'] < minimum or info['activeSpanSeconds'] < minimum_active:
                    raise ValueError('Speech too short: '+name+' '+str(info))
                cache[name] = info
            updated[lang+'|'+row['key']] = name
            report['clips'].append({**row, 'file': name, 'voice':'en_US-ljspeech-high' if lang=='en' else 'id_ID-news_tts-medium', **cache[name]})
        print('Validated phoneme/part keys:', len(report['clips']), flush=True)
    else:
        import edge_tts
        existing = {}
        for index in ['expanded-manifest.json', 'guide-manifest.json', 'manifest.json']:
            existing.update(read(FOLDER/index))
        jobs = {}
        for row in requests:
            if row.get('phonemes'):
                continue
            lang, text = row['language'], row['text']
            key = lang+'|'+row['key']
            if key in existing and (FOLDER/existing[key]).is_file():
                continue
            voice, rate, pitch = VOICES[lang]
            name = 'edge-'+lang+'-'+sha(json.dumps([voice, rate, pitch, text, 'loudnorm-v2'], ensure_ascii=False).encode())[:24]+'.mp3'
            jobs.setdefault(name, {'text': text, 'language': lang, 'voice': voice, 'rate': rate, 'pitch': pitch, 'keys': []})['keys'].append(key)
        print('New narration clips:', len(jobs), flush=True)
        semaphore = asyncio.Semaphore(3)
        async def make(name, row):
            async with semaphore:
                target = files/name
                for attempt in range(4):
                    try:
                        if not target.exists():
                            raw = files/(name+'.raw')
                            await asyncio.wait_for(edge_tts.Communicate(row['text'], row['voice'], rate=row['rate'], pitch=row['pitch']).save(str(raw)), 45)
                            encode(raw.read_bytes(), target)
                            raw.unlink()
                        info = measure(target)
                        if info['seconds'] < .12:
                            raise ValueError('Narration too short')
                        for key in row['keys']:
                            updated[key] = name
                        report['clips'].append({**row, 'file': name, **info})
                        if len(report['clips']) % 40 == 0:
                            print('Validated', len(report['clips']), '/', len(jobs), flush=True)
                        return
                    except Exception as error:
                        if attempt == 3:
                            report['failures'].append({'file': name, 'error': type(error).__name__})
                        else:
                            await asyncio.sleep(2*(attempt+1))
        await asyncio.gather(*(make(name,row) for name,row in jobs.items()))
    (STAGE/(phase+'-report.json')).write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    if report['failures']:
        raise RuntimeError('Generation failures; active manifest unchanged')
    if path.read_bytes() != before:
        raise RuntimeError('Manifest changed during generation; not applied')
    for row in report['clips']:
        shutil.copyfile(files/row['file'], FOLDER/row['file'])
    for key,name in updated.items():
        if not (FOLDER/name).is_file():
            raise ValueError('Missing manifest asset: '+key)
    backup=STAGE/(phase+'-before.json')
    if not backup.exists():
        backup.write_bytes(before)
    temp = path.with_suffix('.repair-tmp')
    temp.write_text(json.dumps(updated, ensure_ascii=False, indent=2), encoding='utf-8')
    os.replace(temp, path)
    print('Applied', phase, len(report['clips']), 'validated keys/clips', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('phase', choices=['phonemes', 'narration'])
    asyncio.run(run(parser.parse_args().phase))
