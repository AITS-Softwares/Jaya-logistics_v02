# Independent one-minute cleanup if the main worker is stopped or crashes.
$ErrorActionPreference = 'Stop'
$root = 'C:\ProgramData\JayaFolderOTP'
. "$root\Session.ps1"
$valid = $false
try {
    $lease = Get-Content -LiteralPath "$root\lease.json" -Raw | ConvertFrom-Json
    $session = [JayaOtpSession]::Read([int]$lease.SessionId)
    $valid = (Get-Date) -lt [DateTime]$lease.Until -and $session.User -ieq 'JayaAdmin' -and
        $session.Domain -ieq $env:COMPUTERNAME -and [string]$session.LogonTime -eq $lease.Token
} catch {}
if (-not $valid) {
    $sid = [Security.Principal.SecurityIdentifier]::new('S-1-5-21-4275919169-3457977409-912786251-1001')
    foreach ($folder in @('E:\Jaya\Attachments','D:\Jaya\MongoDB\data','D:\Jaya\MongoDB\logs','E:\Jaya','D:\Jaya','D:\Jaya\MongoDB')) {
        $item = Get-Item -LiteralPath $folder -Force
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected linked protected folder.' }
        $acl = Get-Acl -LiteralPath $folder
        $rules = @($acl.GetAccessRules($true,$false,[Security.Principal.SecurityIdentifier]) | Where-Object { $_.IdentityReference -eq $sid })
        foreach ($rule in $rules) { $acl.RemoveAccessRuleSpecific($rule) }
        if ($rules.Count) { Set-Acl -LiteralPath $folder -AclObject $acl }
    }
}
