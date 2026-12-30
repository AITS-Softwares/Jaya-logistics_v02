$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Security
$root = 'C:\ProgramData\JayaFolderOTP'
. "$root\Session.ps1"
$sid = [Security.Principal.SecurityIdentifier]::new('S-1-5-21-4275919169-3457977409-912786251-1001')
$folders = @('E:\Jaya\Attachments','D:\Jaya\MongoDB\data','D:\Jaya\MongoDB\logs')
$browseFolders = @('E:\Jaya','D:\Jaya','D:\Jaya\MongoDB')
$script:lease = $null
$script:challenge = $null
$script:sendTimes = @()
$script:cooldown = [DateTime]::MinValue

function Write-Audit($event) {
    # No codes, passwords, document names or business data in this log.
    if ((Test-Path -LiteralPath "$root\audit.log") -and (Get-Item -LiteralPath "$root\audit.log").Length -gt 2MB) {
        Move-Item -LiteralPath "$root\audit.log" -Destination "$root\audit.previous.log" -Force
    }
    Add-Content -LiteralPath "$root\audit.log" -Value ((Get-Date).ToUniversalTime().ToString('o')+' '+$event)
}
function Check-Folder($path) {
    $item = Get-Item -LiteralPath $path -Force
    if (-not $item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Protected path is not an ordinary directory.' }
    $parent = $item.Parent
    while ($parent) {
        if ($parent.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Protected path has a linked parent.' }
        $parent = $parent.Parent
    }
}
function Revoke-Access {
    foreach ($folder in @($folders + $browseFolders)) {
        Check-Folder $folder
        $acl = Get-Acl -LiteralPath $folder
        $rules = @($acl.GetAccessRules($true,$false,[Security.Principal.SecurityIdentifier]) | Where-Object { $_.IdentityReference -eq $sid })
        foreach ($rule in $rules) { $acl.RemoveAccessRuleSpecific($rule) }
        if ($rules.Count) { Set-Acl -LiteralPath $folder -AclObject $acl }
    }
    $script:lease = $null
    Remove-Item -LiteralPath "$root\lease.json" -Force -ErrorAction SilentlyContinue
}
function Session-Token($sessionId) {
    $session = [JayaOtpSession]::Read([int]$sessionId)
    if ($session.User -ine 'JayaAdmin' -or $session.Domain -ine $env:COMPUTERNAME -or $session.LogonTime -le 0) { throw 'Sign in as JayaAdmin first.' }
    # Disconnected RDP sessions retain their logon time. A real sign-out or
    # reuse of the session ID invalidates this token.
    return [string]$session.LogonTime
}
function Get-CodeHash($salt,$code) {
    $sha = [Security.Cryptography.SHA256]::Create()
    try { return [Convert]::ToBase64String($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($salt+':'+$code))) }
    finally { $sha.Dispose() }
}
function Reply($id,$success,$message,$challengeId='') {
    @{ Id=$id; Success=$success; Message=$message; Challenge=$challengeId } | ConvertTo-Json -Compress |
        Set-Content -LiteralPath "$root\Responses\response.json" -Encoding UTF8
}
function Send-Code($code) {
    $config = Get-Content -LiteralPath "$root\config.json" -Raw | ConvertFrom-Json
    $bytes = [Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String($config.ProtectedPassword),$null,[Security.Cryptography.DataProtectionScope]::LocalMachine)
    $smtp = New-Object Net.Mail.SmtpClient('smtp.gmail.com',587)
    $mail = New-Object Net.Mail.MailMessage
    try {
        $smtp.EnableSsl = $true; $smtp.Timeout = 20000
        $smtp.Credentials = New-Object Net.NetworkCredential($config.Sender,[Text.Encoding]::UTF8.GetString($bytes))
        $mail.From = New-Object Net.Mail.MailAddress($config.Sender)
        $mail.To.Add($config.Recipient)
        $mail.Subject = 'JAYA server folder access code'
        $mail.Body = "Code: $code`r`nExpires in 5 minutes. Verifying grants JayaAdmin read-and-copy access for 30 minutes, ending earlier on Windows sign-out. Do not share this code."
        $smtp.Send($mail)
    } finally { [Array]::Clear($bytes,0,$bytes.Length); $smtp.Dispose(); $mail.Dispose() }
}

try {
    Revoke-Access
    Write-Audit 'Worker started; previous explicit access grants revoked.'
    while ($true) {
        # Expiry is checked before new requests, even when requests are invalid.
        if ($script:lease) {
            $valid = (Get-Date) -lt $script:lease.Until
            try { $valid = $valid -and ((Session-Token $script:lease.SessionId) -eq $script:lease.Token) } catch { $valid = $false }
            if (-not $valid) { Revoke-Access; Write-Audit 'Access revoked: expiry or sign-out.' }
        }
        $requestPath = "$root\Requests\request.json"
        if (Test-Path -LiteralPath $requestPath) {
            $request = $null
            try {
                $item = Get-Item -LiteralPath $requestPath -Force
                if (($item.Attributes -band [IO.FileAttributes]::ReparsePoint) -or $item.Length -gt 4096) { throw 'Invalid request.' }
                $request = Get-Content -LiteralPath $requestPath -Raw | ConvertFrom-Json
                Remove-Item -LiteralPath $requestPath -Force
                if ($request.Id -notmatch '^[a-f0-9]{32}$' -or $request.SessionId -notmatch '^\d{1,6}$') { throw 'Invalid request.' }
                $token = Session-Token $request.SessionId
                if ($request.Action -eq 'request') {
                    if ($script:lease) { Reply $request.Id $false ('Access already active until '+$script:lease.Until.ToString('HH:mm:ss')); continue }
                    $script:sendTimes = @($script:sendTimes | Where-Object { $_ -gt (Get-Date).AddMinutes(-15) })
                    if ($script:sendTimes.Count -ge 3 -or (Get-Date) -lt $script:cooldown) { throw 'Too many requests. Wait 15 minutes.' }
                    $script:sendTimes += Get-Date
                    $script:cooldown = (Get-Date).AddSeconds(60)
                    $random = New-Object byte[] 4
                    $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
                    try {
                        do { $rng.GetBytes($random); $number = [BitConverter]::ToUInt32($random,0) } while ($number -ge 4294000000)
                    } finally { $rng.Dispose() }
                    $code = ($number % 1000000).ToString('D6')
                    $challengeId = [Guid]::NewGuid().ToString('N')
                    $salt = [Guid]::NewGuid().ToString('N')
                    $script:challenge = $null
                    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
                    Send-Code $code
                    $script:challenge = @{ Id=$challengeId; Salt=$salt; Hash=(Get-CodeHash $salt $code); Until=(Get-Date).AddMinutes(5); Attempts=0; SessionId=$request.SessionId; Token=$token }
                    $code = $null
                    Reply $request.Id $true 'OTP sent to the registered email address.' $challengeId
                    Write-Audit 'OTP sent.'
                } elseif ($request.Action -eq 'verify') {
                    $c = $script:challenge
                    if (-not $c -or (Get-Date) -ge $c.Until -or $c.Attempts -ge 5 -or $request.Challenge -ne $c.Id -or $request.SessionId -ne $c.SessionId -or $token -ne $c.Token) { throw 'OTP expired or invalid. Request a new code.' }
                    $c.Attempts++
                    if ($request.Code -notmatch '^\d{6}$' -or (Get-CodeHash $c.Salt $request.Code) -ne $c.Hash) { throw 'Incorrect code. Maximum five attempts per OTP.' }
                    $script:challenge = $null
                    try {
                        # Publish the session-bound lease before applying its
                        # ACLs so the independent guard cannot revoke a grant
                        # halfway through inheritance propagation.
                        $script:lease = @{ Until=(Get-Date).AddMinutes(30); SessionId=$request.SessionId; Token=$token }
                        $script:lease | ConvertTo-Json | Set-Content -LiteralPath "$root\lease.tmp" -Encoding UTF8
                        Move-Item -LiteralPath "$root\lease.tmp" -Destination "$root\lease.json" -Force
                        foreach ($folder in @($browseFolders + $folders)) {
                            Check-Folder $folder
                            $acl = Get-Acl -LiteralPath $folder
                            # Parent navigation is THIS FOLDER ONLY. Never
                            # inherit a browse grant into unrelated files.
                            $inheritance = [Security.AccessControl.InheritanceFlags]::None
                            if ($folders -contains $folder) {
                                $inheritance = [Security.AccessControl.InheritanceFlags]::ContainerInherit -bor [Security.AccessControl.InheritanceFlags]::ObjectInherit
                            }
                            $rule = [Security.AccessControl.FileSystemAccessRule]::new($sid,[Security.AccessControl.FileSystemRights]::ReadAndExecute,$inheritance,[Security.AccessControl.PropagationFlags]::None,[Security.AccessControl.AccessControlType]::Allow)
                            $acl.AddAccessRule($rule); Set-Acl -LiteralPath $folder -AclObject $acl
                        }
                    } catch { Revoke-Access; throw 'Permission change failed. Contact the administrator.' }
                    Reply $request.Id $true ('Read-and-copy access enabled until '+$script:lease.Until.ToString('HH:mm:ss')+' or Windows sign-out.')
                    Write-Audit 'OTP verified; 30-minute read-only grant enabled.'
                } else { throw 'Invalid request action.' }
            } catch {
                Write-Audit 'Request rejected or delivery failed.'
                if ($request -and $request.Id -match '^[a-f0-9]{32}$') { Reply $request.Id $false 'Request failed. Check the code, wait before retrying, or ask the administrator to check email configuration.' }
                if (Test-Path -LiteralPath $requestPath) { Remove-Item -LiteralPath $requestPath -Force -ErrorAction SilentlyContinue }
            }
        }
        Start-Sleep -Seconds 2
    }
} finally { Revoke-Access }
