$ErrorActionPreference = 'Stop'
$principal = [Security.Principal.WindowsPrincipal]::new([Security.Principal.WindowsIdentity]::GetCurrent())
if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) { throw 'Run PowerShell as Administrator.' }
$root = 'C:\ProgramData\JayaFolderOTP'
if (-not (Test-Path -LiteralPath "$root\config.json")) { throw 'Existing configured installation not found. Do not run Install.ps1 over an existing installation.' }
$account = Get-LocalUser -Name 'JayaAdmin'
if ($account.SID.Value -ne 'S-1-5-21-4275919169-3457977409-912786251-1001') { throw 'Unexpected Windows account SID.' }
foreach ($folder in @('E:\Jaya','D:\Jaya','D:\Jaya\MongoDB')) {
    $item = Get-Item -LiteralPath $folder -Force
    if (-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Unexpected parent folder or junction.' }
}
foreach ($file in @('Worker.ps1','Guard.ps1')) {
    if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $file))) { throw 'Updated source files are missing.' }
}
$backup = Join-Path $root ('Before-Browsing-'+(Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backup | Out-Null
Copy-Item -LiteralPath "$root\Worker.ps1","$root\Guard.ps1" -Destination $backup
# Revoke the existing window before updating. The email config stays in place.
& "$root\Disable.ps1"
try {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Worker.ps1') -Destination "$root\Worker.ps1" -Force
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Guard.ps1') -Destination "$root\Guard.ps1" -Force
    Enable-ScheduledTask -TaskName 'JayaFolderOTP-Guard' | Out-Null
    Enable-ScheduledTask -TaskName 'JayaFolderOTP' | Out-Null
    Start-ScheduledTask -TaskName 'JayaFolderOTP'
    Write-Host 'Updated. Email settings retained. Request a NEW OTP to enable temporary parent-folder browsing.'
} catch {
    Write-Host "Update failed; OTP access is disabled. Backups are in $backup" -ForegroundColor Red
    throw
}
