import copy
import hashlib
import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT/'backend'))
from subscription_policy import validate_subscription, PRODUCT_ID, BASE_PLANS


class SubscriptionPolicyTests(unittest.TestCase):
    def setUp(self):
        self.account = 'synthetic-parent'
        self.payload = {'externalAccountIdentifiers': {'obfuscatedExternalAccountId': hashlib.sha256(self.account.encode()).hexdigest()},
                        'subscriptionState': 'SUBSCRIPTION_STATE_ACTIVE',
                        'lineItems': [{'productId': PRODUCT_ID, 'offerDetails': {'basePlanId': 'annual'}, 'expiryTime': '2030-01-01T00:00:00Z'}]}

    def test_approved_plans_and_config_agree(self):
        config = json.loads((ROOT/'config/release.json').read_text())['premium']
        self.assertEqual(PRODUCT_ID, config['productId'])
        self.assertEqual(BASE_PLANS, {p['basePlanId'] for p in config['plans']})
        for plan in BASE_PLANS:
            self.payload['lineItems'][0]['offerDetails']['basePlanId'] = plan
            self.assertEqual(validate_subscription(self.payload, self.account)[0], 'active')

    def test_token_cannot_be_linked_to_another_family(self):
        with self.assertRaises(PermissionError): validate_subscription(self.payload, 'another-parent')

    def test_wrong_product_and_unapproved_plan_rejected(self):
        for key, value in [('productId', 'unrelated_product'), ('basePlanId', 'unapproved')]:
            data = copy.deepcopy(self.payload)
            target = data['lineItems'][0] if key == 'productId' else data['lineItems'][0]['offerDetails']
            target[key] = value
            with self.assertRaises(PermissionError): validate_subscription(data, self.account)

    def test_unrelated_line_cannot_extend_expiry(self):
        self.payload['lineItems'].append({'productId': 'other', 'offerDetails': {'basePlanId': 'annual'}, 'expiryTime': '2099-01-01T00:00:00Z'})
        with self.assertRaises(PermissionError): validate_subscription(self.payload, self.account)

    def test_missing_or_ambiguous_expiry_rejected(self):
        for expiry in [None, '', '2030-01-01T00:00:00', 'not-a-date']:
            self.payload['lineItems'][0]['expiryTime'] = expiry
            with self.assertRaises(ValueError): validate_subscription(self.payload, self.account)

    def test_unknown_and_paused_states_do_not_become_active(self):
        self.payload['subscriptionState'] = 'NEW_UNKNOWN_STATE'
        self.assertEqual(validate_subscription(self.payload, self.account)[0], 'pending')
        self.payload['subscriptionState'] = 'SUBSCRIPTION_STATE_PAUSED'
        self.assertEqual(validate_subscription(self.payload, self.account)[0], 'paused')


if __name__ == '__main__': unittest.main()
