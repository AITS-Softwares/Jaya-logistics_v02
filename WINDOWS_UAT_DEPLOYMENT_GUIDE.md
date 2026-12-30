# Jaya Windows UAT deployment guide

Recorded: 17 December 2026. This guide captures the setup reported in this session. Commands are run on the development Windows server unless another machine is specified. Installation and service creation are one-time steps; do not repeat them on an already configured server.

## 1. Recorded environment and verification status

| Item | Development / UAT |
| --- | --- |
| Operating system | Windows Server 2019 Standard |
| Resources | 8 vCPU, 64 GB RAM, 500 GB SSD |
| Internal address | `10.0.0.10` |
| RDP connection address | `165.99.253.26` — not yet confirmed as the website or outbound address |
| Browser access | `http://10.0.0.10:8082` through VPN |
| IIS site and application pool | `Jaya-UAT` |
| Node.js backend | `127.0.0.1:3001` |
| Windows service | `JayaUAT`, Automatic, `NT AUTHORITY\LocalService` |
| Node.js / npm | Portable Node.js `22.23.1`, npm `10.9.8` |
| Git remote / branch | `backup` / `main` |
| Initial release commit | `da2201d9c8f937fe4d21d161d65e86e96b6b7a47` |
| Database | MongoDB Atlas; operator reported changing the URI for UAT |

Reported working: IIS modules installed; existing development sites remained running; Jaya site started; service reported Running/Automatic; access through VPN worked for another user after the firewall rule changed.

Not yet demonstrated in this session: full functional acceptance, independent verification of database isolation, controlled service restart and reboot recovery, HTTPS, ICICI connectivity, performance acceptance, and production cutover. The exact UAT database name has not been recorded.

```text
VPN browser -> 10.0.0.10:8082 -> IIS -> 127.0.0.1:3001 -> Next.js
Windows service -> scripts/start-production.mjs -> web process + worker
```

No UAT domain was approved. HTTP access over VPN is the current arrangement; it is not a public HTTPS callback endpoint.

## 2. Folder layout

```text
C:\Apps\Jaya-UAT\           Source, .env files, .next, uploads
C:\Apps\Jaya-UAT-Proxy\     IIS web.config only
C:\Apps\Jaya-UAT-Service\   WinSW executable, XML, logs
C:\Apps\Runtimes\          Portable Node.js
```

The IIS physical root is the proxy folder. It does not need the application source or environment files. Service configuration stays outside the Git checkout.

## 3. Pre-installation checks and backup

Use Administrator PowerShell for IIS, firewall, permissions, and service commands. Existing .NET/MSSQL sites do not require the Node.js proxy arrangement. URL Rewrite and ARR are shared IIS extensions; installation can interrupt shared IIS services. Coordinate a maintenance window and server recovery backup.

Read-only inventory, one command per line:

```powershell
Import-Module WebAdministration; Get-Website | Select-Object Name,State,ApplicationPool,PhysicalPath | Format-Table -AutoSize
Get-ChildItem IIS:\AppPools | Select-Object Name,State,managedRuntimeVersion,managedPipelineMode,enable32BitAppOnWin64 | Format-Table -AutoSize
Get-WebBinding | Select-Object protocol,bindingInformation
```

Original baseline: seven started sites; `p2passetmanagemts` already stopped. Do not start that site as part of Jaya setup.

Create an IIS configuration backup before shared configuration changes:

```powershell
& "$env:windir\System32\inetsrv\appcmd.exe" add backup "Before-Jaya-Proxy-$(Get-Date -Format yyyyMMdd-HHmmss)"
& "$env:windir\System32\inetsrv\appcmd.exe" list backup
```

Confirmed backup: `Before-Jaya-Proxy-20261217-131257` under `%windir%\System32\inetsrv\backup`. This covers IIS configuration, not application files, certificates/private keys, or databases. A full server recovery plan is separate. Restoring global IIS configuration can affect all hosted sites and is an administrator-coordinated recovery action.

## 4. IIS module installation — already completed

