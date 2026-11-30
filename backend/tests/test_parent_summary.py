import os
import sys
import unittest
import unittest.mock
from email.message import EmailMessage
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import parent_summary
import server
import test_service

CHILD = {
    'nickname': 'Test child',
    'lessons': 6,
    'minutes': 42,
    'areas': {'sounds': 2.7, 'words': 0, 'hands': 3},
    'fluentWords': 4,
    'replay': ['Word Workshop'],
}


def summary(**child):
    return {'schema': 1, 'language': 'id', 'children': [{**CHILD, **child}]}


class SummaryUnitTests(unittest.TestCase):
    def test_off_by_default_and_test_mode_uses_allowlist(self):
        with unittest.mock.patch.dict(os.environ, {}, clear=False):
            os.environ.pop('WOPH_PARENT_SUMMARY', None)
            self.assertFalse(parent_summary.allowed('parent@woph.test'))
        env = {'WOPH_PARENT_SUMMARY': 'test', 'WOPH_PARENT_SUMMARY_TEST_EMAILS': 'Parent@woph.test, other@woph.test'}
        with unittest.mock.patch.dict(os.environ, env):
            self.assertTrue(parent_summary.allowed('parent@woph.test'))
            self.assertFalse(parent_summary.allowed('family@woph.test'))
        with unittest.mock.patch.dict(os.environ, {'WOPH_PARENT_SUMMARY': 'yes'}):
            self.assertFalse(parent_summary.allowed('parent@woph.test'))

    def test_only_aggregate_fields_are_accepted(self):
        clean = parent_summary.validate(summary(), {'Test child'})
        self.assertEqual(clean['children'][0]['areas']['sounds'], 2.7)
        for bad in [summary(answers=[]), summary(nickname='Someone else'), summary(lessons=-1),
                    summary(areas={'sounds': 4, 'words': 0, 'hands': 0}), summary(replay=['a'] * 5)]:
            with self.assertRaises(parent_summary.SummaryError):
                parent_summary.validate(bad, {'Test child'})
        transcript = summary()
        transcript['transcript'] = 'kuci'
        with self.assertRaises(parent_summary.SummaryError):
            parent_summary.validate(transcript, {'Test child'})

    def test_email_is_bilingual_plain_and_html(self):
        message = EmailMessage()
        parent_summary.compose(message, parent_summary.validate(summary(), {'Test child'}))
        plain = message.get_body(preferencelist=('plain',)).get_content()
        html = message.get_body(preferencelist=('html',)).get_content()
        self.assertEqual(message['Subject'], 'WOPH minggu ini')
        self.assertIn('6 pelajaran · 42 menit', plain)
        self.assertIn('Kata & Cerita: belum dimainkan', plain)
        self.assertIn('bukan diagnosis', plain)
        self.assertIn('<h2', html)


class SummaryServiceTests(unittest.TestCase):
    # Borrow the live test server set-up without re-running its whole suite.
    setUpClass = test_service.ServiceTests.__dict__['setUpClass']
    tearDownClass = test_service.ServiceTests.__dict__['tearDownClass']
    setUp = test_service.ServiceTests.setUp
    family = test_service.ServiceTests.family

    def unlocked_family(self):
        client, _ = self.family()
        self.assertEqual(client.request('parent/unlock', {'password': 'Testing-family-2026'})[0], 200)
        return client

    def test_disabled_by_default(self):
        client = self.unlocked_family()
        os.environ.pop('WOPH_PARENT_SUMMARY', None)
        self.assertEqual(client.request('parent/summary/status')[1], {'enabled': False})
        self.assertEqual(client.request('parent/summary/send', {'summary': summary()})[0], 403)

    def test_test_mode_sends_once_per_day_to_listed_parent(self):
        client = self.unlocked_family()
        email = client.request('me')[1]['email']
        env = {'WOPH_PARENT_SUMMARY': 'test', 'WOPH_PARENT_SUMMARY_TEST_EMAILS': email,
               'WOPH_SMTP_HOST': 'smtp.invalid', 'WOPH_SMTP_FROM': 'WOPH <no-reply@woph.test>'}
        with unittest.mock.patch.dict(os.environ, env), \
                unittest.mock.patch.object(server.smtplib, 'SMTP_SSL') as smtp:
            self.assertEqual(client.request('parent/summary/status')[1], {'enabled': True})
            self.assertEqual(client.request('parent/summary/send', {'summary': summary()})[0], 200)
            sent = smtp.return_value.__enter__.return_value.send_message.call_args[0][0]
            self.assertEqual(sent['To'], email)
            self.assertEqual(client.request('parent/summary/send', {'summary': summary()})[0], 429)

    def test_requires_parent_gate(self):
        client, _ = self.family()
        client.request('parent/lock', {})
        email = client.request('me')[1]['email']
        env = {'WOPH_PARENT_SUMMARY': 'test', 'WOPH_PARENT_SUMMARY_TEST_EMAILS': email}
        with unittest.mock.patch.dict(os.environ, env):
            self.assertEqual(client.request('parent/summary/send', {'summary': summary()})[0], 403)


if __name__ == '__main__':
    unittest.main()
