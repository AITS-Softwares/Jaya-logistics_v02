# Install from an administrator-controlled directory, in elevated PowerShell.
$ErrorActionPreference = 'Stop'
$principal = [Security.Principal.WindowsPrincipal]::new([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Run PowerShell as Administrator.' }
$root = 'C:\ProgramData\JayaFolderOTP'
$account = Get-LocalUser -Name 'JayaAdmin'
$expectedSid = 'S-1-5-21-4275919169-3457977409-912786251-1001'
if ($account.SID.Value -ne $expectedSid) { throw 'Account SID differs from the reviewed server account.' }
if (Get-LocalGroupMember -SID 'S-1-5-32-544' | Where-Object { $_.SID.Value -eq $expectedSid }) { throw 'JayaAdmin must be a standard account.' }
if (Test-Path -LiteralPath $root) { throw 'Installation directory exists. Do not overwrite an installed configuration.' }
if (Get-ScheduledTask -TaskName 'JayaFolderOTP*' -ErrorAction SilentlyContinue) { throw 'Existing OTP tasks found. Inspect them first.' }
foreach ($folder in @('E:\Jaya\Attachments','D:\Jaya\MongoDB\data','D:\Jaya\MongoDB\logs','E:\Jaya','D:\Jaya','D:\Jaya\MongoDB')) {
    $item = Get-Item -LiteralPath $folder -Force
    if (-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Expected ordinary attachment and database directories.' }
}
New-Item -ItemType Directory -Path $root | Out-Null
& icacls.exe $root /inheritance:r /grant:r '*S-1-5-18:(OI)(CI)F' '*S-1-5-32-544:(OI)(CI)F'
if ($LASTEXITCODE -ne 0) { throw 'Could not protect the installation directory.' }
# Root listing/traversal only; secrets and worker files inherit administrator/
# SYSTEM access, not the ordinary user's root-only read permission.
& icacls.exe $root /grant "*$($expectedSid):(RX)"
if ($LASTEXITCODE -ne 0) { throw 'Could not configure root traversal.' }
foreach ($name in @('Worker.ps1','Guard.ps1','Session.ps1','Client.ps1','Configure.ps1','Disable.ps1')) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $name) -Destination (Join-Path $root $name) -ErrorAction Stop
}
New-Item -ItemType Directory -Path "$root\Requests","$root\Responses" | Out-Null
& icacls.exe "$root\Client.ps1" /grant "*$($expectedSid):(RX)"
if ($LASTEXITCODE -ne 0) { throw 'Could not configure client access.' }
& icacls.exe "$root\Requests" /grant "*$($expectedSid):(OI)(CI)M"
if ($LASTEXITCODE -ne 0) { throw 'Could not configure request access.' }
& icacls.exe "$root\Responses" /grant "*$($expectedSid):(OI)(CI)RX"
if ($LASTEXITCODE -ne 0) { throw 'Could not configure response access.' }
foreach ($folder in @('E:\Jaya\Attachments','D:\Jaya\MongoDB\data','D:\Jaya\MongoDB\logs')) {
    & icacls.exe $folder /save (Join-Path $root ((Split-Path $folder -Leaf)+'-before.acl')) /T /Q
    if ($LASTEXITCODE -ne 0) { throw 'ACL backup failed. Installation stopped.' }
}
$exe = "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe"
$taskPrincipal = New-ScheduledTaskPrincipal -UserId 'SYSTEM' -LogonType ServiceAccount -RunLevel Highest
$action = New-ScheduledTaskAction -Execute $exe -Argument '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "C:\ProgramData\JayaFolderOTP\Worker.ps1"'
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 1) -MultipleInstances IgnoreNew -StartWhenAvailable
Register-ScheduledTask -TaskName 'JayaFolderOTP' -Action $action -Trigger (New-ScheduledTaskTrigger -AtStartup) -Principal $taskPrincipal -Settings $settings | Out-Null
$guardAction = New-ScheduledTaskAction -Execute $exe -Argument '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File "C:\ProgramData\JayaFolderOTP\Guard.ps1"'
$guardTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1)
Register-ScheduledTask -TaskName 'JayaFolderOTP-Guard' -Action $guardAction -Trigger $guardTrigger -Principal $taskPrincipal -Settings (New-ScheduledTaskSettingsSet -ExecutionTimeLimit (New-TimeSpan -Minutes 1) -StartWhenAvailable -MultipleInstances IgnoreNew) | Out-Null
$shortcut = Join-Path ([Environment]::GetFolderPath('CommonDesktopDirectory')) 'JAYA Folder Access.lnk'
$shell = New-Object -ComObject WScript.Shell
$link = $shell.CreateShortcut($shortcut)
$link.TargetPath = $exe
$link.Arguments = '-NoProfile -ExecutionPolicy Bypass -File "C:\ProgramData\JayaFolderOTP\Client.ps1"'
$link.Description = 'Request 30-minute read-only server folder access using email OTP'
$link.Save()
Write-Host 'Installed. Now configure the Gmail addresses and NEW app password.'
& "$root\Configure.ps1"
