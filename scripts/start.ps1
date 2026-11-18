param([int]$Port=4180)
$ErrorActionPreference='Stop'
$projectRoot=Split-Path -Parent $PSScriptRoot
$runtimePython='C:\Users\asus\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
if(-not(Test-Path -LiteralPath $runtimePython)){$runtimePython=(Get-Command python).Source}
Set-Location -LiteralPath $projectRoot
& $runtimePython backend/server.py --port $Port
