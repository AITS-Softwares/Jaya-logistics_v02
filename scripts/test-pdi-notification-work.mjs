import assert from 'node:assert/strict';
import { makeHarness } from './workflow-role-harness.mjs';
import { inspectionView, mergeInspection } from '../src/lib/pdiRules.mjs';
import { pdiWorkRecords } from '../src/lib/pdiWork.mjs';
import { buildPanelWorkSummaries, panelWorkPermission, mergePanelWork } from '../src/lib/panelWorkPolicy.mjs';
import { splitWork, notificationModules, notificationMatches, describeWork, workListPath } from '../src/lib/notificationCenter.mjs';

const h = makeHarness();
const user = h.actor('PDI Panel', 'view');
const orders = Array.from({ length: 15 }, (_, i) => h.document({
  orderPanelNo: `OP-${i}`, panelStatus: 'Approved',
  packData: { 'UNIFORM - BAGS/BOXES': [{ _id: `material-${i}`, productName: 'Cargo', totalPkgs: 200, actualWt: 10 }] },
  plantRows: [],
}));
h.tables.OrderPanel = orders;
let saved = [{ orderId: orders[14]._id, items: mergeInspection(orders[14], null, [
  { materialId: 'material-14', packedStatus: 'Not Packed', availableQty: 0, quantityBasis: 'weight' },
]) }];
const query = result => ({ select() { return this; }, sort() { return this; }, lean: async () => result });
const pdi = h.compile('src/app/api/pdi-panel/route.js', ['GET'], {
  PdiPanel: { find: () => query(saved) }, inspectionView, mergeInspection,
});
let listCalls = 0;
const route = h.compile('src/app/api/notifications/panel-work/route.js', ['GET'], {
  NextRequest: Request, pushIdentity: async req => req.actor,
  buildPanelWorkSummaries, panelWorkPermission, pdiWorkRecords,
  pdiInspections: async req => {
    listCalls++;
    assert.equal(req.url, 'https://erp.test/api/pdi-panel');
    assert.equal(req.headers.get('authorization'), 'Bearer scoped-test');
    const result = await pdi.GET({ ...h.request(user), url: req.url });
    return { ok: result.status === 200, json: async () => result };
  },
});
const request = actor => ({ actor, url: 'https://erp.test/api/notifications/panel-work', headers: new Headers({ Authorization: 'Bearer scoped-test' }) });
let result = await route.GET(request(user));
assert.equal(result.status, 200);
assert.deepEqual(result.warnings, []);
let work = splitWork(mergePanelWork([], result.records, []));
assert.equal(work.actions.length, 14, '14 existing pending inspections appear without approval-history notifications');
assert.deepEqual(notificationModules(work.actions, work.waiting, []), ['PDI Panel'], 'The dropdown includes PDI without any Activity history');
assert.equal(work.actions.filter(record => notificationMatches(record, '', 'PDI Panel')).length, 14);
assert.equal(describeWork(work.actions[0]).title, 'PDI inspection pending');
assert.equal(workListPath(work.actions[0]), '/admin/pdi-panel');
assert.equal(work.actions[0].path, `/admin/pdi-panel/${orders[0]._id}`);

saved.push({ orderId: orders[0]._id, items: mergeInspection(orders[0], null, [
  { materialId: 'material-0', packedStatus: 'Fully Packed', availableQty: 10, quantityBasis: 'weight' },
]) });
result = await route.GET(request(user));
assert.equal(splitWork(result.records).actions.length, 13, 'Completing an inspection removes its pending task');
orders[0].packData['UNIFORM - BAGS/BOXES'][0].totalPkgs = 11;
result = await route.GET(request(user));
assert.equal(splitWork(result.records).actions.length, 14, 'A changed material reopens inspection using the list fingerprint rules');
orders[1].panelStatus = 'Cancelled';
result = await route.GET(request(user));
assert.equal(splitWork(result.records).actions.length, 13, 'Cancelled orders do not remain pending');

// Real PDI list and summary reads both retain tenant and operating-company scope.
orders[2].companyId = 'different-company';
orders[3].subCompanyId = 'different-operating-company';
result = await route.GET(request(user));
assert.equal(splitWork(result.records).actions.length, 11);
const before = listCalls;
result = await route.GET(request(h.users.order.viewer));
assert.equal(listCalls, before, 'A user without PDI view permission cannot request inspection work');
assert(!result.records.some(record => record.module === 'PDI Panel'));
const waiting = pdiWorkRecords([{ orderId: 'blocked', orderNo: 'OP-BLOCKED', status: 'Pending', editable: false }]);
assert.equal(splitWork(waiting).actions.length, 0);
assert.equal(splitWork(waiting).waiting.length, 1);
assert.deepEqual(notificationModules([], waiting, []), ['PDI Panel']);
assert.equal(describeWork(waiting[0]).tone, 'waiting');
const previousItems = saved[0].items;
saved[0].items = [];
assert.equal(inspectionView(orders[14], saved[0]).status, 'Pending');
saved[0].items = previousItems;
const partial = inspectionView({ ...orders[14], packData: { ...orders[14].packData, PALLETIZATION: [{ _id: 'extra', totalPkgs: 2 }] } }, saved[0]);
assert.equal(partial.status, 'In Progress');
assert.equal(pdiWorkRecords([partial]).length, 1, 'In-progress inspections remain pending work');
const failedRoute = h.compile('src/app/api/notifications/panel-work/route.js', ['GET'], {
  NextRequest: Request, pushIdentity: async req => req.actor,
  buildPanelWorkSummaries, panelWorkPermission, pdiWorkRecords,
  pdiInspections: async () => { throw new Error('PDI read unavailable'); },
});
const failure = await failedRoute.GET(request(user));
assert.equal(failure.status, 200);
assert.deepEqual(failure.warnings, ['PDI Panel: could not load pending inspections.'], 'PDI failures are visible instead of silently showing no work');
const noWorkspace = await route.GET(request({ ...user, activeOperatingCompanyId: null }));
assert.deepEqual(noWorkspace.records, [], 'An operating company must be selected before work is loaded');
console.log('PASS: live PDI notification route shows 14 pending orders and PDI dropdown without Activity history; completion, stale materials, cancellation, tenant/company scope, view permissions and waiting work.');
