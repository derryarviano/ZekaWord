"""One bounded reconciliation pass, invoked by the Indonesia server timer."""
import json
import os
from runtime_config import load_secret_files


def main():
    load_secret_files()
    if os.getenv('WOPH_ENV') != 'production' or os.getenv('WOPH_DATA_REGION') != 'ID':
        raise SystemExit('Verified Indonesia production configuration required')
    if os.getenv('WOPH_BILLING_TOKEN_STORAGE') != '1':
        print(json.dumps({'enabled': False}))
        return
    from server import connect, DB, MODE
    from family_backup import key
    from google_play_api import Client
    from subscription_sync import reconcile
    with connect() as db:
        print(json.dumps(reconcile(db, key(DB, MODE), Client())))


if __name__ == '__main__':
    main()
