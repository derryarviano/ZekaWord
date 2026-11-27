"""Release decisions must fail closed without borrowing development entitlements."""
import importlib.util
import json
import unittest
import tempfile
from unittest.mock import patch
from datetime import datetime,timezone,timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('release_gate', ROOT/'scripts/play-preflight.py')
gate = importlib.util.module_from_spec(spec)
spec.loader.exec_module(gate)


class ReleaseGateTests(unittest.TestCase):
    def setUp(self):
        self.config = json.loads((ROOT/'config/release.json').read_text())
        # Exercise the unchanged strict policy unless a test opts into the
        # documented, source-bound first-public-release alternative.
        self.config.pop('productionAcceptanceProfile', None)
        self.config['billingEnabled']=False
        self.config['premium']['purchasesLive']=False
        self.env = {'WOPH_ENV': 'production', 'WOPH_DATA_REGION': 'ID',
                    'WOPH_BILLING': 'disabled', 'WOPH_PUBLIC_URL': 'https://woph.zeka.co.id',
                    'WOPH_SERVER_URL': 'https://woph.zeka.co.id'}

    def checks(self, track='closed-testing', phase='publish'):
        return {c['check']: c['passed'] for c in gate.inspect(
            track, phase=phase, config=self.config, env=self.env, audio_ready=False)}

    def test_test_billing_cannot_be_promoted_to_production(self):
        self.assertTrue(self.checks()['billing-disabled-first-test'])
        self.assertFalse(self.checks('production')['production-billing-live'])
        self.assertTrue(self.checks('production')['native-billing-enabled'])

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

    def test_billing_qa_is_only_a_private_candidate_not_distribution_approval(self):
        self.env.update(WOPH_ENABLE_BILLING_QA='1',WOPH_BILLING='google-qa',WOPH_ARTIFACT_PURPOSE='private-qa')
        self.config['productionPreparation']={'googlePlayRefreshVerified':True}
        self.assertTrue(self.checks(phase='candidate')['explicit-license-billing-QA'])
        self.assertTrue(self.checks(phase='candidate')['billing-QA-private-candidate-only'])
        self.assertFalse(self.checks()['billing-QA-private-candidate-only'])
        self.assertFalse(self.checks('production')['production-billing-live'])
        self.env['WOPH_BILLING']='google'
        self.assertFalse(self.checks(phase='candidate')['explicit-license-billing-QA'])

    def test_first_release_requires_real_restore_and_source_bound_evidence(self):
        self.config['productionAcceptanceProfile']='first-public-release-v1'
        original=Path.read_text
        def missing_restore(path,*args,**kwargs):
            text=original(path,*args,**kwargs)
            if path.name=='phone-acceptance.json':
                data=json.loads(text);data['physicalRestorePassed']=False
                return json.dumps(data)
            return text
        with patch.object(Path,'read_text',missing_restore):
            result=gate.first_public_evidence(self.config)
            self.assertFalse(result['billing']);self.assertFalse(result['restore'])
        def changed_source(path,*args,**kwargs):
            text=original(path,*args,**kwargs)
            if path.name=='first-public-acceptance.json':
                data=json.loads(text);data['sourceHashes']['app/app.js']='wrong'
                return json.dumps(data)
            return text
        with patch.object(Path,'read_text',changed_source):
            self.assertEqual(gate.first_public_evidence(self.config),{'billing':False,'audio':False,'restore':False})

    def test_first_release_never_waives_audio_distribution_or_security(self):
        self.config['productionAcceptanceProfile']='first-public-release-v1'
        checks=self.checks('production')
        self.assertFalse(checks['distributed-audio-rights-and-owner-sample-review'])
        self.assertFalse(checks['server-backup-encryption-evidence'])
        self.assertFalse(checks['production-billing-live'])
        self.assertFalse(checks['evidence-signed-final-production-bundle'])


if __name__ == '__main__': unittest.main()
