# Run as Administrator: revoke temporary access, then stop both OTP tasks.
$ErrorActionPreference = 'Stop'
$root = 'C:\ProgramData\JayaFolderOTP'
Stop-ScheduledTask -TaskName 'JayaFolderOTP' -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "$root\lease.json" -Force -ErrorAction SilentlyContinue
& "$root\Guard.ps1"
Stop-ScheduledTask -TaskName 'JayaFolderOTP-Guard' -ErrorAction SilentlyContinue
Disable-ScheduledTask -TaskName 'JayaFolderOTP' | Out-Null
Disable-ScheduledTask -TaskName 'JayaFolderOTP-Guard' | Out-Null
Write-Host 'Temporary grants revoked; OTP tasks disabled. Service-account permissions were retained.'
