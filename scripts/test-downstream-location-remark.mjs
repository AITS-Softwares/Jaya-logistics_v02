import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyLrLocationRemarks } from '../src/lib/lrDestination.mjs';
import { destinationLabel } from '../src/lib/destination.mjs';

const source = fs.readFileSync(new URL('../src/lib/approvedDestinationRemarks.js', import.meta.url), 'utf8')
  .replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');
let queryCount = 0;
let scopedQuery;
const orders = [{ orderPanelNo: 'OP-53', panelStatus: 'Approved', plantRows: [
  { _id: 'drop-1', fromName: 'Gandhidham', toName: 'Tung', weight: 28 },
  { _id: 'drop-2', fromName: 'Gandhidham', toName: 'Shirte', locationRemark: 'Islampur', weight: 7 },
] }];
const user = { companyId: 'company', activeOperatingCompanyId: 'operating-company' };
const OrderPanel = { find(query) { queryCount++; scopedQuery = query; return { select: () => ({ lean: async () => orders }) }; } };
const { enrichLrDestinationRemarks, enrichOrderDestinationRemarks } = new Function('OrderPanel', 'companyScopeFilter', 'applyLrLocationRemarks',
  `${source}; return { enrichLrDestinationRemarks, enrichOrderDestinationRemarks };`)(OrderPanel, (u, query) => ({ ...query, companyId: u.companyId, operatingCompanyId: u.activeOperatingCompanyId }), applyLrLocationRemarks);
const notes = [{ orderRowId: 'drop-2', header: { orderNo: 'OP-53', from: 'Gandhidham', to: 'Shirte' } }];
await enrichLrDestinationRemarks(user, notes);
assert.equal(destinationLabel(notes[0].header), 'Islampur', 'Billing must recover a legacy LR remark');
assert.equal(scopedQuery.companyId, 'company');
assert.equal(scopedQuery.operatingCompanyId, 'operating-company');
const routeRows = orders[0].plantRows.map(row => ({ orderNo: 'OP-53', from: row.fromName, to: row.toName, weight: row.weight }));
for (const key of ['purchaseOrders', 'orderRows']) {
  const records = [{ [key]: structuredClone(routeRows) }];
  await enrichOrderDestinationRemarks(user, records, key);
  assert.deepEqual(records[0][key].map(row => destinationLabel(row)), ['Tung', 'Islampur']);
  assert.deepEqual(records[0][key].map(row => row.weight), [28, 7]);
}
assert.equal(queryCount, 3, 'Each response must batch the Order lookup');
orders[0].reapprovalState = 'pendingApproval';
orders[0].approvedSnapshot = { plantRows: [{ ...orders[0].plantRows[1], locationRemark: 'Previously approved Islampur' }] };
await enrichLrDestinationRemarks(user, notes);
assert.equal(destinationLabel(notes[0].header), 'Previously approved Islampur');
await enrichOrderDestinationRemarks(user, [], 'orderRows');
assert.equal(queryCount, 4, 'Empty responses need no lookup');
for (const type of ['general', 'product-wise', 'detention', 'cancellation', 'other', 'register']) {
  const api = fs.readFileSync(new URL(`../src/app/api/billing/${type}/route.js`, import.meta.url), 'utf8');
  assert(api.includes('await enrichLrDestinationRemarks(user,'), `${type} billing must enrich the returned LRs`);
}
console.log('PASS: downstream billing/POD/payment remarks, split destinations, weights, batched scoped lookups, and approved snapshot isolation.');

const tracking = fs.readFileSync(new URL('../src/app/(dashboard)/admin/Tracking-Plan/page.jsx', import.meta.url), 'utf8');
const activeTracking = tracking.slice(tracking.indexOf('function lrForRow(row, lrList) {', tracking.indexOf('\nimport TrackingMap')));
const trackingHelpers = activeTracking.slice(0, activeTracking.indexOf('// One pickup per distinct origin'));
const { lrForRow, trackingDestinationRow } = new Function('norm', `${trackingHelpers};return {lrForRow,trackingDestinationRow};`)(value => String(value || '').trim().toLowerCase());
const driverSource = fs.readFileSync(new URL('../src/lib/driverTripSnapshot.js', import.meta.url), 'utf8').replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');
const buildDriverTripSnapshot = new Function('normalizeDriverMobile', 'destinationLabel', `${driverSource};return buildDriverTripSnapshot;`)(value => value, destinationLabel);
const loading = { vehicleArrivalNo: 'LOAD-53', orderRows: [
  { _id: 'loading-1', orderRowId: 'drop-1', orderNo: 'OP-53', toName: 'Tung' },
  { _id: 'loading-2', orderRowId: 'drop-2', orderNo: 'OP-53', toName: 'Shirte' },
] };
const lrs = [
  { _id: 'lr-1', loadingInfoNo: 'LOAD-53', orderRowId: 'drop-1', header: { orderNo: 'OP-53', to: 'Tung' }, consignee: { address: 'Tung address' } },
  { _id: 'lr-2', loadingInfoNo: 'LOAD-53', orderRowId: 'drop-2', header: { orderNo: 'OP-53', to: 'Shirte', locationRemark: 'Islampur' }, consignee: { address: 'Islampur address' } },
];
assert.equal(lrForRow(loading.orderRows[1], lrs)._id, 'lr-2');
assert.equal(destinationLabel(trackingDestinationRow(loading.orderRows[1], lrs)), 'Islampur');
let trip = buildDriverTripSnapshot(loading, lrs);
assert.deepEqual(trip.routeSnapshot.stops.map(stop => stop.city), ['Tung', 'Islampur']);
assert.deepEqual(trip.routeSnapshot.stops.map(stop => stop.address), ['Tung address', 'Islampur address']);
const legacyLrs = lrs.map(lr => ({ ...lr, orderRowId: '' }));
assert.equal(lrForRow(loading.orderRows[1], legacyLrs)._id, 'lr-2');
legacyLrs.push({ ...legacyLrs[1], _id: 'ambiguous' });
assert.equal(lrForRow(loading.orderRows[1], legacyLrs), null);
trip = buildDriverTripSnapshot(loading, legacyLrs);
assert.notEqual(trip.routeSnapshot.stops[1].address, 'Tung address', 'Ambiguous drops must not borrow the first LR address');
console.log('PASS: tracking and driver-trip Location Remark priority, original order-row IDs, distinct drop addresses, and safe legacy matching.');
