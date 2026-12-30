# Run only as Administrator on the server. Never put an app password in this file.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$root = 'C:\ProgramData\JayaFolderOTP'
if (-not (Test-Path -LiteralPath "$root\Worker.ps1")) { throw 'Run Install.ps1 first.' }
$existing = $null
if (Test-Path -LiteralPath "$root\config.json") { $existing = Get-Content -LiteralPath "$root\config.json" -Raw | ConvertFrom-Json }
$sender = Read-Host 'Sender Gmail address [it.jayagroup@gmail.com]'
if (-not $sender) { $sender = 'it.jayagroup@gmail.com' }
$recipient = Read-Host 'OTP recipient [anurajsingh2132@gmail.com]'
if (-not $recipient) { $recipient = 'anurajsingh2132@gmail.com' }
foreach ($address in @($sender,$recipient)) {
    $parsed = New-Object System.Net.Mail.MailAddress($address)
    if ($parsed.Address -ne $address) { throw 'Enter an email address without a display name.' }
}
if ($sender -notmatch '@gmail\.com$') { throw 'This package is configured for Gmail SMTP.' }
$secret = Read-Host 'Enter NEW Gmail app password (hidden); leave blank to retain the current one' -AsSecureString
if ($secret.Length -eq 0) {
    if (-not $existing -or $existing.Sender -ne $sender) { throw 'An app password is required for the sending account.' }
    $protected = $existing.ProtectedPassword
} else {
    $plain = [System.Net.NetworkCredential]::new('', $secret).Password.Replace(' ','')
    $bytes = [Text.Encoding]::UTF8.GetBytes($plain)
    try { $protected = [Convert]::ToBase64String([Security.Cryptography.ProtectedData]::Protect($bytes,$null,[Security.Cryptography.DataProtectionScope]::LocalMachine)) }
    finally { [Array]::Clear($bytes,0,$bytes.Length); $plain = $null }
}
# Stopping and restarting the worker revokes any current access window.
Stop-ScheduledTask -TaskName 'JayaFolderOTP' -ErrorAction SilentlyContinue
[ordered]@{ Sender=$sender; Recipient=$recipient; ProtectedPassword=$protected } |
    ConvertTo-Json | Set-Content -LiteralPath "$root\config.json" -Encoding UTF8
Start-ScheduledTask -TaskName 'JayaFolderOTP'
Write-Host 'Configuration saved. The worker will revoke previous grants on startup.'
