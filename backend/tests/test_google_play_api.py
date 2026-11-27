import io
import sys
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock
from urllib.error import HTTPError

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import google_play_api as api


class PlayClientTests(unittest.TestCase):
    def test_token_is_encoded_and_package_cannot_be_overridden(self):
        response=MagicMock()
        response.__enter__.return_value.read.return_value=b'{"subscriptionState":"SUBSCRIPTION_STATE_ACTIVE"}'
        with patch.object(api,'access_token',return_value='synthetic-access'),patch.object(api,'urlopen',return_value=response) as open_url:
            api.Client().get('token/with?special#characters')
            request=open_url.call_args.args[0]
            self.assertIn('/applications/com.zeka.woph/purchases/subscriptionsv2/tokens/token%2Fwith%3Fspecial%23characters',request.full_url)
            self.assertEqual(open_url.call_args.kwargs['timeout'],20)

    def test_permanently_invalid_token_is_distinct_from_provider_outage(self):
        for status,kind in [(410,api.PlayTokenGone),(403,api.PlayUnavailable),(503,api.PlayUnavailable)]:
            error=HTTPError('https://example.test/private-token',status,'sensitive provider message',{},io.BytesIO(b'private-body'))
            with patch.object(api,'access_token',return_value='synthetic'),patch.object(api,'urlopen',side_effect=error):
                with self.assertRaises(kind) as caught:api.Client().get('synthetic-token')
                self.assertNotIn('sensitive',str(caught.exception))
                self.assertNotIn('private-token',str(caught.exception))

    def test_acknowledgement_is_server_post_for_the_approved_product(self):
        response=MagicMock()
        response.__enter__.return_value.read.return_value=b''
        with patch.object(api,'access_token',return_value='synthetic'),patch.object(api,'urlopen',return_value=response) as open_url:
            self.assertEqual(api.Client().acknowledge('synthetic-token'),{})
            request=open_url.call_args.args[0]
            self.assertEqual(request.get_method(),'POST')
            self.assertIn('/subscriptions/woph_family/tokens/synthetic-token:acknowledge',request.full_url)

    def test_oversized_response_fails_closed(self):
        response=MagicMock()
        response.__enter__.return_value.read.return_value=b'x'*262145
        with patch.object(api,'access_token',return_value='synthetic'),patch.object(api,'urlopen',return_value=response):
            with self.assertRaises(api.PlayUnavailable):api.Client().get('synthetic-token')
