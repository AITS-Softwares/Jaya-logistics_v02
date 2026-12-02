import assert from 'node:assert/strict';
import fs from 'node:fs';
import { applyLrLocationRemarks } from '../src/lib/lrDestination.mjs';
import { destinationLabel } from '../src/lib/destination.mjs';

const order = { orderPanelNo: 'OP-53', panelStatus: 'Approved', plantRows: [
  { _id: 'tung', fromName: 'Gandhidham', toName: 'Tung', weight: 28 },
  { _id: 'shirte', fromName: 'Gandhidham', toName: 'Shirte', locationRemark: ' Islampur ', weight: 7 },
] };
const note = { orderRowId: 'shirte', header: { orderNo: 'OP-53', from: 'Gandhidham', to: 'Shirte' } };
const resolve = (value = note) => applyLrLocationRemarks(value, [order]);
assert.equal(destinationLabel(resolve().header), 'Islampur');
assert.equal(resolve().header.to, 'Shirte');
assert.equal(note.header.locationRemark, undefined, 'Response enrichment must not mutate saved data');
assert.equal(destinationLabel(resolve({ ...note, orderRowId: 'tung', header: { ...note.header, to: 'Tung' } }).header), 'Tung');
assert.equal(destinationLabel(resolve({ ...note, orderRowId: '' }).header), 'Islampur', 'Unique legacy route can recover the remark');
order.plantRows.push({ ...order.plantRows[1], _id: 'duplicate' });
assert.equal(resolve({ ...note, orderRowId: '' }).header.locationRemark, undefined, 'Ambiguous legacy routes must not borrow a remark');
assert.equal(resolve({ ...note, orderRowId: 'unknown' }).header.locationRemark, undefined, 'An unmatched ID must not borrow another drop');
order.reapprovalState = 'pendingApproval';
order.approvedSnapshot = { plantRows: [{ ...order.plantRows[1], locationRemark: 'Approved Islampur' }] };
assert.equal(destinationLabel(resolve().header), 'Approved Islampur');
delete order.approvedSnapshot;
assert.equal(resolve().header.locationRemark, undefined, 'Pending changes are not an approved fallback');
order.reapprovalState = 'none';
order.plantRows[1].locationRemark = '';
assert.equal(resolve({ ...note, header: { ...note.header, locationRemark: 'Old' } }).header.locationRemark, '', 'An approved cleared remark must clear stale data');
assert.equal(destinationLabel({ to: 'Shirte', locationRemark: '  ' }), 'Shirte');
const pendingTable = fs.readFileSync(new URL('../src/components/PendingToCreateTable.jsx', import.meta.url), 'utf8');
const lrCells = pendingTable.match(/case "lr": return (\[[^;]+\]);/)[1];
const renderCells = new Function('row', 'destinationLabel', 'value', `const index = 0, button = null; return ${lrCells};`);
assert.equal(renderCells({ to: 'Shirte', locationRemark: 'Islampur' }, destinationLabel, (row, key) => row[key])[4], 'Islampur', 'Pending LR creation list must display the remark');
console.log('PASS: Location Remark priority, order 53 split matching, safe legacy fallback, clearing, and approval isolation.');

const completionSource = fs.readFileSync(new URL('../src/app/api/loading-panel/findLRs.js', import.meta.url), 'utf8');
const rowLabelCode = completionSource.slice(completionSource.indexOf('const rowLabel ='), completionSource.indexOf('/** Which order rows'));
const rowLabel = new Function('destinationLabel', `${rowLabelCode}; return rowLabel;`)(destinationLabel);
assert.equal(rowLabel({ orderNo: 'OP-53', toName: 'Shirte', locationRemark: 'Islampur', weight: 7 }), 'Order OP-53 · to Islampur · 7 MT');
const approveSource = fs.readFileSync(new URL('../src/app/(dashboard)/admin/Consignment-Note/approve/[id]/page.jsx', import.meta.url), 'utf8');
const activeApprove = approveSource.slice(approveSource.indexOf('import { destinationLabel }'));
const printExpression = activeApprove.match(/<strong>\$\{(String\(destinationLabel\(header[^\n]+?)\}<\/strong>/)[1];
const printDestination = new Function('header', 'destinationLabel', `return ${printExpression};`);
assert.equal(printDestination({ to: 'Shirte', locationRemark: 'Islampur & <Gate>' }, destinationLabel), 'Islampur &amp; &lt;Gate&gt;');
console.log('PASS: Loading Info LR labels and approval print destination use Location Remark, with HTML escaping.');
