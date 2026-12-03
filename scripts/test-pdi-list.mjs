import assert from 'node:assert/strict';
import { filterPdiOrders } from '../src/lib/pdiList.mjs';

const orders = Array.from({ length: 26 }, (_, index) => ({
  orderId: String(index), orderNo: `OP-${index + 1}`, partyName: index === 25 ? 'Acme' : 'Other',
  status: index % 2 ? 'Completed' : 'Pending',
  routes: [{ plantName: 'Warehouse', to: index === 25 ? 'Chennai' : 'Mumbai' }],
}));
const before = structuredClone(orders);
assert.equal(filterPdiOrders(orders).length, 26, 'All orders appear together, like the Order Panel');
assert.equal(filterPdiOrders(orders, { search: ' acME ' })[0].orderNo, 'OP-26');
assert.equal(filterPdiOrders(orders, { search: 'chennai' }).length, 1);
assert.equal(filterPdiOrders(orders, { status: 'Completed' }).length, 13);
assert.equal(filterPdiOrders(orders, { search: 'Acme', status: 'Pending' }).length, 0);
assert.deepEqual(filterPdiOrders([]), []);
assert.deepEqual(orders, before, 'Filtering preserves the fetched orders');
console.log('PASS: complete PDI list, search, combined filters and empty results.');
