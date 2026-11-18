"""Release decisions must fail closed without borrowing development entitlements."""
import importlib.util
import json
import unittest
import tempfile
from datetime import datetime,timezone,timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('release_gate', ROOT/'scripts/play-preflight.py')
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class ReleaseGateTests(unittest.TestCase):
    def setUp(self):
        self.config = json.loads((ROOT/'config/release.json').read_text())
        self.env = {'WOPH_ENV': 'production', 'WOPH_DATA_REGION': 'ID',
                    'WOPH_BILLING': 'disabled', 'WOPH_PUBLIC_URL': 'https://woph.zeka.co.id',
                    'WOPH_SERVER_URL': 'https://woph.zeka.co.id'}

    def checks(self, track='closed-testing', phase='publish'):
        return {c['check']: c['passed'] for c in gate.inspect(
            track, phase=phase, config=self.config, env=self.env, audio_ready=False)}

    def test_test_billing_cannot_be_promoted_to_production(self):
        self.assertTrue(self.checks()['billing-disabled-first-test'])
        self.assertFalse(self.checks('production')['production-billing-live'])
        self.assertFalse(self.checks('production')['native-billing-enabled'])

    def test_empty_evidence_cannot_skip_required_checks(self):
        self.config['readiness'] = {}
        self.assertFalse(self.checks()['evidence-hostingVerifiedIndonesia'])
        self.config.pop('productionReadiness', None)
        self.assertFalse(self.checks('production')['production-evidence-billingPurchaseRestoreRefundPassed'])

    def test_config_toggle_does_not_prove_payment_lifecycle(self):
        self.config['billingEnabled'] = True
        self.config['premium']['purchasesLive'] = True
        self.env['WOPH_BILLING'] = 'google'
        checks = self.checks('production')
        self.assertTrue(checks['production-billing-live'])
        self.assertFalse(checks['production-evidence-billingPurchaseRestoreRefundPassed'])
        self.assertFalse(checks['distributed-audio-rights-and-listening-evidence'])

    def test_origin_and_package_must_match(self):
        self.assertTrue(self.checks()['same-real-HTTPS-origin'])
        self.env['WOPH_SERVER_URL'] = 'https://woph.invalid'
        self.assertFalse(self.checks()['same-real-HTTPS-origin'])
        self.config['package'] = 'com.zeka.woph.dev'
        self.assertFalse(self.checks()['package-ID-matches-Android'])

    def test_final_artifact_evidence_is_post_build_only(self):
        self.assertNotIn('evidence-finalArtifactPrelaunchPassed', self.checks(phase='build'))
        self.assertFalse(self.checks()['evidence-finalArtifactPrelaunchPassed'])
        self.assertFalse(self.checks(phase='build')['evidence-commercialAudioRightsCleared'])

    def test_private_candidate_is_explicit_and_does_not_clear_distribution(self):
        self.assertFalse(self.checks(phase='candidate')['explicit-private-QA-purpose'])
        self.env['WOPH_ARTIFACT_PURPOSE']='private-qa'
        checks=self.checks(phase='candidate')
        self.assertTrue(checks['explicit-private-QA-purpose'])
        self.assertNotIn('distributed-audio-rights-and-listening-evidence',checks)
        self.assertNotIn('evidence-physicalTwoDeviceRestorePassed',checks)
        self.assertIn('evidence-reviewAccessPrepared',checks)
        self.assertFalse(self.checks()['distributed-audio-rights-and-listening-evidence'])
        self.assertFalse(self.checks()['evidence-physicalTwoDeviceRestorePassed'])
        self.assertFalse(self.checks(phase='build')['evidence-commercialAudioRightsCleared'])
        with self.assertRaises(ValueError):self.checks('production',phase='candidate')

    def test_server_encryption_evidence_needs_no_local_backup_key(self):
        report={'observedAt':datetime.now(timezone.utc).isoformat(),'package':'com.zeka.woph',
                'origin':self.env['WOPH_PUBLIC_URL'],'dataRegion':'ID','environment':'production',
                'backendSourceHash':gate.backend_source_hash(),'backupKeyBytes':32,
                'backupKeyMode':'0400','backupKeyUid':10001}
        with tempfile.TemporaryDirectory() as folder:
            p=Path(folder)/'server.json';p.write_text(json.dumps(report))
            self.env['WOPH_SERVER_SECURITY_REPORT']=str(p)
            self.assertNotIn('WOPH_BACKUP_KEY',self.env)
            self.assertTrue(self.checks()['server-backup-encryption-evidence'])
            report['origin']='https://other.example';p.write_text(json.dumps(report))
            self.assertFalse(self.checks()['server-backup-encryption-evidence'])
            report['origin']=self.env['WOPH_PUBLIC_URL']
            report['observedAt']=(datetime.now(timezone.utc)-timedelta(days=2)).isoformat()
            p.write_text(json.dumps(report));self.assertFalse(self.checks()['server-backup-encryption-evidence'])
            report['observedAt']=datetime.now(timezone.utc).isoformat();report['backendSourceHash']='wrong'
            p.write_text(json.dumps(report));self.assertFalse(self.checks()['server-backup-encryption-evidence'])

    def test_raw_key_cannot_replace_server_evidence(self):
        self.env['WOPH_BACKUP_KEY']='A'*44
        self.assertFalse(self.checks()['server-backup-encryption-evidence'])

    def test_unknown_track_and_phase_rejected(self):
        with self.assertRaises(ValueError): gate.inspect('development')
        with self.assertRaises(ValueError): gate.inspect(phase='skip')


if __name__ == '__main__': unittest.main()
