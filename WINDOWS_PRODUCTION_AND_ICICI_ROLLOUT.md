# Windows production migration and ICICI rollout

Recorded: 17 December 2026. This is a forward plan, not a record of production deployment or bank approval. It complements the [actual Windows UAT setup guide](WINDOWS_UAT_DEPLOYMENT_GUIDE.md).

Production server correction: the user confirmed that the previously supplied production server was misidentified. Its address, operating system, resources, and existing hosting setup must not be used for deployment. Correct details are pending; UAT details remain unchanged. Production-specific sizing, compatibility, routing, and installation decisions must be reviewed after the correct server is identified.

## 1. Environment map

| Item | UAT | Planned Windows production |
| --- | --- | --- |
| Server | Development | Production |
| OS | Windows Server 2019 Standard | Pending correct server details |
| Resources | 8 vCPU / 64 GB RAM / 500 GB SSD | Pending correct server details |
| Internal address | `10.0.0.10` | Pending correct server details |
| RDP connection address | `165.99.253.26` | Pending correct server details |
| Browser endpoint | `http://10.0.0.10:8082`, VPN | `https://erp.jaya-groups.com` after cutover |
| Database | Separate Atlas UAT database, verify exact name | Existing live Atlas database |
| Banking | Disabled/local queue bypass currently | Disabled until live integration is accepted and authorized |

RDP addresses are not confirmed website addresses or bank-visible outbound IPs. Network administrators must verify static outbound addresses, inbound HTTPS routing, and any NAT/firewall configuration independently.

Current production remains on Ubuntu with Nginx and PM2. The supplied DNS lookup resolved `erp.jaya-groups.com` to `103.51.216.196`; verify live DNS again before scheduling cutover. No DNS change has been recorded.

## 2. Separate milestones

1. Windows UAT hosting: reported reachable and running automatically; finish acceptance checks.
2. Windows production hosting: reproduce the tested architecture, then switch traffic under a cutover plan.
3. ICICI onboarding and UAT: submit documents, receive bank access, resolve implementation differences, and validate the approved flow.
4. ICICI live activation: enable only after bank approval, validated live configuration, and explicit client authorization.
5. Self-managed MongoDB: a later project; do not combine it with this application migration.

The application can be deployed while ICICI remains disabled. If the client requires live banking at launch, hold production cutover until that requirement is satisfied. Local queue generation is not a bank submission or proof of payment.

## 3. Release acceptance before production

Complete the UAT guide's checklist. Record an exact accepted Git commit, runtime versions, dependency-install flags, build outcome, known defects, and test evidence. The initial Ubuntu baseline was `da2201d9c8f937fe4d21d161d65e86e96b6b7a47`; use the final accepted commit if it changes.

Required gates include transactional workflows, map/tracking compatibility, uploads, company/role separation, background processing, service recovery, and independent UAT/production data isolation. Merely loading the login page is insufficient.

Production resources and existing applications are not yet confirmed. Once identified, validate representative production workloads and disk headroom alongside any existing applications; UAT capacity is not evidence of production capacity.

## 4. Prepare Windows production without changing Ubuntu

Proposed folder/service names, to be confirmed during implementation:

```text
C:\Apps\Jaya-Production\
C:\Apps\Jaya-Production-Proxy\
C:\Apps\Jaya-Production-Service\
C:\Apps\Runtimes\node-v22.23.1-win-x64\
Windows service: JayaProduction
IIS site/pool: Jaya-Production
```

1. Inventory production IIS sites, pools, bindings, installed modules, listeners, existing services, and backups. Do not assume the development checks describe production.
2. Confirm a recovery snapshot/backup and take an IIS configuration backup before shared changes.
3. Install missing URL Rewrite/ARR modules in a maintenance window and retest existing sites. Reuse installed modules; do not reinstall unnecessarily.
4. Install the tested separate Node.js runtime without replacing other applications' runtime. Check security support before finalizing the runtime version.
5. Clone the deployment repository and check out the exact UAT-approved commit. Keep service and proxy configuration outside the source checkout.
6. Prepare production environment settings privately. Build for the actual production browser URL; do not copy a UAT build embedding UAT `NEXT_PUBLIC_*` values.
7. Confirm Atlas connectivity using the actual production outbound IP. Retain the live Atlas database and its required encryption secrets; a random replacement key would break existing encrypted records.
8. Select a free localhost backend port after inventory. Expose only the IIS frontend, not Node.js directly.
9. Configure a dedicated IIS site/pool and Windows service using the validated UAT pattern, with appropriate filesystem permissions and persistent upload paths.
10. Configure production hostname binding, HTTPS certificate/private key, certificate renewal, and HTTP-to-HTTPS behavior. Preserve the external host and forward the original HTTPS scheme correctly to Next.js using trusted IIS configuration. Validate redirects, authentication cookies, and callbacks before switching traffic.
11. Preflight the Windows application using isolated test configuration/data. Do not run a second live worker against production Atlas while Ubuntu's worker is active.

