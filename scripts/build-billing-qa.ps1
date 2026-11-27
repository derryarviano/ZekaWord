# Signed private QA artifact only. It does not grant Play distribution approval.
param([ValidateRange(9,2147483647)][int]$VersionCode=9,
      [Parameter(Mandatory=$true)][string]$ServerSecurityReport)
$ErrorActionPreference='Stop'
. "$PSScriptRoot/load-woph-signing.ps1" -VersionCode $VersionCode
$env:WOPH_VERSION_NAME='0.3.0'
$env:WOPH_SERVER_URL='https://woph.zeka.co.id'
$env:WOPH_PUBLIC_URL=$env:WOPH_SERVER_URL
$env:WOPH_ENV='production'
$env:WOPH_DATA_REGION='ID'
$env:WOPH_BILLING='google-qa'
$env:WOPH_ENABLE_BILLING_QA='1'
$env:WOPH_SMTP_HOST='smtp.resend.com'
$env:WOPH_SMTP_FROM='WOPH <no-reply@notify.woph.zeka.co.id>'
$env:WOPH_PYTHON=(Resolve-Path "$PSScriptRoot/../.tools/backend-venv/Scripts/python.exe").Path
$env:WOPH_SERVER_SECURITY_REPORT=(Resolve-Path -LiteralPath $ServerSecurityReport).Path
try {
 & "$PSScriptRoot/build-android.ps1" -ClosedTesting -PrivateCandidate
 if($LASTEXITCODE -ne 0){throw 'Private billing QA build failed.'}
} finally {
 Remove-Item Env:WOPH_ENABLE_BILLING_QA -ErrorAction SilentlyContinue
 foreach($name in @('WOPH_KEYSTORE_PASSWORD','WOPH_KEY_PASSWORD')) {
  Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
 }
}
