$ErrorActionPreference = 'Stop'
$root = 'C:\ProgramData\JayaFolderOTP'
function Invoke-OtpRequest($action,$challenge,$code) {
    $id = [Guid]::NewGuid().ToString('N')
    $request = @{ Id=$id; Action=$action; SessionId=[Diagnostics.Process]::GetCurrentProcess().SessionId; Challenge=$challenge; Code=$code }
    $temporary = "$root\Requests\$id.tmp"
    $request | ConvertTo-Json -Compress | Set-Content -LiteralPath $temporary -Encoding UTF8
    Move-Item -LiteralPath $temporary -Destination "$root\Requests\request.json" -Force
    $until = (Get-Date).AddSeconds(45)
    while ((Get-Date) -lt $until) {
        try {
            $response = Get-Content -LiteralPath "$root\Responses\response.json" -Raw | ConvertFrom-Json
            if ($response.Id -eq $id) { return $response }
        } catch {}
        Start-Sleep -Milliseconds 500
    }
    throw 'No response from the OTP worker. Contact the server administrator.'
}
try {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent().User.Value
    if ($identity -ne 'S-1-5-21-4275919169-3457977409-912786251-1001') { throw 'Use the JayaAdmin Windows account.' }
    $response = Invoke-OtpRequest 'request' '' ''
    Write-Host $response.Message
    if (-not $response.Success -or -not $response.Challenge) { return }
    $secureCode = Read-Host 'Enter the six-digit code from email' -AsSecureString
    $code = [System.Net.NetworkCredential]::new('', $secureCode).Password
    $response = Invoke-OtpRequest 'verify' $response.Challenge $code
    $code = $null
    Write-Host $response.Message
} catch { Write-Host $_.Exception.Message -ForegroundColor Red }
finally { Read-Host 'Press Enter to close' | Out-Null }