Domain certificates currently used by Nginx do not automatically appear in IIS. Either securely import an exportable certificate/private key in the format IIS needs or issue an appropriate new certificate. Retain working Ubuntu HTTPS during preparation.

## 5. Uploaded files and configuration

Git does not replace file migration. Ubuntu reported staged/untracked PDF/image uploads and a modified `yarn.lock`. Back up and inventory both application storage roots, including `uploads` and `public/uploads`, plus any additional storage found during application testing. Verify business-file counts/sizes or checksums and sample downloads.

Transfer environment files privately; review `.env`, `.env.local`, other production env files, and service/process overrides. Do not publish secrets in documentation. Maintain persistent uploaded files outside destructive release cleanup; ensure the application paths and service ACLs match their final location.

## 6. Production cutover

Before the window, record current DNS/gateway routes, DNS TTL, Ubuntu PM2/service startup configuration, tested backups, rollback criteria, and the accepted release. Obtain the client's agreed downtime window and traffic-switch approval.

During the window:

1. Pause new business writes on Ubuntu and stop/disable all old workers, cron jobs, and other writers for this application. Ensure they cannot automatically resume during the transition.
2. Complete a final incremental file sync from Ubuntu and validate it. Keep a database backup/recovery point appropriate to the cutover plan.
3. Configure the prepared Windows application with the live Atlas connection and production environment. Complete its production build if configuration changes require it.
4. Start the Windows service and validate HTTPS routing on the intended hostname using controlled pre-cutover routing, such as an administrator-managed hosts override or gateway test. Do not depend on public DNS having changed already.
5. Switch DNS and/or gateway routing so `erp.jaya-groups.com` reaches Windows. The correct destination depends on the hosting network; do not assume the RDP address is the destination.
6. Prevent old Ubuntu paths from accepting writes while DNS caches converge. Keep only the intended live worker set active.
7. Verify login, permissions, live database reads, an approved controlled write, uploads/downloads, scheduled jobs, and all existing Windows sites. Monitor logs and resource use.
8. Retain Ubuntu as a controlled rollback option until acceptance. Do not delete it or its files immediately.

Atlas stays in place, so this cutover does not require a database export/import. That does not remove the need for writer coordination, file synchronization, backups, or migration review.

## 7. Rollback

Agree on triggers such as widespread login failure, missing uploaded files, critical workflow errors, or an unrecoverable service issue.

If rolling back:

1. Pause writes and stop Windows Jaya workers first.
2. Inventory files created/changed on Windows after cutover and synchronize required data back before enabling Ubuntu writes.
3. Verify the retained Ubuntu release remains compatible with the current shared Atlas schema/data.
4. Restore traffic routing to Ubuntu and start exactly the intended Ubuntu application/worker set.
5. Validate business workflows and monitor both environments.

Do not blindly restore an old Atlas backup: that could discard valid new transactions. Application rollback does not automatically reverse database changes. Do not restore shared IIS globally just to roll back a Jaya release.

## 8. ICICI onboarding before credentials are available

No ICICI credentials are available yet. Hosting and document preparation can continue while submissions remain disabled. The supplied document folder is `D:\Work\jaya docs\CIB API Proposal (1) (5) (2) (1)\CIB API Proposal`.

| Required input | Owner / confirmation |
| --- | --- |
| Company, bank account, authorized signatories, contacts, onboarding identifiers | Client and bank relationship/onboarding team |
| Requested APIs, payment modes, business use cases, estimated volume/value | Client/business team with ICICI |
| UAT and production static outbound public IP lists | Network/hosting administrator; then ICICI allowlisting |
| UAT and production callback URLs, where applicable | Application/network teams and ICICI |
| Client-name CA-signed certificate with 4096-bit public key | Certificate administrator and ICICI acceptance |
| Bank public encryption certificate and exact API specification | ICICI implementation team |
| Hosting geography, disaster recovery, retention, security controls | Client/hosting/security owners |
| Registration, maker/checker and OTP policy, including any bypass | Client's authorized account owners and ICICI |

