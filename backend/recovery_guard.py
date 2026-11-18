"""Invalidate infrastructure snapshots before privacy deletions commit.
The external epoch must never be restored from a database snapshot.
"""
import json, os, secrets
from pathlib import Path

class RecoveryError(Exception):
    status = 503
    message = 'Recovery protection is unavailable. Please try again later.'

def read_epoch(path):
    p = Path(path)
    try:
        if p.is_symlink() or p.stat().st_size > 1024:
            raise ValueError('Invalid recovery epoch file')
        value = json.loads(p.read_text())
        token = value['epoch']
        if not isinstance(token,str) or len(token)!=64 or any(c not in '0123456789abcdef' for c in token):
            raise ValueError('Invalid recovery epoch')
        return token
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise RecoveryError() from error

def write_epoch(path, token):
    p = Path(path)
    temp = p.with_name(p.name + '.' + secrets.token_hex(8) + '.tmp')
    try:
        fd = os.open(temp, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'w') as stream:
            json.dump({'epoch':token}, stream)
            stream.flush(); os.fsync(stream.fileno())
        os.replace(temp, p)
        if os.name != 'nt':
            fd = os.open(p.parent, os.O_RDONLY | os.O_DIRECTORY)
            try: os.fsync(fd)
            finally: os.close(fd)
    except OSError as error:
        raise RecoveryError() from error
    finally:
        if temp.exists(): temp.unlink()

def invalidate(db, path=None):
    configured = os.getenv('WOPH_RECOVERY_STATE') if path is None else str(path)
    if not configured: return False  # No infrastructure snapshot job may run in this mode.
    read_epoch(configured)  # Never silently recreate a lost external epoch.
    # Serialize with the snapshot writer's BEGIN IMMEDIATE transaction.
    db.execute('CREATE TABLE IF NOT EXISTS recovery_barrier (id INTEGER PRIMARY KEY, value TEXT NOT NULL)')
    token = secrets.token_hex(32)
    db.execute('INSERT OR REPLACE INTO recovery_barrier VALUES (1,?)', (token,))
    write_epoch(configured, token)  # Must be durable before deletion commits.
    return True
