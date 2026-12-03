import assert from 'node:assert/strict';
import { materials, inspectionView, mergeInspection } from '../src/lib/pdiRules.mjs';

const order = {
  _id: 'weight-order', panelStatus: 'Approved', plantRows: [],
  packData: {
    'UNIFORM - BAGS/BOXES': [{ _id: 'bags', totalPkgs: 100, actualWt: 4, chargedWt: 20, productName: 'Bags' }],
    PALLETIZATION: [{ _id: 'pallet', totalPkgs: 400, actualWt: 20 }],
    'NON-UNIFORM - GENERAL CARGO': [{ _id: 'general', nos: 1, actualWt: 8 }],
    'LOOSE - CARGO': [{ _id: 'loose', actualWt: 1.2, uom: 'Litre' }],
  },
};
const update = (materialId, availableQty, packedStatus = 'Partially Packed') => ({ materialId, availableQty, packedStatus, quantityBasis: 'weight' });
const rows = materials(order);
assert.deepEqual(rows.map(row => row.orderedWeight), [4, 20, 8, 1.2]);
assert(rows.every(row => row.weightUnit === 'MT' && row.quantityBasis === 'weight'));
assert.equal(rows[0].orderedQty, 100, 'Package quantity remains reference data');
assert.equal(rows[0].unit, 'Pkgs');
assert.equal(rows[3].unit, 'MT', 'Cargo weight cannot be labelled with a package or volume UOM');
let items = mergeInspection(order, null, [update('bags', 2.375), update('pallet', 10), update('general', 7), update('loose', 0.85)]);
assert.equal(inspectionView(order, { items }).status, 'Completed');
assert.equal(items[0].availableQty, 2.375, 'Fractional MT is stored without package conversion');
assert.equal(items[2].availableQty, 7, 'Weight may exceed the number of pieces');
assert.equal(items[0].orderedWeight - items[0].availableQty, 1.625);
for (const qty of [4.001, 10, -0.001, Infinity, NaN, '1', null]) {
  assert.throws(() => mergeInspection(order, null, [update('bags', qty)]), /Available weight/);
}
assert.throws(() => mergeInspection(order, null, [{ materialId: 'bags', availableQty: 1, packedStatus: 'Fully Packed' }]), /Reload/, 'An old browser cannot save a small package count as MT');

// Legacy persisted quantities are never silently relabelled as weight.
const legacy = {
  materialId: 'bags', availableQty: 50, packedStatus: 'Fully Packed',
  fingerprint: JSON.stringify(['Bags', 'UNIFORM - BAGS/BOXES', '', '', 100, 'Pkgs', '', 4, 20]),
};
const snapshot = structuredClone(legacy);
let view = inspectionView(order, { items: [legacy] });
assert.equal(view.items[0].availableQty, '');
assert.equal(view.items[0].needsWeightReview, true);
assert.equal(view.status, 'Pending');
assert.deepEqual(legacy, snapshot, 'Reading preserves the old stored inspection');
items = mergeInspection(order, { items: [legacy] }, [update('bags', 3.5, 'Fully Packed')]);
view = inspectionView(order, { items });
assert.equal(view.items[0].needsWeightReview, false);
assert.equal(view.items[0].availableQty, 3.5, 'Manual available weight remains independent of packing status');
assert.equal(view.status, 'In Progress');

for (const actualWt of [undefined, null, '', -1, NaN, Infinity]) {
  const invalid = { ...order, packData: { PALLETIZATION: [{ _id: 'missing', totalPkgs: 500, chargedWt: 30, actualWt }] } };
  assert.equal(inspectionView(invalid).items[0].editable, false);
  assert.throws(() => mergeInspection(invalid, null, [update('missing', 0)]), /actual cargo weight/);
}
const zero = { ...order, packData: { PALLETIZATION: [{ _id: 'zero', totalPkgs: 5, actualWt: 0 }] } };
assert.equal(mergeInspection(zero, null, [update('zero', 0)])[0].availableQty, 0);
assert.throws(() => mergeInspection(zero, null, [update('zero', 0.001)]), /Available weight/);
console.log('PASS: all PDI pack types use actual weight in MT, decimal bounds, legacy reinspection, old-client rejection and missing/zero weights.');
