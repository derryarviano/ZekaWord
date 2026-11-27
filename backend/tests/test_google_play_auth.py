import os
import json
import stat
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import google_play_auth as auth


class GooglePlayAuthTests(unittest.TestCase):
    def test_unexpected_identity_and_token_endpoint_are_rejected(self):
        info = {'type': 'service_account', 'client_email': auth.SERVICE_ACCOUNT, 'token_uri': auth.TOKEN_URI}
        metadata = SimpleNamespace(st_mode=stat.S_IFREG | 0o400, st_size=100, st_uid=getattr(os, 'geteuid', lambda: 0)())
        for field, value in [('type', 'authorized_user'), ('client_email', 'other@example.test'), ('token_uri', 'https://example.test/token')]:
            wrong = dict(info, **{field: value})
            with patch.object(Path, 'stat', return_value=metadata), patch.object(Path, 'read_text', return_value=json.dumps(wrong)):
                with self.assertRaises(ValueError):
                    auth.load_credentials('/synthetic')

    def test_no_credentials_fails_closed(self):
        with self.assertRaises(auth.CredentialUnavailable):
            auth.TokenProvider().token(None)

    def test_valid_token_reused_without_refresh(self):
        creds = SimpleNamespace(valid=True, token='synthetic-token')
        with patch.object(auth, 'load_credentials', return_value=creds) as load, patch.object(auth, 'refresh_credentials') as refresh:
            provider = auth.TokenProvider()
            self.assertEqual(provider.token('/secret'), 'synthetic-token')
            self.assertEqual(provider.token('/secret'), 'synthetic-token')
            load.assert_called_once()
            refresh.assert_not_called()

    def test_expired_token_is_refreshed(self):
        creds = SimpleNamespace(valid=False, token=None)
        def refresh(c):
            c.token = 'synthetic-new-token'
            c.valid = True
        with patch.object(auth, 'load_credentials', return_value=creds), patch.object(auth, 'refresh_credentials', side_effect=refresh) as call:
            self.assertEqual(auth.TokenProvider().token('/secret'), 'synthetic-new-token')
            call.assert_called_once_with(creds)

    def test_failed_refresh_is_sanitized_and_retries_cleanly(self):
        creds = SimpleNamespace(valid=False, token=None)
        with patch.object(auth, 'load_credentials', return_value=creds) as load, patch.object(auth, 'refresh_credentials', side_effect=ValueError('private-material')):
            provider = auth.TokenProvider()
            for _ in range(2):
                with self.assertRaises(auth.CredentialUnavailable) as caught:
                    provider.token('/secret')
                self.assertNotIn('private-material', str(caught.exception))
            self.assertEqual(load.call_count, 2)

    def test_credential_path_change_reloads_identity(self):
        with patch.object(auth, 'load_credentials', return_value=SimpleNamespace(valid=True, token='synthetic')) as load:
            provider = auth.TokenProvider()
            provider.token('/first')
            provider.token('/second')
            self.assertEqual(load.call_count, 2)

    def test_empty_refreshed_token_is_rejected(self):
        with patch.object(auth, 'load_credentials', return_value=SimpleNamespace(valid=True, token='')):
            with self.assertRaises(auth.CredentialUnavailable):
                auth.TokenProvider().token('/secret')

    def test_static_environment_token_cannot_enable_access(self):
        with patch.dict(os.environ, {'GOOGLE_PLAY_ACCESS_TOKEN': 'synthetic'}, clear=True):
            with self.assertRaises(auth.CredentialUnavailable):
                auth.access_token()


if __name__ == '__main__':
    unittest.main()