The application form requests UAT/production static IP lists and SSL-compliant HTTPS callback URLs and specifies a client-name CA-signed 4096-bit public-key certificate. The payment workbook describes allowlisting and exchanging public certificates. The current private HTTP/VPN URL is not a public HTTPS callback. Confirm applicability and the approved callback contract for the selected APIs; do not invent an endpoint just to fill the form.

Distinguish website TLS certificates, payload-encryption certificates, and any client-authentication certificate requirements with ICICI. Do not assume one generic website certificate satisfies every role. Keep private keys private; submit only bank-requested public material.

### Supplied source files

- `API H2H Application form_16Apr2026_V5.0.pdf`: customer/product application and technical requisition, especially page 2.
- `CIB_Payment_API_OTP_Updated_OTO_07-12-2024 (2).xlsx`: Introduction, Integration Approach & API Flow, OTP/transaction/status specifications, and Important notes.
- `API Policy checklist_V15.xlsx`: business, infrastructure/security, geography, continuity, data-protection, retention, and assessment fields. A blank checklist does not prove compliance; owners must provide truthful evidence.
- `Annexure C.xls`: integrator/API assessment and use-case details.
- `DMT Declaration Form-V-2.0 1.pdf`: declared payment purposes and authorized undertaking; client/signatories must review applicability and sign.

These are supplied onboarding documents, not proof of ICICI acceptance. Requirements and API choices must be confirmed with the assigned bank implementation team.

## 9. Resolve implementation differences before bank testing

The reviewed `src/lib/iciciCib.js` currently permits only the sandbox hostname and uses `CIB_SV` transaction/inquiry endpoints with a hybrid RSA/AES JSON envelope. The supplied OTP workbook describes registration/OTP operations and RSA/Base64 `text/plain` requests for its documented flow, with hybrid handling described for bank statement responses. Its Important notes describe an OTP-bypass option subject to confirmation.

Therefore, do not assume changing credentials or a URL makes the current implementation match the bank-approved product. Obtain the exact approved flow, endpoints, headers, padding/hash, payload format, certificates, request/response examples, and authorization model. Implement and test confirmed differences. Do not simply remove the sandbox-host restriction or bypass OTP/maker-checker validation.

The code review was of the local workspace; verify these findings against the final release selected on the servers before changing it.

## 10. ICICI UAT after onboarding

1. Configure credentials/certificates only on the server, outside Git and browser-exposed variables.
2. Confirm static outbound IP allowlisting and network access to the exact approved bank endpoints.
3. Validate certificate/key pairing and request/response encryption against bank examples.
4. Complete registration and OTP/maker-checker flows as approved. Do not infer that optional bypass is authorized.
5. Enable bank request mode deliberately. Current flags distinguish disabled integration from the local queue bypass; changing only one flag may not exercise the bank.
6. Test accepted, rejected, pending, duplicate, invalid-OTP where applicable, network-timeout, and uncertain-result scenarios. Use status inquiry/reconciliation before retrying a submission of unknown outcome.
7. Verify idempotency, permissions, audit evidence, accurate payment-state transitions, and absence of misleading Paid status on queue creation/acceptance alone.
8. Test HTTPS callbacks if used, including authentication and duplicate delivery behavior.
9. Complete ICICI/client sign-off and retain redacted test evidence.

## 11. Live bank activation

Requires bank-approved production endpoints and certificates, live IP allowlisting, confirmed account/authorization setup, application changes reviewed and tested, rollback/reconciliation procedures, and explicit client authorization to enable real transactions.

The existing sandbox hostname guard means production banking is not a connection-string-only configuration change. Keep live submissions disabled until the approved implementation is ready. Stage any initial live verification with the client and bank; do not automatically submit queued UAT or legacy local-only records.

## 12. Later MongoDB self-hosting

Retain Atlas for this rollout. A separate migration project must cover compatible MongoDB/Windows versions, backups/restores, indexes, authentication, encrypted data, capacity, and operations. This application uses transactions in many workflows, so a default standalone MongoDB deployment is not sufficient; plan and validate an appropriate replica-set deployment. Do not switch databases during the Windows application cutover.

## 13. Completion records

| Milestone | Status at documentation time |
| --- | --- |
| Windows UAT reachable through VPN | Reported working |
| Automatic Windows UAT service | Reported Running/Auto |
| Full UAT functional/recovery acceptance | Pending evidence |
| Approved bank onboarding submission | Pending |
| ICICI credentials / UAT certification | Not yet available / pending |
| Windows production preparation | Planned |
| Client-approved production cutover | Pending |
| Live ICICI activation | Pending |

Update the guides with actual acceptance results and production-specific choices as work completes. Do not mark planned work as verified or include secret values.
