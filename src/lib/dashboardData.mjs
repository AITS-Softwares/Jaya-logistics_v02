import { canUseMasterPermission } from './masterPermissionRegistry.js';

const sources = [
  ['users', '/api/suppliers', 'Suppliers', true],
  ['sales', '/api/sales-order', 'Sales Order', false],
  ['purchases', '/api/purchase-order', 'Purchase Order', false],
  ['items', '/api/items', 'Items', true],
];

export async function loadDashboardData(user, fetcher, options) {
  const entries = await Promise.all(sources.map(async ([key, url, moduleName, master]) => {
    const permitted = master ? canUseMasterPermission(user, moduleName, 'view') :
      user?.type === 'company' || user?.roles?.includes('Admin') ||
      (user?.modules?.[moduleName]?.selected === true && user.modules[moduleName].permissions?.view === true);
    if (!permitted) return [key, []];
    const response = await fetcher(url, options);
    if (!response.ok) throw new Error(`Unable to load dashboard ${key} (${response.status}).`);
    const body = await response.json();
    return [key, Array.isArray(body?.data) ? body.data : []];
  }));
  return Object.fromEntries(entries);
}
