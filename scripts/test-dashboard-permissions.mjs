import assert from 'node:assert/strict';
import { loadDashboardData } from '../src/lib/dashboardData.mjs';
import { canUseMasterPermission } from '../src/lib/masterPermissionRegistry.js';

const grant = (permissions = { view: true }) => ({ selected: true, permissions });
let calls = [];
const options = { headers: { Authorization: 'Bearer test-token' }, signal: new AbortController().signal };
const fetcher = async (url, supplied) => {
  calls.push(url);
  assert.equal(supplied, options);
  return { ok: true, json: async () => ({ data: [{ source: url }] }) };
};
const pdiUser = { type: 'user', modules: { 'PDI Panel': grant({ view: true, edit: true }) } };
assert.deepEqual(await loadDashboardData(pdiUser, fetcher, options), { users: [], sales: [], purchases: [], items: [] });
assert.deepEqual(calls, [], 'PDI-only staff must not trigger unrelated dashboard requests');
assert.equal(canUseMasterPermission(pdiUser, 'Items', 'view'), false, 'The fix must not grant Items access');
for (const [moduleName, url] of [['Items', '/api/items'], ['Suppliers', '/api/suppliers'], ['Sales Order', '/api/sales-order'], ['Purchase Order', '/api/purchase-order']]) {
  calls = [];
  await loadDashboardData({ type: 'user', modules: { [moduleName]: grant() } }, fetcher, options);
  assert.deepEqual(calls, [url]);
  for (const permissions of [{ view: false, edit: true }, { create: true }]) {
    calls = [];
    await loadDashboardData({ type: 'user', modules: { [moduleName]: grant(permissions) } }, fetcher, options);
    assert.deepEqual(calls, [], 'A management dashboard requires view permission');
  }
}
calls = [];
await loadDashboardData({ type: 'user', modules: { Items: { selected: false, permissions: { view: true } } } }, fetcher, options);
assert.deepEqual(calls, []);
for (const user of [{ type: 'company' }, { type: 'user', roles: ['Admin'] }]) {
  calls = [];
  await loadDashboardData(user, fetcher, options);
  assert.equal(calls.length, 4, 'Company and Admin dashboard access remains available');
}
await assert.rejects(() => loadDashboardData({ type: 'company' }, async () => ({ ok: false, status: 403 }), options), /403/);
console.log('PASS: dashboard skips forbidden Items/Suppliers requests for PDI-only staff, respects view permissions, preserves admin access and reports failed requests.');
