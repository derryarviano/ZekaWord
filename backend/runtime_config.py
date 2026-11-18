"""Read explicitly named mounted secret files, never print their contents."""
import os
from pathlib import Path

def load_secret_files(environ=None):
    env=os.environ if environ is None else environ
    for name in ('WOPH_BACKUP_KEY','WOPH_SMTP_PASSWORD'):
        source=env.get(name+'_FILE')
        if not source:continue
        if env.get(name):raise ValueError(name+' and its file must not both be configured')
        file=Path(source)
        if not file.is_file() or file.stat().st_size>8192:raise ValueError(name+' secret file is missing or invalid')
        value=file.read_text(encoding='utf-8').strip()
        if not value or '\n' in value or '\r' in value:raise ValueError(name+' secret file must contain one nonempty line')
        env[name]=value
