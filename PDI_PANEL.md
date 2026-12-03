# PDI Panel

Open `/admin/pdi-panel`. PDI is optional and never gates Vehicle Negotiation or changes order quantities/weights. Completed means all current material rows have inspection entries, independently of packing status or available quantity.

## Access

Company/Admin users have access through existing admin rules. For existing staff, open Permissions, select the user, enable **PDI Panel**, grant **view** and (for inspectors) **edit**, then save. Have the user sign in again to refresh their token/session. No staff permissions are granted automatically. PDI summaries on transaction screens require view access to an applicable transaction module and remain scoped to accessible source orders, company and operating company. Order reads use the existing branch scope plugin inside withBranchAccess.

## Behaviour

- The inspection list uses the Order Panel's compact table spacing and bounded scrolling layout, with all matching orders shown together. Search and PDI status filters cover all loaded orders; summary counts continue to cover all loaded orders.
- Approval and reapproval notify active staff with PDI view access through the existing inbox and Web Push queue, scoped to the order's company, operating company and branches. The notification identifies the approved/punched order and opens its PDI inspection directly. Existing device preferences still apply; inspection edits still require edit permission.
- Notifications also show live pending/in-progress inspections under **Action required**, including orders approved before approval alerts were introduced. These entries use the PDI list's current inspection rules and access scope, disappear on completion and reopen when materials change. Orders awaiting corrections or reopening appear under following stages. PDI is included in the panel filter when it has pending or waiting work.
- Each pack row has independent packing status and editable **Available Qty (MT)**, based on the order row's actual cargo weight. Fully Packed prefills that weight, Not Packed prefills zero, and manual edits are retained. Package counts remain reference information.
- Save changed rows only; untouched rows remain pending. Existing entries merge on the server. Available weight must be a finite number from zero to the actual order weight in MT. Shortfall and all PDI previews/summaries use MT. A missing actual weight must be corrected on the source order before inspection.
- Weight entry applies to every pack type, including nonuniform and loose cargo; package UOM and charged/volumetric weight do not determine available cargo weight. Previous inspection values require confirmation in MT and are retained in stored history; no automatic conversion of package counts is performed. Older clients must reload before saving.
- Current materials are compared to saved fingerprints. Changed products, quantities, SKU, pack details, route or weight require reinspection. Removed materials no longer count toward completion.
- Held/cancelled lanes cannot be edited. Ambiguous legacy materials without a route link cannot be edited when a lane is held/cancelled.
- Inspection edits record before/after history and identity/time. Revision conflicts return HTTP 409; reload before editing again.
- VNN list shows PDI per order, with expandable material details; shared Order Panel and VNN order detail views show the same latest summary.

## Verification

`npm run test:pdi` runs inspection rules/API coverage, actual-weight bounds and legacy-data handling, form weight prefills/shortfall and preview labels, list filtering, order approval handlers, live inspection tasks and notification recipient scope checks with mocked persistence.

`node scripts/test-pdi-panel.mjs` tests rules and API handlers with mocked persistence, including partial merge, independent status/quantity, completion, stale materials, invalid IDs/quantities, holds, cancellation, history, conflicts and permission denial.

`node scripts/test-cancelled-vnn-replacement.mjs` verifies the existing negotiation replacement flow.

Changed JSX files were compiled with Next SWC. Production build was attempted but failed with EPERM creating `.next/server/app/api/ppc/operatorMachineMappings/[id]` on Windows. Live browser/database persistence has not been verified.

Manual smoke check: use an approved open order, save one material, reload and confirm In Progress; finish remaining materials (including Not Packed) and confirm Completed; manually override quantity under any status; verify VNN still works with Pending PDI; confirm summaries; inspect history; check restricted staff and held/cancelled routes.
