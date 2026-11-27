"""Small server-only Play client; never logs URLs containing purchase tokens."""
import json
from urllib.parse import quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from google_play_auth import access_token

BASE = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications/com.zeka.woph'


class PlayUnavailable(Exception):
    pass


class PlayTokenGone(PlayUnavailable):
    pass


class Client:
    def request(self, path, body=None):
        try:
            req = Request(BASE + path, data=None if body is None else json.dumps(body).encode(),
                          headers={'Authorization': 'Bearer ' + access_token(), 'Content-Type': 'application/json'})
            with urlopen(req, timeout=20) as response:
                raw = response.read(262145)
                if len(raw) > 262144:
                    raise ValueError('Oversized Google response')
                return json.loads(raw) if raw else {}
        except HTTPError as error:
            if error.code == 410:
                raise PlayTokenGone('Purchase token no longer available') from None
            raise PlayUnavailable('Google Play unavailable') from None
        except Exception:
            raise PlayUnavailable('Google Play unavailable') from None

    def get(self, token):
        return self.request('/purchases/subscriptionsv2/tokens/' + quote(token, safe=''))

    def acknowledge(self, token):
        return self.request('/purchases/subscriptions/woph_family/tokens/' + quote(token, safe='') + ':acknowledge', {})
