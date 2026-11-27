"""Release gate. Prints names/statuses, never secret values. Does not deploy or upload."""
import argparse, hashlib, json, os, sys
from datetime import datetime,timezone
import importlib.util
from pathlib import Path
from urllib.parse import urlparse

ROOT=Path(__file__).resolve().parents[1]

def first_public_evidence(config):
    """Source-bound first-release scope; never relabel deferred tests as passed."""
    empty={'billing':False,'audio':False,'restore':False}
    if config.get('productionAcceptanceProfile')!='first-public-release-v1':return empty
    try:
        r=json.loads((ROOT/'artifacts/production-prep-20261125/first-public-acceptance.json').read_text())
        required=['android/src/main/java/com/zeka/woph/BillingBridge.java','app/app.js',
                  'prototype/premium-access.js','backend/subscription_sync.py','backend/subscription_policy.py',
                  'backend/tests/test_subscription_sync.py','backend/tests/test_subscription_policy.py']
        if r['profile']!='first-public-release-v1' or not (ROOT/r['decisionRecord']).is_file():return empty
        if any(r['sourceHashes'].get(p)!=hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in required):return empty
        phone=json.loads((ROOT/r['physicalEvidence']).read_text())
        transfer=json.loads((ROOT/r['singleDeviceTransferEvidence']).read_text())
        sample=json.loads((ROOT/r['audioSampleEvidence']).read_text())
        google=r['googleReceiptStatus'];tests=r['lifecycleUnitTests']
        return {
            'billing':phone['package']=='com.zeka.woph' and phone['versionCode']==11
                and phone['playSignedUpdateInstalled'] is True and phone['familyDataErased'] is False
                and all(phone.get(k) is True for k in ['ownerCompletedTestCardCheckout','purchaseUiPremiumActive',
                    'physicalRestorePassed','physicalCancellationPassed'])
                and google['testPurchase'] is True and google['acknowledgementState']=='ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED'
                and r['cancellationGoogleState']=='SUBSCRIPTION_STATE_CANCELED'
                and tests['passed']>=16 and tests['failed']==0,
            'audio':sample['reviewer']=='user' and sample['feedback']=='Terdengar jelas dan nyaman'
                and r['fullCatalogListeningPassed'] is False,
            'restore':transfer['syntheticData'] is True and transfer['physicalDevices']==1
                and transfer['restoredAnswersMatch'] is True and transfer['sessionTransferred'] is False
                and transfer['answersRestored']>=3 and phone['physicalRestorePassed'] is True
        }
    except (OSError,ValueError,KeyError,TypeError):return empty

def backend_source_hash(root=ROOT):
    h=hashlib.sha256()
    for p in sorted((root/'backend').rglob('*')):
        rel=p.relative_to(root).as_posix()
        if not p.is_file() or 'tests' in p.parts or '__pycache__' in p.parts:continue
        if p.suffix not in ('.py','.sql') and p.name!='requirements.txt':continue
        h.update(rel.encode()+b'\0'+p.read_bytes()+b'\0')
    return h.hexdigest()

def server_encryption_evidence(env,origin):
    try:
        p=Path(env.get('WOPH_SERVER_SECURITY_REPORT','__missing__'))
        if not p.is_file() or p.stat().st_size>16384:return False
        r=json.loads(p.read_text(encoding='utf-8'))
        observed=datetime.fromisoformat(r['observedAt'])
        age=(datetime.now(timezone.utc)-observed).total_seconds()
        return (0<=age<=86400 and r['package']=='com.zeka.woph' and r['origin']==origin
            and r['dataRegion']=='ID' and r['environment']=='production'
            and r['backendSourceHash']==backend_source_hash()
            and r['backupKeyBytes']==32 and r['backupKeyMode']=='0400' and r['backupKeyUid']==10001)
    except (OSError,ValueError,KeyError,TypeError):return False

def alpha_bundle_evidence(env,config):
    try:
        bundle=Path(env['WOPH_ALPHA_BUNDLE'])
        record=json.loads(Path(env['WOPH_ALPHA_BUNDLE_EVIDENCE']).read_text(encoding='utf-8-sig'))
        return (bundle.name==record['aab'] and record['package']==config['package']
                and record['versionCode']==int(env['WOPH_VERSION_CODE']) and record['targetSdk']==config['targetSdk']
                and all(record.get(name) is True for name in ('signed','archiveStructureVerified','gradleLintVitalPassed'))
                and hashlib.sha256(bundle.read_bytes()).hexdigest()==record['sha256'])
    except (OSError,ValueError,KeyError,TypeError):return False

