param([switch]$AuditOnly,[ValidateSet('ZEKA123','ZEKA456','ZEKA Word','ZEKA COMP')][string[]]$Only,[ValidateSet('ZEKA123','ZEKA456','ZEKA Word','ZEKA COMP')][string[]]$ResumeCopiedProject)
$ErrorActionPreference='Stop'
$sourceParent='C:\Users\asus\Projects'
$destinationParent='F:\Projects'
$names=@('ZEKA123','ZEKA456','ZEKA Word','ZEKA COMP')
if($Only){$names=$Only}
$python='C:\Users\asus\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe'
$verifier=Join-Path $sourceParent 'ZEKA Word\scripts\verify-project-migration.py'
$reportRoot=Join-Path $destinationParent '.zeka-migration-20261103'
function Assert-ExactChild([string]$path,[string]$parent,[string]$leaf){
    $absolute=[IO.Path]::GetFullPath($path)
    $expected=[IO.Path]::Combine($parent,$leaf)
    if($absolute -cne $expected){throw "Unexpected migration path: $absolute"}
    if([IO.Path]::GetDirectoryName($absolute) -cne $parent){throw 'Path escaped approved parent'}
}
foreach($name in $names){Assert-ExactChild (Join-Path $sourceParent $name) $sourceParent $name;Assert-ExactChild (Join-Path $destinationParent $name) $destinationParent $name}
$volume=Get-Volume -DriveLetter F
if($volume.FileSystem -ne 'NTFS'){throw 'Destination must be NTFS to preserve project junctions'}
if($volume.SizeRemaining -lt 40GB){throw 'Destination free space below migration reserve'}
if(Test-Path -LiteralPath $destinationParent){
    $destinationItem=Get-Item -LiteralPath $destinationParent -Force
    if($destinationItem.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Destination parent may not be a link'}
}
$writers=@(Get-CimInstance Win32_Process | Where-Object {
    $p=$_
    $p.ProcessId -ne $PID -and $p.Name -match '^(node|python|pythonw|java|gradle|dotnet)(\.exe)?$' -and
    ($names | Where-Object {$p.CommandLine -and $p.CommandLine.Contains((Join-Path $sourceParent $_))})
} | Select-Object ProcessId,Name)
[pscustomobject]@{Audit=$true;Source=$sourceParent;Destination=$destinationParent;FileSystem=$volume.FileSystem;FreeGiB=[math]::Round($volume.SizeRemaining/1GB,2);PossibleWriters=$writers} | ConvertTo-Json -Depth 4
if($AuditOnly){exit 0}
if($writers.Count){throw 'Project runtime processes are still active; stop the listed processes before moving'}
if(-not(Test-Path -LiteralPath $destinationParent)){
    New-Item -ItemType Directory -Path $destinationParent | Out-Null
    $parentAcl=Get-Acl -LiteralPath $sourceParent
    $parentAcl.SetAccessRuleProtection($true,$true)
    Set-Acl -LiteralPath $destinationParent -AclObject $parentAcl
}
New-Item -ItemType Directory -Path $reportRoot -Force | Out-Null
foreach($name in $names){
    $source=Join-Path $sourceParent $name;$destination=Join-Path $destinationParent $name
    $backup=Join-Path $sourceParent ($name+'.migration-old-20261103')
    Assert-ExactChild $source $sourceParent $name
    Assert-ExactChild $destination $destinationParent $name
    Assert-ExactChild $backup $sourceParent ($name+'.migration-old-20261103')
    $item=Get-Item -LiteralPath $source -Force
    if($item.Attributes -band [IO.FileAttributes]::ReparsePoint){
        if($item.LinkType -eq 'Junction' -and [IO.Path]::GetFullPath($item.Target) -eq $destination){
            if(Test-Path -LiteralPath $backup){throw 'A retained migration backup requires review before resuming'}
            Write-Output "ALREADY MOVED: $name";continue
        };throw 'Unexpected source link'
    }
    if(Test-Path -LiteralPath $backup){throw 'Existing backup found; refuse overwrite'}
    if(Test-Path -LiteralPath $destination){
        $destinationItem=Get-Item -LiteralPath $destination -Force
        $previousLog=Join-Path $reportRoot ($name+'-robocopy.log')
        if($name -notin $ResumeCopiedProject -or -not(Test-Path -LiteralPath $previousLog) -or ($destinationItem.Attributes -band [IO.FileAttributes]::ReparsePoint)){throw 'Destination exists; refuse merge without an explicitly reviewed interrupted copy'}
    }
    Write-Output "COPY: $name"
    $log=Join-Path $reportRoot ($name+'-robocopy.log')
    & robocopy $source $destination /E /COPY:DATS /DCOPY:DAT /SJ /SL /R:1 /W:1 /MT:8 /NP /NFL /NDL "/LOG:$log"
    $copyExit=$LASTEXITCODE
    if($copyExit -ge 8){throw "Robocopy failed for $name (exit $copyExit); source retained"}
    Write-Output "VERIFY SHA256: $name"
    $report=Join-Path $reportRoot ($name+'-verified.json')
    & $python $verifier $source $destination --report $report
    if($LASTEXITCODE -ne 0){throw 'Verification failed; source retained'}
    Write-Output "CUTOVER: $name"
    Rename-Item -LiteralPath $source -NewName ([IO.Path]::GetFileName($backup))
    try{
        New-Item -ItemType Junction -Path $source -Value $destination | Out-Null
        $link=Get-Item -LiteralPath $source -Force
        if($link.LinkType -ne 'Junction' -or [IO.Path]::GetFullPath($link.Target) -ne $destination){throw 'Compatibility junction validation failed'}
        # Check original handles did not modify the retained directory after cutover.
        & $python $verifier $backup $destination --report (Join-Path $reportRoot ($name+'-cutover-verified.json'))
        if($LASTEXITCODE -ne 0){throw 'Post-cutover mismatch; retain both copies for review'}
    }catch{throw "Cutover needs review for $name; original retained at $backup. $($_.Exception.Message)"}
    Assert-ExactChild $backup $sourceParent ($name+'.migration-old-20261103')
    $backupItem=Get-Item -LiteralPath $backup -Force
    if($backupItem.Attributes -band [IO.FileAttributes]::ReparsePoint){throw 'Refuse recursive cleanup of reparse root'}
    Write-Output "REMOVE VERIFIED OLD COPY: $name"
    Remove-Item -LiteralPath $backup -Recurse -Force
    Write-Output "DONE: $name"
}
Get-PSDrive C,F | Select-Object Name,@{Name='FreeGiB';Expression={[math]::Round($_.Free/1GB,2)}} | ConvertTo-Json