On a new server, install the x64 packages in order:

1. [Microsoft URL Rewrite 2.1](https://www.iis.net/downloads/microsoft/url-rewrite), English x64.
2. [Microsoft ARR 3.0](https://www.iis.net/downloads/microsoft/application-request-routing), x64.

Review installer results and restart requests; do not unexpectedly restart a shared server. Check existing sites after installation, before adding Jaya routing.

```powershell
Import-Module WebAdministration; Get-WebGlobalModule | Where-Object { $_.Name -match 'Rewrite|ApplicationRequestRouting' } | Select-Object Name
```

Expected and reported: `RewriteModule` and `ApplicationRequestRouting`. No manual restart was reported as necessary. No global `iisreset` is part of this runbook.

## 5. Source checkout — already completed

Repository: `https://github.com/AITS-Softwares/Jaya-logistics_v02.git`.

```powershell
New-Item -ItemType Directory -Path "C:\Apps" -Force
git clone --origin backup --branch main https://github.com/AITS-Softwares/Jaya-logistics_v02.git "C:\Apps\Jaya-UAT"
git -C "C:\Apps\Jaya-UAT" checkout --detach da2201d9c8f937fe4d21d161d65e86e96b6b7a47
git -C "C:\Apps\Jaya-UAT" log -1 --format="%H %s"
```

Detached HEAD is intentional: the environment uses an explicit release commit. Do not use an unreviewed `git pull` to change a pinned deployment.

Ubuntu's working tree also contained staged/untracked uploaded documents and a modified `yarn.lock`. The shown lockfile changes substituted Linux native packages for Windows packages; the supplied diff was an excerpt. Git alone does not transfer all uploaded business files.

## 6. Portable Node.js — already completed

Use the [official Node.js 22.23.1 archive](https://nodejs.org/en/download/archive/v22.23.1), Windows x64 ZIP, extracted to:

```text
C:\Apps\Runtimes\node-v22.23.1-win-x64
```

This matches the reported Ubuntu version. It does not replace the server's existing Node.js 26 installation. Review supported security updates before the later production release; test any runtime change in UAT.

In each build terminal:

```powershell
Set-Location "C:\Apps\Jaya-UAT"
$env:Path = "C:\Apps\Runtimes\node-v22.23.1-win-x64;" + $env:Path
node --version; npm.cmd --version
```

Expected: `v22.23.1` / `10.9.8`. The PATH change applies only to this terminal. WinSW uses an absolute executable path.

## 7. Environment and database preparation

Ubuntu's `.env` and `.env.local` were not committed. Transfer them privately, retain originals outside the checkout, and edit Windows copies before launch. Do not commit secrets or paste file contents into logs/chat.

For this setup the application reads both files; matching values in `.env.local` override `.env`, and already-set process variables can override file values. Review all environment files and service environment settings for conflicts.

Required checks:

- `MONGODB_URI` must explicitly select the designated UAT database. Prefer a database user restricted to that database. Record the database name separately without credentials.
- Remove the malformed trailing quote and the duplicate URI-only line found in the supplied configuration. Use either no surrounding quotes or a matching pair.
- Confirm Atlas access for the server's actual outbound public IP. An RDP address is not proof of that IP.
- Review email, Frappe, WhatsApp, cloud storage, web push, and other external destinations. A different database does not isolate external side effects.
- Review integration credentials, recipients, subscriptions, and pending jobs stored in copied database records before starting the worker.
- Use a separate strong UAT authentication secret. Copied encrypted records require a deliberate re-encryption/reconfiguration plan before changing their encryption keys.
- Credentials were disclosed during setup. Coordinate rotation and dependent application updates without including values in this guide.

Current banking posture:

```dotenv
ICICI_CIB_ENABLED=false
ICICI_CIB_SKIP_QUEUE_API=true
EWAYBILL_GENERATION_ENABLED=false
```

The reviewed ICICI helper checks `ICICI_CIB_ENABLED`; the variable was not originally in the pasted files. The skip setting generates local queues rather than demonstrating a bank submission. It is not evidence of payment completion.

`NEXT_PUBLIC_BASE_URL` was not originally supplied. The reviewed local source references it, but its use in the pinned server checkout should be verified. If configured, use `http://10.0.0.10:8082`. If `NEXTAUTH_URL` is used, give it the same browser-facing address. Neither should point at internal backend port 3001. Set browser-facing build variables before building; changes to `NEXT_PUBLIC_*` values require a new build.

## 8. Dependencies and build

Plain `npm.cmd ci` failed because React Leaflet 5 requires React 19 while this project uses React 18.3.1. The reported successful installation used:

```powershell
npm.cmd ci --legacy-peer-deps
```

This bypasses peer enforcement; it does not resolve runtime compatibility. Map/tracking acceptance is mandatory before promotion. Preserve the committed lockfile and record this flag in future builds. See [npm ci documentation](https://docs.npmjs.com/cli/v10/commands/npm-ci/).

```powershell
git diff --stat -- package.json package-lock.json yarn.lock
npm.cmd run build
$LASTEXITCODE
```

Read `$LASTEXITCODE` immediately after the build; zero means success. Stop on build failure. Do not delete lockfiles, upgrade React/npm, or run `npm audit fix` as an incidental deployment action. Do not copy Linux `node_modules` or `.next` into Windows.

## 9. Foreground backend test

Confirm `scripts/start-production.mjs` exists in the selected release. Run from the application directory after environment isolation checks:

```powershell
Test-Path "C:\Apps\Jaya-UAT\scripts\start-production.mjs"
node scripts/start-production.mjs -H 127.0.0.1 -p 3001
```

Keep the terminal open. Test `http://127.0.0.1:3001` inside RDP and inspect database/startup logs. This supervisor starts the web process and worker together. Do not launch a second worker.

## 10. IIS proxy and site

Confirm no conflicting listeners or IIS bindings before first creation:

```powershell
Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 3001,8082 } | Select-Object LocalAddress,LocalPort,OwningProcess
Import-Module WebAdministration; Get-WebBinding | Where-Object { $_.bindingInformation -match ':8082:' } | Select-Object protocol,bindingInformation
```

The foreground backend is expected to occupy 3001 if already started. Never stop an unidentified process to free a port.

Create `C:\Apps\Jaya-UAT-Proxy\web.config`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <httpErrors existingResponse="PassThrough" />
    <rewrite>
      <rules>
        <rule name="Jaya UAT Proxy" stopProcessing="true">
          <match url="(.*)" />
          <action type="Rewrite" url="http://127.0.0.1:3001/{R:1}" appendQueryString="true" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

One-time setup commands, stopping on errors:

```powershell
New-Item -ItemType Directory -Path "C:\Apps\Jaya-UAT-Proxy" -Force
& "$env:windir\System32\inetsrv\appcmd.exe" set config -section:system.webServer/proxy /enabled:true /preserveHostHeader:true /commit:apphost
Import-Module WebAdministration
New-WebAppPool -Name "Jaya-UAT"
Set-ItemProperty -Path "IIS:\AppPools\Jaya-UAT" -Name managedRuntimeVersion -Value ""
icacls.exe "C:\Apps\Jaya-UAT-Proxy" /grant "IIS AppPool\Jaya-UAT:(OI)(CI)(RX)"
New-Website -Name "Jaya-UAT" -PhysicalPath "C:\Apps\Jaya-UAT-Proxy" -IPAddress "10.0.0.10" -Port 8082 -ApplicationPool "Jaya-UAT"
```

Create the folder before saving its config. Existing pool/site names mean inspect and reuse the intended resources; do not blindly recreate or delete them. ARR capability/host preservation is server-level; the rewrite rule belongs only to the Jaya site. See [Microsoft reverse proxy instructions](https://learn.microsoft.com/en-us/iis/extensions/url-rewrite-module/reverse-proxy-with-url-rewrite-v2-and-application-request-routing).

```powershell
Get-Website -Name "Jaya-UAT" | Select-Object Name,State,PhysicalPath
Get-WebBinding -Name "Jaya-UAT" | Select-Object protocol,bindingInformation
```

Confirmed: Started; `http 10.0.0.10:8082:`. A Started application pool alone does not create a website.

## 11. Firewall — actual troubleshooting and final setting

The initial rule allowed only one VPN client. Another user could ping the server but could not establish TCP 8082. IIS listened on 8082 and Node.js on localhost 3001. Allowing the first client's source IP resolved access; broadening the source to Any resolved access for another VPN user.

Existing rule name: `Jaya-UAT-8082-VPN-Test`.

Recorded final update:

```powershell
Set-NetFirewallRule -Name "Jaya-UAT-8082-VPN-Test" -RemoteAddress Any
Get-NetFirewallRule -Name "Jaya-UAT-8082-VPN-Test" | Get-NetFirewallAddressFilter | Select-Object RemoteAddress
```

For a fresh server only, the equivalent rule is:

```powershell
New-NetFirewallRule -Name "Jaya-UAT-8082-VPN-Test" -DisplayName "Jaya UAT 8082 - VPN test" -Direction Inbound -Action Allow -Protocol TCP -LocalAddress 10.0.0.10 -LocalPort 8082 -RemoteAddress Any -Profile Any
```

`Any` is the user's selected current setting, not a VPN-only restriction. It permits any source that can route to this address/port; public exposure depends on upstream networking. The name is historical and does not describe the current source scope. A network-approved VPN CIDR can replace Any later; no VPN CIDR was confirmed. Do not expose backend 3001.

From a tester's computer, VPN connected:

```powershell
Test-NetConnection 10.0.0.10 -Port 8082
```

## 12. Windows service — confirmed running

Download `WinSW-x64.exe` from the [official WinSW 2.12.0 release](https://github.com/winsw/winsw/releases/tag/v2.12.0), rename it to `C:\Apps\Jaya-UAT-Service\Jaya-UAT.exe`, and create adjacent `Jaya-UAT.xml`:

```xml
<service>
  <id>JayaUAT</id>
  <name>Jaya UAT</name>
  <description>Jaya UAT website and background worker</description>
  <executable>C:\Apps\Runtimes\node-v22.23.1-win-x64\node.exe</executable>
  <arguments>scripts/start-production.mjs -H 127.0.0.1 -p 3001</arguments>
  <workingdirectory>C:\Apps\Jaya-UAT</workingdirectory>
  <env name="NODE_ENV" value="production" />
  <startmode>Automatic</startmode>
  <onfailure action="restart" delay="10 sec" />
  <stoptimeout>20 sec</stoptimeout>
  <stopparentprocessfirst>true</stopparentprocessfirst>
  <serviceaccount><domain>NT AUTHORITY</domain><user>LocalService</user></serviceaccount>
  <logpath>C:\Apps\Jaya-UAT-Service\logs</logpath>
  <log mode="roll" />
</service>
```

Use the documented [WinSW configuration](https://github.com/winsw/winsw/blob/v2.12.0/doc/xmlConfigFile.md). Keep the wrapper/XML filenames identical apart from extension. Create the service/log/upload directories before installation.

Permissions applied using LocalService's language-independent SID:

```powershell
New-Item -ItemType Directory -Path "C:\Apps\Jaya-UAT-Service\logs","C:\Apps\Jaya-UAT\uploads","C:\Apps\Jaya-UAT\public\uploads" -Force
icacls.exe "C:\Apps\Runtimes\node-v22.23.1-win-x64" /grant "*S-1-5-19:(OI)(CI)(RX)"
icacls.exe "C:\Apps\Jaya-UAT" /grant "*S-1-5-19:(OI)(CI)(RX)"
icacls.exe "C:\Apps\Jaya-UAT\.next" /grant "*S-1-5-19:(OI)(CI)(M)"
icacls.exe "C:\Apps\Jaya-UAT\uploads" /grant "*S-1-5-19:(OI)(CI)(M)"
icacls.exe "C:\Apps\Jaya-UAT\public\uploads" /grant "*S-1-5-19:(OI)(CI)(M)"
icacls.exe "C:\Apps\Jaya-UAT-Service" /grant "*S-1-5-19:(OI)(CI)(RX)"
icacls.exe "C:\Apps\Jaya-UAT-Service\logs" /grant "*S-1-5-19:(OI)(CI)(M)"
```

RX = read/execute; M = modify. Reapply `.next` modify permission if a rebuild/replacement removes it. Grant any additional writable storage paths individually as discovered. Review secret-file ACLs and consider a dedicated service identity when hardening production.

Stop the manual supervisor with Ctrl+C and verify 3001 is free before first service start. Then:

```powershell
& "C:\Apps\Jaya-UAT-Service\Jaya-UAT.exe" install
& "C:\Apps\Jaya-UAT-Service\Jaya-UAT.exe" start
Get-CimInstance Win32_Service -Filter "Name='JayaUAT'" | Select-Object Name,State,StartMode,StartName
```

Reported result: `JayaUAT Running Auto NT AUTHORITY\LocalService`. Do not repeat `install` for an existing service.

## 13. Acceptance checklist

- [ ] Confirm and record the UAT database name/user restrictions without secrets.
- [ ] Verify test writes do not change production records.
- [ ] Review copied external integration settings, notification queues, and subscriptions.
- [ ] Test login/logout, role/company/branch restrictions, and session behavior.
- [ ] Test orders, approvals, invoices, test payments, cancellations, and numbering.
- [ ] Test maps/tracking because the peer-dependency mismatch remains unresolved.
- [ ] Test uploads, downloads, PDFs, and persistence after service restart.
- [ ] Verify no unintended real messages, bank submissions, or accounting writes.
- [ ] Close the old terminal, disconnect RDP, and retest through VPN.
- [ ] Test a controlled Jaya-only service restart.
- [ ] Coordinate reboot recovery testing; do not reboot shared hosting unexpectedly.
- [ ] Recheck existing IIS sites and record issues.
- [ ] Record HTTPS/certificate and bank callback requirements before ICICI acceptance.

If HTTP prevents secure-cookie login, service workers, or web push, configure an approved HTTPS endpoint; do not weaken production security. These browser features are not fully validated by an HTTP/VPN page-load test.

## 14. Operations and future UAT releases

```powershell
Get-Service JayaUAT
Get-ChildItem "C:\Apps\Jaya-UAT-Service\logs" | Select-Object Name,Length,LastWriteTime
Restart-Service JayaUAT
```

Restart only during an agreed UAT interruption. Do not restart shared IIS for ordinary Jaya releases.

Release procedure:

1. Record the current commit and preserve the working release/build, environment configuration, and uploads with protected backups outside the checkout. Check available disk space.
2. Fetch `backup`, select an explicit candidate commit, and inspect local changes. Do not reset or clean away business files.
3. Prefer preparing/building the candidate in a separate release directory. The current fixed-directory arrangement otherwise requires stopping Jaya before replacing `.next` or dependencies; plan downtime accordingly.
4. Set the Node.js 22 session PATH, install with `npm.cmd ci --legacy-peer-deps`, and build with the intended UAT environment. Stop on failure.
5. Verify permissions, start the Jaya service, test, and record the accepted commit and environment settings without secrets.
6. On failure, stop only Jaya and restore the preserved matching code, dependencies, build, and configuration. Rebuilding an older commit may be necessary if no matching build was retained. Preserve uploads; do not automatically restore the database and discard newer records.

An application rollback does not undo database schema/data changes. Review any release migrations separately. Production uses the same accepted commit, but needs a production-specific build if browser-facing build variables differ.

## 15. Next phase

See [Windows production migration and ICICI rollout](WINDOWS_PRODUCTION_AND_ICICI_ROLLOUT.md). Windows hosting completion and ICICI bank acceptance are separate milestones. MongoDB self-hosting is deferred; the application migration retains Atlas.
