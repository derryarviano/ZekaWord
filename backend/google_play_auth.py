"""Renewable Play API credentials. Secrets are read only on the backend."""
import json
import os
import stat
import threading
from pathlib import Path

SCOPE = 'https://www.googleapis.com/auth/androidpublisher'
SERVICE_ACCOUNT = 'woph-play-billing@woph-play-integration.iam.gserviceaccount.com'
TOKEN_URI = 'https://oauth2.googleapis.com/token'


class CredentialUnavailable(Exception):
    """Deliberately excludes provider error text and credential contents."""


def load_credentials(path):
    from google.oauth2 import service_account
    source = Path(path)
    metadata = source.stat()
    if not stat.S_ISREG(metadata.st_mode) or metadata.st_size > 65536:
        raise ValueError('Invalid credential file')
    if os.name != 'nt' and (metadata.st_mode & 0o077 or metadata.st_uid != os.geteuid()):
        raise ValueError('Credential file is not private to this service')
    info = json.loads(source.read_text(encoding='utf-8'))
    if (info.get('type') != 'service_account' or info.get('client_email') != SERVICE_ACCOUNT
            or info.get('token_uri') != TOKEN_URI):
        raise ValueError('Unexpected Play API identity or endpoint')
    return service_account.Credentials.from_service_account_info(info, scopes=[SCOPE])


def refresh_credentials(credentials):
    from google.auth.transport.requests import Request
    # Do not emit Google's exception text: it can contain credential metadata.
    transport = Request()
    def bounded_request(*args, **kwargs):
        kwargs['timeout'] = 20
        return transport(*args, **kwargs)
    credentials.refresh(bounded_request)


class TokenProvider:
    def __init__(self):
        self._lock = threading.Lock()
        self._path = None
        self._credentials = None

    def token(self, path):
        if not path:
            raise CredentialUnavailable('Google Play credentials are not configured')
        with self._lock:
            try:
                if self._credentials is None or self._path != path:
                    self._credentials = load_credentials(path)
                    self._path = path
                if not self._credentials.valid:
                    refresh_credentials(self._credentials)
                token = self._credentials.token
                if not isinstance(token, str) or not token:
                    raise ValueError('Missing access token')
                return token
            except Exception:
                self._credentials = None
                self._path = None
                raise CredentialUnavailable('Google Play authentication unavailable') from None


provider = TokenProvider()


def access_token():
    # The legacy manually supplied access token is intentionally not used.
    return provider.token(os.getenv('GOOGLE_PLAY_SERVICE_ACCOUNT_FILE'))
