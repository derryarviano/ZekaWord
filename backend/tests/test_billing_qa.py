import sys
import json
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock

sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import server


class BillingQATests(unittest.TestCase):
    def test_qa_defaults_to_disabled_and_is_account_specific(self):
        with patch.dict(server.os.environ,{'WOPH_BILLING':'google-qa','WOPH_BILLING_QA_EMAILS':'qa@example.test'},clear=True):
            self.assertEqual(server.billing_mode({'email':' QA@example.test'.strip()}),'google')
            self.assertEqual(server.billing_mode({'email':'other@example.test'}),'disabled')
        with patch.dict(server.os.environ,{'WOPH_BILLING':'google-qa'},clear=True):
            self.assertEqual(server.billing_mode({'email':'qa@example.test'}),'disabled')

    def test_real_purchase_rejected_in_qa_before_entitlement_validation(self):
        response=MagicMock()
        response.__enter__.return_value.read.return_value=b'{}'
        response.__enter__.return_value.__iter__.return_value=iter([])
        with patch.dict(server.os.environ,{'WOPH_BILLING':'google-qa'}),patch.object(server,'access_token',return_value='synthetic'),patch.object(server,'urlopen',return_value=response),patch.object(server.json,'load',return_value={}):
            with self.assertRaises(server.APIError) as error:
                server.verify_google_subscription('synthetic','synthetic-account')
            self.assertEqual(error.exception.status,403)