def production_bundle_evidence(env,config):
    try:
        p=Path(env['WOPH_PRODUCTION_BUNDLE'])
        r=json.loads(Path(env['WOPH_PRODUCTION_BUNDLE_EVIDENCE']).read_text())
        return (r['package']==config['package'] and r['versionCode']==int(env['WOPH_VERSION_CODE'])
            and r['targetSdk']==config['targetSdk'] and p.name==r['aab']
            and hashlib.sha256(p.read_bytes()).hexdigest()==r['sha256']
            and all(r.get(k) is True for k in ['signed','bundletoolValidated','archiveStructureVerified',
                'gradleLintVitalPassed','noSecretFiles','billingNativeEnabled','prelaunchChecksPassed'])
            and r['closedTesting'] is False and r['localPreview'] is False)
    except (OSError,ValueError,KeyError,TypeError):return False
def inspect(track='closed-testing', *, phase='publish', config=None, env=None, audio_ready=None):
    if track not in ('closed-testing','production'):raise ValueError('Unknown release track')
    if phase not in ('candidate','build','publish'):raise ValueError('Unknown release phase')
    if phase=='candidate' and track!='closed-testing':raise ValueError('Private candidate phase is only for closed-testing QA')
    config=config if config is not None else json.loads((ROOT/'config/release.json').read_text())
    env=os.environ if env is None else env
    alpha_exception=track=='closed-testing' and env.get('WOPH_AUDIO_PROFILE')=='alpha'
    first_public=track=='production' and config.get('productionAcceptanceProfile')=='first-public-release-v1'
    accepted=first_public_evidence(config) if first_public else {}
    checks=[]
    def check(name,ok):checks.append({'check':name,'passed':bool(ok)})
    if phase=='candidate':check('explicit-private-QA-purpose',env.get('WOPH_ARTIFACT_PURPOSE')=='private-qa')
    check('production-mode',env.get('WOPH_ENV')=='production')
    check('Indonesia-region-configured',env.get('WOPH_DATA_REGION')=='ID')
    origin=env.get('WOPH_PUBLIC_URL','').rstrip('/');mobile=env.get('WOPH_SERVER_URL','').rstrip('/')
    parsed=urlparse(origin)
    check('same-real-HTTPS-origin',parsed.scheme=='https' and parsed.hostname and not parsed.hostname.endswith(('.invalid','.example','.test')) and parsed.hostname not in ['localhost','127.0.0.1'] and parsed.path in ['', '/'] and not(parsed.username or parsed.query or parsed.fragment) and origin==mobile)
    # Backend key stays on the VPS; Android builds receive only nonsecret audit evidence.
    check('server-backup-encryption-evidence',server_encryption_evidence(env,origin))
    check('SMTP-configured',all(env.get(k) for k in ['WOPH_SMTP_HOST','WOPH_SMTP_FROM']))
    if track=='closed-testing':
        if env.get('WOPH_ENABLE_BILLING_QA')=='1':
            check('explicit-license-billing-QA',env.get('WOPH_BILLING')=='google-qa' and config['billingEnabled'] is False and config.get('premium',{}).get('purchasesLive') is False)
            check('billing-QA-server-auth-evidence',config.get('productionPreparation',{}).get('googlePlayRefreshVerified') is True)
            check('billing-QA-private-candidate-only',phase=='candidate')
        else:
            check('billing-disabled-first-test',env.get('WOPH_BILLING')=='disabled' and config['billingEnabled'] is False)
    else:
        check('production-billing-live',env.get('WOPH_BILLING')=='google' and config['billingEnabled'] is True and config.get('premium',{}).get('purchasesLive') is True)
        for name in ['billingPurchaseRestoreRefundPassed','closedTrackAccepted','productionAccessGranted','storeAssetsReviewed']:
            if first_public and name=='billingPurchaseRestoreRefundPassed':
                check('production-physical-purchase-restore-cancel-and-simulated-refund',accepted.get('billing') is True)
                continue
            check('production-evidence-'+name,config.get('productionReadiness',{}).get(name) is True)
    check('upload-keystore-configured',bool(env.get('WOPH_KEYSTORE')) and Path(env.get('WOPH_KEYSTORE','__missing__')).is_file() and all(env.get(k) for k in ['WOPH_KEYSTORE_PASSWORD','WOPH_KEY_ALIAS','WOPH_KEY_PASSWORD']))
    check('explicit-positive-version-code',env.get('WOPH_VERSION_CODE','').isdigit() and int(env.get('WOPH_VERSION_CODE','0'))>0)
    gradle=(ROOT/'android/build.gradle').read_text()
    check('package-ID-matches-Android',config.get('package')=='com.zeka.woph' and "applicationId 'com.zeka.woph'" in gradle)
    check('API-36-source',"targetSdk 36" in gradle)
    if track=='production':check('native-billing-enabled',"buildConfigField 'boolean', 'BILLING_ENABLED', 'true'" in gradle)
    for page in ['privacy.html','delete-account.html','verify.html']:check('source-'+page,(ROOT/'app'/page).is_file())
    if phase!='candidate' and audio_ready is None:
        spec=importlib.util.spec_from_file_location('audio_rights',ROOT/'scripts/audit-audio-rights.py');audio=importlib.util.module_from_spec(spec);spec.loader.exec_module(audio)
        try:
            audio_ready=audio.audit(release=True,alpha=alpha_exception,require_listening=not (alpha_exception or first_public))['ready']
        except (OSError, ValueError, KeyError) as error:
            print(f'Release audio inventory failed: {error}', file=sys.stderr)
            audio_ready=False
    if phase!='candidate':
        if first_public:
            check('distributed-audio-rights-and-owner-sample-review',audio_ready and accepted.get('audio') is True)
        else:check('distributed-audio-rights-and-listening-evidence',audio_ready)
    for name in ['hostingVerifiedIndonesia','smtpVerified','publicPrivacyAndDeletionVerified','commercialAudioRightsCleared','reviewAccessPrepared','physicalTwoDeviceRestorePassed','publisherAccountVerified','dataSafetyAndIarcCompleted','finalArtifactPrelaunchPassed']:
        # Private QA artifacts are not distribution approval. Build/publish gates stay unchanged.
        if phase=='candidate' and name not in ['smtpVerified','publicPrivacyAndDeletionVerified','reviewAccessPrepared']:continue
        if phase=='build' and name=='finalArtifactPrelaunchPassed':continue
        if track=='production' and name=='finalArtifactPrelaunchPassed':
            check('evidence-signed-final-production-bundle',config.get('readiness',{}).get(name) is True
                  and production_bundle_evidence(env,config))
            continue
        if first_public and name=='commercialAudioRightsCleared':
            check('first-release-audio-distribution-and-sample-acceptance',audio_ready and accepted.get('audio') is True)
            continue
        if first_public and name=='physicalTwoDeviceRestorePassed':
            check('first-release-one-device-clean-state-and-purchase-restore',accepted.get('restore') is True)
            continue
        if alpha_exception and name=='finalArtifactPrelaunchPassed':
            check('evidence-alpha-signed-final-bundle',alpha_bundle_evidence(env,config))
            continue
        if alpha_exception and name=='commercialAudioRightsCleared':
            check('evidence-filtered-alpha-audio-distribution',audio_ready)
            continue
        if alpha_exception and name=='physicalTwoDeviceRestorePassed':
            try:
                qa=json.loads((ROOT/'artifacts/closed-testing/android-single-device-transfer-qa-20261109.json').read_text(encoding='utf-8-sig'))
                check('evidence-alpha-clean-state-apk-restore',qa['syntheticData'] is True and qa['physicalDevices']==1 and
                      qa['restoredAnswersMatch'] is True and qa['sessionTransferred'] is False and qa['answersRestored']>=3)
            except (OSError,ValueError,KeyError):
                check('evidence-alpha-clean-state-apk-restore',False)
            continue
        check('evidence-'+name,config.get('readiness',{}).get(name) is True)
    return checks
if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--report',type=Path);parser.add_argument('--track',choices=['closed-testing','production'],default='closed-testing');parser.add_argument('--phase',choices=['candidate','build','publish'],default='publish');args=parser.parse_args()
    checks=inspect(args.track,phase=args.phase);report={'track':args.track,'phase':args.phase,'ready':all(c['passed'] for c in checks),'checks':checks,'distributionApproved':args.phase=='publish' and all(c['passed'] for c in checks),'artifactPurpose':'private-qa' if args.phase=='candidate' else 'release','note':'Candidate phase permits only an explicitly requested private closed-testing QA build and defers distribution evidence. It never approves uploading or distributing the artifact. Existing build and publish gates retain audio, policy, hosting, physical-device and publisher evidence; build omits only final pre-launch evidence.'}
    if args.report:args.report.parent.mkdir(parents=True,exist_ok=True);args.report.write_text(json.dumps(report,indent=2))
    for c in checks:print(('PASS ' if c['passed'] else 'BLOCK ')+c['check'])
    sys.exit(0 if report['ready'] else 1)
