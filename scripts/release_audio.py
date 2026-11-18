"""Select the audio actually served by the release image."""
import json
import re
import sys
from pathlib import Path


MANIFESTS = ('manifest.json', 'expanded-manifest.json', 'guide-manifest.json', 'piper-preview-manifest.json')
DIRECT_CLIPS = ('woph-home-bgm-v2.mp3', 'sfx/drum-dung-v1.mp3')
ALPHA_CLIPS = DIRECT_CLIPS


def release_clips(folder, *, alpha=False):
    references = {name: [] for name in (ALPHA_CLIPS if alpha else DIRECT_CLIPS)}
    for manifest in MANIFESTS:
        index = json.loads((folder / 'narrator' / manifest).read_text(encoding='utf-8'))
        if not isinstance(index, dict):
            raise ValueError(f'Invalid audio manifest: {manifest}')
        for key, name in index.items():
            if not isinstance(name, str) or not re.fullmatch(r'[-a-z0-9]+\.mp3', name):
                raise ValueError(f'Invalid audio filename in {manifest}: {key}')
            references.setdefault('narrator/' + name, []).append(key)
    missing = sorted(name for name in references if not (folder / name).is_file())
    if missing:
        raise ValueError(f'Missing release audio ({len(missing)}): {", ".join(missing[:5])}')
    return references


def trim_release_copy(folder, *, alpha=False):
    included = release_clips(folder, alpha=alpha)
    excluded = [path for path in folder.rglob('*.mp3') if path.relative_to(folder).as_posix() not in included]
    for path in excluded:
        path.unlink()
    return len(included), len(excluded)


if __name__ == '__main__':
    audio = Path(sys.argv[1]).resolve()
    if audio != Path('/staging/prototype/assets/audio'):
        raise SystemExit('Trim is restricted to the Docker staging copy.')
    included, excluded = trim_release_copy(audio, alpha='--alpha' in sys.argv[2:])
    print(f'Release audio: {included} included, {excluded} excluded')
