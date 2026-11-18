param([string]$ApkPath='artifacts/apk/WOPH-preview-MyPet-2026-11-03.apk')
$ErrorActionPreference='Stop'
$projectRoot=Split-Path -Parent $PSScriptRoot
$apkFile=Join-Path $projectRoot $ApkPath
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[System.IO.Compression.ZipFile]::OpenRead($apkFile)
try {
 $relativeFiles=@('index.html','wardrobe-player.js','wardrobe-player.css','wardrobe-core.js','wardrobe-2d.js')
 foreach($name in @('hamster-base-registered-v2','hamster-blink-v2','hamster-sleep-v2','hamster-eat-closed-v2','hamster-eat-open-v2')){$relativeFiles+="assets/pet-2d/$name.webp"}
 $catalog=Get-Content -LiteralPath (Join-Path $projectRoot 'design/hamster-2d/wardrobe/worn-catalog.json') -Raw | ConvertFrom-Json
 foreach($item in $catalog.items){foreach($field in @('storeImage','wornFront','wornBack','wornArms')){if($item.$field){$relativeFiles+='assets/'+$item.$field}}}
 $relativeFiles+='assets/pet-2d/wardrobe/worn/head-mask.svg','assets/pet-2d/wardrobe/worn/upper-body-mask.svg'
 foreach($file in $relativeFiles){
  $entry=$archive.GetEntry('assets/'+$file)
  if(-not $entry){throw "Missing packaged file: $file"}
  $stream=$entry.Open();$memory=[System.IO.MemoryStream]::new()
  try{$stream.CopyTo($memory);$bytes=$memory.ToArray()}finally{$stream.Dispose();$memory.Dispose()}
  $hasher=[System.Security.Cryptography.SHA256]::Create()
  try{$packagedHash=[Convert]::ToHexString($hasher.ComputeHash($bytes))}finally{$hasher.Dispose()}
  $sourceHash=(Get-FileHash -LiteralPath (Join-Path $projectRoot ('prototype/'+$file)) -Algorithm SHA256).Hash
  if($packagedHash -ne $sourceHash){throw "Stale packaged file: $file"}
 }
 $obsolete=@($archive.Entries | Where-Object {$_.FullName -match '\.glb$|hamster-expressions-v1\.png$|wardrobe-3d\.js$|model-viewer.*\.js$'})
 if($obsolete.Count){throw 'Obsolete 3D/moving-sprite assets still packaged'}
 $report=[pscustomobject]@{apk=$ApkPath;sha256=(Get-FileHash -LiteralPath $apkFile -Algorithm SHA256).Hash;bytes=(Get-Item -LiteralPath $apkFile).Length;currentFilesVerified=$relativeFiles.Count;wornItems=$catalog.items.Count;obsoleteAssets=$obsolete.Count}
 $report | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $projectRoot 'artifacts/apk/MyPet-2026-11-03-package-check.json') -Encoding utf8
 $report | ConvertTo-Json
}finally{$archive.Dispose()}
