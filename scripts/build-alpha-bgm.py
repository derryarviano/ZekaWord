"""Render the original, sample-free WOPH Alpha home loop."""
import io
import math
import struct
import subprocess
import wave
from pathlib import Path


RATE = 24_000
BEAT = 0.6
PHRASES = (
    (48, (60, 64, 67, 64)), (45, (60, 64, 69, None)),
    (41, (65, 69, 72, 69)), (43, (62, 67, 71, None)),
    (48, (64, 67, 72, 67)), (45, (64, 69, 72, None)),
    (41, (65, 69, 72, 65)), (43, (62, 67, 71, 62)),
)


def render():
    track = [0.0] * round(len(PHRASES) * 4 * BEAT * RATE)

    def note(start, midi, volume, beats, bell):
        start = round(start * BEAT * RATE)
        length = round(beats * BEAT * RATE)
        frequency = 440 * 2 ** ((midi - 69) / 12)
        for index in range(length):
            seconds = index / RATE
            phase = math.tau * frequency * seconds
            envelope = min(index / (RATE * 0.035), 1, (length - index) / (RATE * 0.1))
            tone = math.sin(phase)
            if bell:
                tone = (tone + 0.17 * math.sin(phase * 2)) * math.exp(-seconds * 3.2)
            track[(start + index) % len(track)] += tone * volume * envelope

    for measure, (bass, melody) in enumerate(PHRASES):
        start = 4 * measure
        note(start, bass, 0.055, 3.5, False)
        note(start + 1.5, bass + 12, 0.025, 1.3, True)
        for beat, pitch in enumerate(melody):
            if pitch is not None:
                note(start + beat, pitch, 0.10, 1.15, True)

    output = io.BytesIO()
    with wave.open(output, 'wb') as sound:
        sound.setparams((1, 2, RATE, 0, 'NONE', 'not compressed'))
        sound.writeframes(struct.pack(f'<{len(track)}h', *(round(value * 32767) for value in track)))
    return output.getvalue()


if __name__ == '__main__':
    destination = Path(__file__).resolve().parents[1] / 'prototype/assets/audio/woph-alpha-bgm-v1.mp3'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'wav', '-i', 'pipe:0',
                    '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', '64k', str(destination)],
                   input=render(), check=True)
