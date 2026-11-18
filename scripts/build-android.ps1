param([switch]$Release,[switch]$ClosedTesting,[switch]$Online,[switch]$PrivateCandidate)
$ErrorActionPreference='Stop'
if($PrivateCandidate -and -not $ClosedTesting){throw '-PrivateCandidate requires -ClosedTesting and creates private QA artifacts only.'}
$priorArtifactPurpose=$env:WOPH_ARTIFACT_PURPOSE
if($Release -and $ClosedTesting){throw 'Choose either -Release or -ClosedTesting, not both.'}
$projectRoot=Split-Path -Parent $PSScriptRoot
$sdkRoot=if($env:ANDROID_HOME){$env:ANDROID_HOME}else{Join-Path $env:LOCALAPPDATA 'Android\Sdk'}
$sdkProperty=$sdkRoot.Replace('\','/')
Set-Content -LiteralPath (Join-Path $projectRoot 'android/local.properties') -Value "sdk.dir=$sdkProperty"
$gradleCommand=Get-Command gradle -ErrorAction SilentlyContinue
if($gradleCommand){$gradleBinary=$gradleCommand.Source}else{
 $candidate=Get-ChildItem -LiteralPath (Join-Path $env:USERPROFILE '.gradle/wrapper/dists/gradle-9.3.1-all') -Filter gradle.bat -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1
 if(-not $candidate){throw 'Install Gradle 9.3.1 or set it on PATH.'};$gradleBinary=$candidate.FullName
}
Push-Location -LiteralPath (Join-Path $projectRoot 'android')
try{
 if($PrivateCandidate){$env:WOPH_ARTIFACT_PURPOSE='private-qa'}
 if($Release -or $ClosedTesting){
  if(-not $env:WOPH_SERVER_URL -or -not $env:WOPH_SERVER_URL.StartsWith('https://')){throw 'Set WOPH_SERVER_URL to your production HTTPS backend before a release bundle.'}
  if(-not $env:WOPH_PYTHON){throw 'Set WOPH_PYTHON to the Python executable for the release preflight.'}
  $releaseTrack=if($ClosedTesting){'closed-testing'}else{'production'}
  & $env:WOPH_PYTHON (Join-Path $projectRoot 'scripts/play-preflight.py') --track $releaseTrack --phase $(if($PrivateCandidate){'candidate'}else{'build'})
  if($LASTEXITCODE -ne 0){throw 'Release preflight has unresolved blockers; see config/release.json and docs/PLAY-CONSOLE-PREPARATION.md.'}
  $bundleTask=if($ClosedTesting){'bundleClosedTesting'}else{'bundleRelease'}
  $buildTasks=@($bundleTask)
  if($PrivateCandidate){$buildTasks+='assembleClosedTesting'}
  if($Online){& $gradleBinary @buildTasks}else{& $gradleBinary --offline @buildTasks}
 }else{if($Online){& $gradleBinary assembleDebug}else{& $gradleBinary --offline assembleDebug}}
 if($LASTEXITCODE -ne 0){throw "Gradle failed ($LASTEXITCODE)"}
}finally{Pop-Location;if($PrivateCandidate){$env:WOPH_ARTIFACT_PURPOSE=$priorArtifactPurpose}}
