import unittest

from email.message import EmailMessage

from backend.verification_email import compose

class VerificationEmailTests(unittest.TestCase):

    def test_action_first_plain_and_html_with_notice(self):

        message=EmailMessage();compose(message,'https://woph.zeka.co.id','synthetic-test-token','Parent notice: details and rights')

        plain=message.get_body(preferencelist=('plain',)).get_content();html=message.get_body(preferencelist=('html',)).get_content()

        self.assertLess(plain.index('/verify.html#token='),plain.index('Parent notice:'))

        self.assertLess(html.index('Verify email ·'),html.index('Parent notice:'))

        self.assertIn('Verification is not child-data consent',plain)

        self.assertIn('synthetic-test-token',html)

