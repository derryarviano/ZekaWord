"""Approve only the pinned billing QA bundle for one-person Play internal testing.

This separate scope is needed because Play must sign the update over the existing
installation. It never approves production or the general closed-testing track.
Existing production gates are unchanged. Audio listening and real transactions
remain test objectives, not claimed successes.
"""
import hashlib
import argparse
import importlib.util
import json
from datetime import datetime, timezone
from pathlib import Path
import sys
import zipfile

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'scripts'))


def fresh(record):
    try:
        age = (datetime.now(timezone.utc)-datetime.fromisoformat(record['observedAt'])).total_seconds()
        return 0 <= age <= 86400
    except (KeyError, ValueError, TypeError):
        return False


def inspect(scope, evidence=None):
    checks = []
    def check(name, ok):
        checks.append({'check': name, 'passed': bool(ok)})
    check('internal-track-only', scope.get('track') == 'internal-testing')
    check('one-owner-selected-tester', scope.get('testerList') == 'ZEKA123 Internal Billing Review'
          and scope.get('testerCount') == 1 and scope.get('otherListsSelected') is False)
    check('owner-approved-test-scope', scope.get('ownerApproved') is True)
    check('console-selection-today', scope.get('consoleObservedDate') == datetime.now(timezone.utc).date().isoformat())
    evidence = evidence or ROOT/'artifacts/billing-qa-v9-20261125'
    artifact = json.loads((evidence/'artifact.json').read_text())
    version = scope.get('versionCode', 9)
    bundle = ROOT/'output'/f'WOPH-Billing-QA-v{version}-20261125.aab'
    expected = scope.get('bundleSha256', 'a829e8cf04af272dfdcccebe797c254ebba07dd44c02cac22ec0c046e6a7d9e1' if version == 9 else '')
    check('exact-validated-pinned-version', artifact['package'] == 'com.zeka.woph'
          and artifact['versionCode'] == version and artifact['targetSdk'] == 36
          and artifact['billingNativeEnabled'] is True
          and artifact['gradleLintVitalPassed'] is True and artifact['bundletoolValidated'] is True
          and hashlib.sha256(bundle.read_bytes()).hexdigest() == expected)
    with zipfile.ZipFile(bundle) as archive:
        forbidden = [name for name in archive.namelist() if Path(name).name.startswith('.env')
                     or Path(name).suffix.lower() in ('.env', '.pem', '.key', '.jks', '.keystore', '.clixml')]
        check('no-secrets-or-broken-archive', not forbidden and archive.testzip() is None)
    qa = json.loads((evidence/'live-qa-isolation.json').read_text())
    check('fresh-live-account-isolation', fresh(qa) and qa.get('mode') == 'google-qa'
          and qa.get('allowlistCount') == 1 and qa.get('approvedAccountAllowed') is True
          and qa.get('otherAccountsDisabled') is True)
    spec = importlib.util.spec_from_file_location('preflight', ROOT/'scripts/play-preflight.py')
    gate = importlib.util.module_from_spec(spec); spec.loader.exec_module(gate)
    check('current-server-security', gate.server_encryption_evidence(
        {'WOPH_SERVER_SECURITY_REPORT': str(ROOT/'artifacts/production-prep-20261125/server-security-sync.json')},
        'https://woph.zeka.co.id'))
    spec = importlib.util.spec_from_file_location('rights', ROOT/'scripts/audit-audio-rights.py')
    rights = importlib.util.module_from_spec(spec); spec.loader.exec_module(rights)
    audio = rights.audit(release=True, alpha=True, require_listening=False)
    check('owner-recorded-audio-distribution', audio['ready'])
    config = json.loads((ROOT/'config/release.json').read_text())
    for flag in ('smtpVerified', 'publicPrivacyAndDeletionVerified', 'publisherAccountVerified',
                 'dataSafetyAndIarcCompleted', 'reviewAccessPrepared'):
        check(flag, config['readiness'].get(flag) is True)
    check('no-public-billing-enabled', config['billingEnabled'] is False
          and config['premium']['purchasesLive'] is False)
    return {'scope': 'one-person-internal-billing-QA', 'track': 'internal-testing',
            'versionCode': version, 'sha256': expected, 'checks': checks,
            'internalUploadApproved': all(row['passed'] for row in checks),
            'productionApproved': False, 'closedTestingApproved': False,
            'realPurchaseTestPassed': False, 'wholeCatalogListeningPassed': False}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--evidence', type=Path, default=ROOT/'artifacts/billing-qa-v9-20261125')
    evidence = parser.parse_args().evidence.resolve()
    if not evidence.is_relative_to((ROOT/'artifacts').resolve()):
        parser.error('Evidence must be in this workspace artifacts directory')
    scope = json.loads((evidence/'internal-scope.json').read_text())
    report = inspect(scope, evidence)
    (evidence/'internal-upload-approval.json').write_text(json.dumps(report, indent=2))
    for row in report['checks']:
        print(('PASS ' if row['passed'] else 'BLOCK ')+row['check'])
    raise SystemExit(0 if report['internalUploadApproved'] else 1)
