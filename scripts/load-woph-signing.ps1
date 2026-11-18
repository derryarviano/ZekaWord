# Dot-source this script in the build session. Secrets remain in process memory.
param(
 [Parameter(Mandatory=$true)][ValidateRange(1,2147483647)][int]$VersionCode,
 [string]$CredentialsPath='F:\WOPH-Signing\woph-upload-credentials.clixml'
)
$ErrorActionPreference='Stop'
$record=Import-Clixml -LiteralPath $CredentialsPath
if($record.Password -isnot [Security.SecureString] -or -not(Test-Path -LiteralPath $record.KeyStore) -or $record.KeyAlias -ne 'woph-upload'){throw 'WOPH signing record is incomplete'}
$pointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($record.Password)
try{
 $env:WOPH_KEYSTORE=$record.KeyStore
 $env:WOPH_KEY_ALIAS=$record.KeyAlias
 $env:WOPH_KEYSTORE_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
 $env:WOPH_KEY_PASSWORD=$env:WOPH_KEYSTORE_PASSWORD
 $env:WOPH_VERSION_CODE=[string]$VersionCode
}finally{[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)}
Write-Host 'WOPH upload signing loaded for this process. No secret values printed.'
