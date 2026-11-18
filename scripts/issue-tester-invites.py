"""Create one-use, 30-day Closed Testing codes. Keep stdout private."""
import argparse
import secrets
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
from server import connect, digest, tester_access_enabled


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('count', type=int)
    args = parser.parse_args()
    if not 1 <= args.count <= 100:
        parser.error('count must be between 1 and 100')
    if not tester_access_enabled():
        parser.error('WOPH_TESTER_ACCESS must be enabled')
    codes = [secrets.token_urlsafe(18) for _ in range(args.count)]
    expires = time.time() + 30 * 86400
    with connect() as db:
        db.executemany('INSERT INTO tester_invites(token_hash,expires) VALUES(?,?)',
                       ((digest(code), expires) for code in codes))
    print('\n'.join(codes))


if __name__ == '__main__':
    main()
