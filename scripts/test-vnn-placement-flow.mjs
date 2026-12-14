import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { makeHarness } from './workflow-role-harness.mjs';
import { isVnnPlacementEditable, vnnPlacementInputError } from '../src/lib/vnn-placement.mjs';
import { parseVnnFixedRate } from '../src/lib/vnnPart3.mjs';

const h = makeHarness();
const { hasVnnPlacementUsage } = h.compile('src/lib/vnnPlacementUsage.js', ['hasVnnPlacementUsage']);
const root = h.fixtures.vnn;
const models = ['PricingPanel', 'LoadingPanel', 'PurchasePanel', 'ConsignmentNote'];
for (const model of models) h.tables[model] = [];
assert.equal(await hasVnnPlacementUsage(root, h.admin), false);
const links = [
  ['PricingPanel', { orders: [{ vehicleNegotiationId: root._id }] }],
  ['PricingPanel', { orders: [{ vnnNumber: root.vnnNo }] }],
  ['PricingPanel', { vnnNo: root.vnnNo }],
  ['LoadingPanel', { vehicleNegotiationNo: root.vnnNo }],
  ['PurchasePanel', { vnnNo: root.vnnNo }],
  ['ConsignmentNote', { vehicleNegotiationRef: root._id }],
  ['ConsignmentNote', { vnnNo: root.vnnNo }],
  ...models.map(model => [model, { sourceDependencies: [{ panel: 'vnn', recordId: root._id }] }]),
];
for (const [model, fields] of links) {
  const child = h.document({ panelStatus: 'Draft', ...fields });
  h.tables[model] = [child];
  assert.equal(await hasVnnPlacementUsage(root, h.admin), true, `${model}: ${JSON.stringify(fields)}`);
  child.isDeleted = true;
  assert.equal(await hasVnnPlacementUsage(root, h.admin), false, 'deleted records do not block');
  child.isDeleted = false; child.companyId = 'another tenant';
  assert.equal(await hasVnnPlacementUsage(root, h.admin), false, 'another tenant does not block');
  child.companyId = h.tenant; child.subCompanyId = 'another operating company';
  assert.equal(await hasVnnPlacementUsage(root, h.admin), false, 'another operating company does not block');
  h.tables[model] = [];
}
console.log('PASS: downstream drafts, direct/legacy/dependency links, deleted records and company isolation.');

assert.equal(isVnnPlacementEditable({ approval: { part3Status: 'Approved' }, workflow: { part1Locked: true } }), true);
assert.equal(isVnnPlacementEditable({ reapprovalState: 'unlocked', approval: { part3Status: 'Pending' }, workflow: { part1Locked: false } }), true);
for (const reapprovalState of ['pendingApproval', 'pendingReapproval', 'syncFailed', 'blockedByUpstream']) {
  assert.equal(isVnnPlacementEditable({ reapprovalState, approval: { part3Status: 'Approved' }, workflow: { part1Locked: true } }), false);
}
assert.equal(isVnnPlacementEditable({ reapprovalState: 'unlocked', workflow: { cancelledOrderReplacementOnly: true } }), false);
assert.equal(isVnnPlacementEditable({ reapprovalState: 'unlocked', upstreamPending: [{}] }), false);
assert.equal(isVnnPlacementEditable({ reapprovalState: 'unlocked', cancellation: { state: 'cancelled' } }), false);

// Execute the actual page save handler, with only browser/React effects mocked.
const source = fs.readFileSync('src/app/(dashboard)/admin/vehicle-negotiation/[id]/page.jsx', 'utf8');
const parser = createRequire(import.meta.url)('@babel/parser');
const ast = parser.parse(source, { sourceType: 'module', plugins: ['jsx'] });
const component = ast.program.body.find(node => node.type === 'ExportDefaultDeclaration').declaration;
const handler = component.body.body.flatMap(node => node.declarations || []).find(node => node.id.name === 'handleUpdate').init;
async function save({ correctionOpen = false, canEditVnn = true, vehicleNo = 'MH01AB5678', mobile = '9876543210', submit = false } = {}) {
  const requests = [], errors = [];
  const deps = {
    correctionOpen, canEditVnn, canEditPlacement: true, canEditPart3: correctionOpen && canEditVnn,
    isPart1Locked: !correctionOpen, isPart3Finalized: !correctionOpen,
    approval: { vehicleNo, mobile, finalFix: '0' }, savedPlacement: { vehicleNo: 'MH01AB1234', mobile: '9876543210' },
    header: { branch: 'branch', vnnNo: 'VNN-1' }, orders: [{ plantCode: 'plant' }],
    selectedCustomer: null, selectedOrderPanels: [], vendors: [], negotiation: {}, totalWeight: 0,
    voiceUrl: '', voiceFileInfo: null, resolvedPurchaseType: '', negotiationId: 'vnn-id',
    num: value => Number(value) || 0, parseVnnFixedRate, vnnPlacementInputError,
    INVALID_VNN_FIXED_RATE: 'Invalid rate', localStorage: { getItem: () => 'token' },
    setSaving() {}, setSaveError: error => { if (error) errors.push(error); }, setSaveSuccess() {},
    alert() {}, console, fetchNegotiationData: async () => {},
    fetch: async (url, options) => { requests.push({ url, method: options.method, body: JSON.parse(options.body) }); return { ok: true, json: async () => ({ success: true }) }; },
  };
  const run = new Function(...Object.keys(deps), `return (${source.slice(handler.start, handler.end)});`)(...Object.values(deps));
  const result = await run({ redirect: false, submit });
  assert.deepEqual(errors, []);
  return { result, requests };
}
let result = await save();
assert.equal(result.requests[0].method, 'PATCH');assert.match(result.requests[0].url, /\/placement$/);
result = await save({ correctionOpen: true, canEditVnn: false });
assert.equal(result.requests[0].method, 'PATCH');assert.match(result.requests[0].url, /\/placement$/);
result = await save({ correctionOpen: true, submit: true });
assert.equal(result.requests[0].method, 'PUT');assert.equal(result.requests[0].body.submitVnn, true);
assert.deepEqual(result.requests[0].body.placement, { vehicleNo: 'MH01AB5678', mobile: '9876543210' });
result = await save({ correctionOpen: true, mobile: '123' });
assert.equal(result.result, false);assert.equal(result.requests.length, 0);
result = await save({ correctionOpen: true, vehicleNo: '', mobile: '' });
assert.equal(result.result, false);assert.equal(result.requests.length, 0);
console.log('PASS: unlocked placement fields, actual page save routing for placement-only and combined editors, reapproval payload and mobile validation.');
