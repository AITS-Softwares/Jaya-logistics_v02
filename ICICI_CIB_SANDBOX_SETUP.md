# ICICI CIB sandbox configuration

## UAT and production switches

Both environments default to local queues and disabled bank inquiry unless explicitly enabled. Set the active environment on each deployment and leave both switches off until the bank configuration has been verified:

```dotenv
# UAT server
ICICI_CIB_ENVIRONMENT=uat
ICICI_CIB_UAT_SUBMISSIONS_ENABLED=false
ICICI_CIB_UAT_INQUIRY_ENABLED=false
```

```dotenv
# Production server
ICICI_CIB_ENVIRONMENT=production
ICICI_CIB_PRODUCTION_SUBMISSIONS_ENABLED=false
ICICI_CIB_PRODUCTION_INQUIRY_ENABLED=false
```

The local workspace also uses the legacy submission pause:

```dotenv
ICICI_CIB_SKIP_QUEUE_API=true
```

Both Advance and Balance Payments still require Approved status, Approve permission, and an unused queue. Advance also retains its Purchase/Advance MEMO requirement. The final payable amount must be positive. Queue generation saves the queue locally and displays **Generated**; it sends no bank request, creates no bank reference, and does not mark the payment Paid. No extra UI action is required.

The legacy pause still blocks new submissions even when the environment's submission switch is on. It no longer disables an independently enabled status inquiry. A local queue has no bank status to refresh and will never be submitted automatically when submissions resume. Existing ICICI submissions, including uncertain ones, cannot be converted into locally generated queues. The legacy `ICICI_CIB_ENABLED` flag alone no longer enables either operation.

## ICICI configuration

The integration is server-side. Do not add credentials, private keys, or certificates to source control or client-side environment variables.

Set these values in the backend deployment environment (or local `.env.local` for local development):

```dotenv
ICICI_CIB_TRANSACTION_URL=https://apibankingonesandbox.icicibank.com/api/Corporate/CIB_SV/v1/Transaction
ICICI_CIB_INQUIRY_URL=https://apibankingonesandbox.icicibank.com/api/Corporate/CIB_SV/v1/TransactionInquiry
ICICI_CIB_NEFT_STATUS_URL=https://apibankingonesandbox.icicibank.com/api/v1/CIBNEFTStatus_SV
ICICI_CIB_AGGRID=
ICICI_CIB_AGGRNAME=
ICICI_CIB_CORPID=
ICICI_CIB_USERID=
ICICI_CIB_URN=
ICICI_CIB_DEBIT_ACCOUNT=
ICICI_CIB_TXNTYPE=RGS
ICICI_CIB_SERVICE_NAME=
ICICI_CIB_OAEP_HASH=SHA1
ICICI_CIB_BANK_CERTIFICATE_PEM=
ICICI_CIB_CLIENT_PRIVATE_KEY_PEM=
ICICI_CIB_CLIENT_PRIVATE_KEY_PASSPHRASE=
ICICI_CIB_EXTRA_HEADERS_JSON={}
ICICI_CIB_TIMEOUT_MS=20000
```

The PEM values may be supplied as multiline values or with `\n` line breaks. The client private key must match the public certificate registered with ICICI. If encrypted, configure its passphrase as a server-side secret. Only server-side variables are supported.

UAT accepts the existing unprefixed settings above or their `ICICI_CIB_UAT_*` equivalents. The documented sandbox host is the UAT default. For an approved dedicated UAT host, set `ICICI_CIB_UAT_ALLOWED_HOSTS` and the corresponding UAT URLs.

Production uses only `ICICI_CIB_PRODUCTION_*` endpoint and credential settings. Supply `ICICI_CIB_PRODUCTION_ALLOWED_HOSTS` as a comma-separated list of exact, bank-approved ICICI hostnames and explicitly configure the production URLs. The client requires HTTPS, restricts endpoints to allowed ICICI Bank hosts, and rejects the sandbox host for production. Records carry the environment used to submit them. Existing untagged ICICI records are treated as UAT because the former adapter could only send to the sandbox.

Before enabling either environment, have ICICI confirm the approved payment API flow, endpoints, service name, request format, headers, transaction type, credentials, certificates and IP allowlisting. The environment controls do not add the separate OTP flow or establish production acceptance.

For the documented Service Virtualization setup, the supplied ICICI guide lists sample CIB identifiers and test beneficiary accounts. Use those only when ICICI confirms they apply to the endpoint and encryption configuration being tested.

The queue action always submits with `WORKFLOW_REQD: "Y"`. It does not approve a payment in CIB. If the bank response is missing or ambiguous, the ERP records the transaction as uncertain and requires a status inquiry before another submission. Submitted payments cannot be edited, deleted, or approved in the ERP.

For NEFT (`RGS`), an accepted transaction response or transaction inquiry `SUCCESS` does not by itself mark the ERP payment completed. The ERP waits for the NEFT incremental-status response confirming beneficiary credit; pending RBI/processing states remain queued. Confirm the endpoint's exact response fields and terminal status wording with ICICI during UAT.
