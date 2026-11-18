$ErrorActionPreference='Stop'
$projectRoot=Split-Path -Parent $PSScriptRoot
$python=Join-Path $env:USERPROFILE '.cache/codex-runtimes/codex-primary-runtime/dependencies/python/python.exe'
if(-not(Test-Path -LiteralPath $python)){throw 'Python belum ditemukan.'}
Write-Host 'WOPH Azure Speech — masukkan region dan key dari Speech resource Azure.'
Write-Host 'Key tidak disimpan ke proyek. Proses ini membuat 36 rekaman awal dan memakai kuota Azure Anda.'
$azureRegion=Read-Host 'Region (contoh: southeastasia)'
if($azureRegion -notmatch '^[a-z0-9]+$'){throw 'Region tidak valid.'}
$azureSecret=Read-Host 'Azure Speech key (tersembunyi)' -AsSecureString
$secretPointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($azureSecret)
try {
 $env:AZURE_SPEECH_KEY=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($secretPointer)
 $env:AZURE_SPEECH_REGION=$azureRegion
 & $python (Join-Path $PSScriptRoot 'build-azure-narration.py')
 if($LASTEXITCODE -ne 0){throw 'Rekaman belum berhasil dibuat. Periksa resource, key, region, dan kuota Azure.'}
 Write-Host 'Rekaman dibuat. Perlu pemeriksaan pengucapan dan build ulang APK untuk memasukkan audio.'
} finally {
 Remove-Item Env:AZURE_SPEECH_KEY -ErrorAction SilentlyContinue
 Remove-Item Env:AZURE_SPEECH_REGION -ErrorAction SilentlyContinue
 [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($secretPointer)
 $azureSecret.Dispose()
}
