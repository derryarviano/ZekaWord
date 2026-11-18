"""Validate Google's authenticated response, never client-declared premium flags."""
import datetime
import hashlib
import math

PRODUCT_ID = 'woph_family'
BASE_PLANS = frozenset({'monthly', 'six-months', 'annual'})
STATES = {'SUBSCRIPTION_STATE_ACTIVE': 'active',
          'SUBSCRIPTION_STATE_CANCELED': 'canceled',
          'SUBSCRIPTION_STATE_IN_GRACE_PERIOD': 'grace',
          'SUBSCRIPTION_STATE_EXPIRED': 'expired',
          'SUBSCRIPTION_STATE_ON_HOLD': 'on-hold',
          'SUBSCRIPTION_STATE_PAUSED': 'paused'}


def validate_subscription(data, account_id):
    if not isinstance(data, dict): raise ValueError('Invalid subscription response')
    owner = data.get('externalAccountIdentifiers') or {}
    expected = hashlib.sha256(account_id.encode()).hexdigest()
    if not isinstance(owner, dict) or owner.get('obfuscatedExternalAccountId') != expected:
        raise PermissionError('Purchase account binding mismatch')
    lines = data.get('lineItems')
    if not isinstance(lines, list) or not lines:
        raise ValueError('Subscription has no approved line items')
    expiries = []
    for item in lines:
        if not isinstance(item, dict): raise ValueError('Invalid subscription line item')
        offer = item.get('offerDetails') or {}
        if item.get('productId') != PRODUCT_ID or not isinstance(offer, dict) or offer.get('basePlanId') not in BASE_PLANS:
            raise PermissionError('Subscription product or base plan is not approved')
        try:
            date = datetime.datetime.fromisoformat(item['expiryTime'].replace('Z', '+00:00'))
            if date.tzinfo is None: raise ValueError('Missing expiry timezone')
            expiry = date.timestamp()
            if not math.isfinite(expiry) or expiry <= 0: raise ValueError('Invalid expiry')
        except (KeyError, TypeError, AttributeError, ValueError, OverflowError) as exc:
            raise ValueError('Invalid subscription expiry') from exc
        expiries.append(expiry)
    return STATES.get(data.get('subscriptionState'), 'pending'), max(expiries)
