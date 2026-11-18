"""Decode the release audio locally and make a listening queue; never approve by measurement."""
import argparse
import csv
import importlib.util
from pathlib import Path

import numpy as np
import soundfile


ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--report', type=Path, required=True)
    args = parser.parse_args()
    spec = importlib.util.spec_from_file_location('audio_rights', ROOT / 'scripts/audit-audio-rights.py')
    rights = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(rights)
    folder = ROOT / 'prototype/assets/audio'
    items = rights.audit()['items']
    items.sort(key=lambda row: (not any('|@' in key for key in row['keys']), not row['keys'], row['file']))
    args.report.parent.mkdir(parents=True, exist_ok=True)
    failures = 0
    with args.report.open('w', encoding='utf-8-sig', newline='') as output:
        writer = csv.writer(output)
        writer.writerow(['asset', 'sha256', 'speech keys', 'seconds', 'sample rate', 'peak dBFS',
                         'decode', 'distribution evidence', 'listening evidence'])
        for row in items:
            duration = rate = peak = ''
            try:
                signal, rate = soundfile.read(folder / row['file'], dtype='float32')
                amplitude = float(np.max(np.abs(signal))) if signal.size else 0
                if not np.isfinite(amplitude) or amplitude <= 0:
                    raise ValueError('empty, silent or invalid samples')
                duration = round(len(signal) / rate, 3)
                peak = round(20 * np.log10(amplitude), 2)
                status = 'ok'
            except (OSError, RuntimeError, ValueError) as exc:
                status = f'failed: {exc}'
                failures += 1
            writer.writerow([row['file'], row['sha256'], ' / '.join(row['keys']), duration, rate,
                             peak, status, row['distributionApproved'], row['listeningApproved']])
    print(f'{len(items)} MP3 files; {failures} decoding or silence failures; '
          f'{sum(bool(row["keys"]) for row in items)} referenced by narration manifests.')
    return bool(failures or not items)


if __name__ == '__main__':
    raise SystemExit(main())
