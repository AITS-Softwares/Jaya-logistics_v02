import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as presentation from '../src/lib/deletion/listPresentation.mjs';

const require = createRequire(import.meta.url);
const { transformSync } = require('next/dist/build/swc');
const { DELETED_LIST_COLUMNS, deletedListProjection, deletedListQuery, presentDeletedRecord } = presentation;
const read = (path) => fs.readFileSync(path, 'utf8');
function loadModule(path, dependencies = {}) {
  const { code } = transformSync(read(path), { filename: path, jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } }, target: 'es2020' }, module: { type: 'commonjs' } });
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', code)((name) => {
    if (!Object.hasOwn(dependencies, name)) return require(name);
    const dependency = dependencies[name];
    return Object.hasOwn(dependency, 'default') ? { __esModule: true, ...dependency } : dependency;
  }, mod, mod.exports);
  return mod.exports;
}

// Search is literal, pagination is bounded, and the date end is inclusive.
const query = deletedListQuery('loading', new URLSearchParams({ search: 'MH12.[test](A)+$', page: '-2', pageSize: '999', fromDate: '2026-11-01', toDate: '2026-11-29' }));
assert.equal(query.page, 1);
assert.equal(query.pageSize, 100);
assert.equal(query.query.$or[0].deletedAt.$regex, 'MH12\\.\\[test\\]\\(A\\)\\+\\$');
assert.equal(query.query.$expr.$and[2].$lt[1].toISOString(), '2026-11-30T00:00:00.000Z');
assert.equal(deletedListQuery('order', new URLSearchParams()).pageSize, 25);
assert.equal(deletedListQuery('order', new URLSearchParams({ fromDate: 'invalid' })).query.$expr, undefined);

const numbers = { order: 'orderPanelNo', purchase: 'purchaseNo', advance: 'paymentNo', vnn: 'vnnNo', pricing: 'pricingSerialNo', loading: 'vehicleArrivalNo', lr: 'lrNo', pod: 'podNo', balance: 'balancePaymentNo' };
const row = { orderNo: 'ORDER-1', partyName: 'Party', fromName: 'Gandhidham', toName: 'Old destination', locationRemark: 'Delivery gate', weight: 2, vnnNumber: 'VNN-1' };
const fixture = { _id: 'record-1', date: '2026-11-02', deletedAt: '2026-11-28T13:10:00Z', deleteReason: 'Wrong entry', deleteRootType: 'loading', deleteRootNo: 'LOAD-1', vehicleArrivalNo: 'LOAD-1', branchName: 'DIGHODE', orderRows: [row, row], totalWeight: 4, vehicleInfo: { vehicleNo: 'MH12AB1222', driverName: 'Driver', driverMobileNo: '9000000000', driverPhoto: 'PRIVATE' }, bankIntegration: { secret: 'PRIVATE' }, vendorDetails: { accountNo: 'PRIVATE' } };
const loadingRecord = presentDeletedRecord('loading', fixture, numbers.loading);
assert.equal(loadingRecord.cells.orders, 'ORDER-1');
assert.equal(loadingRecord.cells.to, 'Delivery gate');
assert.equal(loadingRecord.cells.weight, '4 MT');
assert.equal(presentDeletedRecord('lr', { _id: 'lr', header: { unit: 'KG' }, totalWeight: 1250 }, 'lrNo').cells.weight, '1250 KG');
assert.equal(presentDeletedRecord('pod', { _id: 'pod', purchaseOrders: [row], totalActualWt: 2000 }, 'podNo').cells.weight, '2 MT', 'POD uses order weight rather than packing weight');
assert.ok(!JSON.stringify(loadingRecord).includes('PRIVATE'));
for (const type of Object.keys(numbers)) {
  const projection = deletedListProjection(type);
  assert.equal(projection[numbers[type]], 1);
  assert.ok(!Object.keys(projection).some((key) => /account|bank|file|photo|createdBy/i.test(key)), type);
  const record = presentDeletedRecord(type, { ...fixture, [numbers[type]]: `${type}-1` }, numbers[type]);
  assert.equal(record.recordNo, `${type}-1`);
  assert.equal(record.deleteReason, 'Wrong entry');
}
console.log('PASS: display-only projections, literal search, bounded pagination, date filters and destination labels.');

// Exercise the actual GET route with a fake collection; no database connection.
let user = { companyId: 'company', activeOperatingCompanyId: 'operating-company', roles: ['Admin'] };
let branchAccess = { accessAllBranches: false, branchIds: ['branch-1'] };
let allowed = true;
let calls = [];
let total = 61;
const collection = {
  countDocuments: async (filter) => { calls.push({ kind: 'count', filter }); return total; },
  find: (filter, options) => {
    const call = { kind: 'find', filter, options }; calls.push(call);
    const cursor = { sort: (sort) => { call.sort = sort; return cursor; }, skip: (skip) => { call.skip = skip; return cursor; }, limit: (limit) => { call.limit = limit; return cursor; }, toArray: async () => [fixture] };
    return cursor;
  },
};
const types = Object.fromEntries(Object.entries(numbers).map(([type, no]) => [type, { no, Model: { collection, db: { base: { Types: { ObjectId: { createFromHexString: (id) => id } } } } } }]));
const route = loadModule('src/app/api/deletion/route.js', {
  '@/lib/branchAccess': { currentBranchAccess: async () => branchAccess, withBranchAccess: (handler) => handler },
  'next/server': { NextResponse: { json: (body, options = {}) => ({ body, ...options }) } },
  '@/lib/db': { default: async () => {} }, '@/lib/auth': { hasPermission: () => allowed, verifyToken: () => user },
  '@/lib/deletion/linkGraph': { TYPES: types }, '@/lib/deletion/handler': {},
  '@/lib/deletion/rules': { isDeletionAdmin: (value) => value.type === 'company' || value.roles?.includes('Admin') },
  '@/lib/deletion/listPresentation.mjs': presentation,
});
const request = (params = '') => ({ url: `https://example.test/api/deletion?type=loading&includeDeleted=true${params}` });
let response = await route.GET(request('&page=2'));
assert.equal(response.body.page, 2);
assert.equal(response.body.total, 61);
assert.equal(response.body.canRestore, true);
let find = calls.find((call) => call.kind === 'find');
assert.deepEqual(find.filter, { companyId: 'company', subCompanyId: 'operating-company', owningBranchIds: { $in: ['branch-1'] }, isDeleted: true });
assert.equal(find.skip, 25);
assert.equal(find.limit, 25);
assert.deepEqual(find.sort, { deletedAt: -1, _id: -1 });
assert.equal(response.headers['Cache-Control'], 'private, no-store');
assert.ok(!JSON.stringify(response.body).includes('PRIVATE'));
calls = []; total = 26;
response = await route.GET(request('&page=999'));
assert.equal(response.body.page, 2, 'clamp page after restoring the last record');
user = { companyId: 'company', activeOperatingCompanyId: 'operating-company' };
assert.equal((await route.GET(request())).body.canRestore, false);
allowed = false; calls = [];
assert.equal((await route.GET(request())).status, 403);
assert.equal(calls.length, 0);
allowed = true; user = { companyId: 'company' };
assert.equal((await route.GET(request())).status, 403);
user = { companyId: 'company', type: 'company', isGroupAdmin: true };
branchAccess = { accessAllBranches: true };
calls = [];
assert.equal((await route.GET(request())).body.success, true);
assert.deepEqual(calls[0].filter, { companyId: 'company', isDeleted: true });
assert.equal((await route.GET({ url: 'https://example.test/api/deletion?type=loading' })).status, 400);
assert.equal((await route.GET({ url: 'https://example.test/api/deletion?type=unknown&includeDeleted=true' })).status, 400);
user = { error: 'Unauthorized' };
assert.equal((await route.GET(request())).status, 401);
console.log('PASS: GET permissions, tenant/company/branch restrictions, metadata isolation and pagination.');

// Render real row markup with controlled hook state, then exercise Restore handlers.
let states, stateIndex;
let restored = 0;
const events = [];
globalThis.localStorage = { getItem: () => 'test-token' };
globalThis.window = { dispatchEvent: (event) => events.push(event.type) };
globalThis.CustomEvent ??= class { constructor(type) { this.type = type; } };
const hookReact = { ...React, useEffect: () => {}, useRef: (value) => ({ current: value }), useState: (initial) => { const index = stateIndex++; if (!(index in states)) states[index] = initial; return [states[index], (value) => { states[index] = typeof value === 'function' ? value(states[index]) : value; }]; } };
const Rows = loadModule('src/components/DeletedRecordRows.jsx', { react: hookReact, '@/lib/deletion/listPresentation.mjs': presentation }).default;
const descendants = (element) => !element || typeof element !== 'object' ? [] : [element, ...React.Children.toArray(element.props?.children).flatMap(descendants)];
function renderRows(type, { admin = true, parent = false, error = '', busy = false, records = true } = {}) {
  const record = { ...loadingRecord, recordNo: `${type}-1`, deleteRootType: parent ? 'order' : type, deleteRootNo: parent ? 'ORDER-PARENT' : `${type}-1` };
  const queryKey = `${JSON.stringify([type, '', '', ''])}:1:0`;
  states = [1, 0, { data: records ? [record] : [], total: records ? 61 : 0, page: 1, pageSize: 25, canRestore: admin, queryKey }, error, busy, null];
  stateIndex = 0;
  const tree = Rows({ type, onRestored: () => { restored++; } });
  return { tree, html: renderToStaticMarkup(React.createElement('table', null, React.createElement('tbody', null, tree))) };
}
for (const type of Object.keys(numbers)) {
  const { tree, html } = renderRows(type);
  assert.ok(html.includes('Wrong entry') && html.includes('Deleted:') && html.includes('Restore'), type);
  const firstRow = descendants(tree).find((element) => element.type === 'tr');
  assert.equal(React.Children.count(firstRow.props.children), DELETED_LIST_COLUMNS[type].length, type);
  assert.ok(!/<a\b|type="checkbox"/.test(html), 'history has no transaction links or selections');
}
assert.ok(!renderRows('loading', { admin: false }).html.includes('Restore'));
let view = renderRows('loading', { parent: true });
const parentButton = descendants(view.tree).find((element) => element.type === 'button' && element.props.title?.includes('ORDER-PARENT'));
assert.equal(parentButton.props.disabled, true);
assert.ok(view.html.includes('Restore parent first'));
assert.ok(renderRows('loading', { records: false }).html.includes('No deleted records match'));
assert.ok(renderRows('loading', { busy: true }).html.includes('Loading deleted records'));
view = renderRows('loading');
let restoreButton = descendants(view.tree).find((element) => element.type === 'button' && element.props.title?.startsWith('Restore record'));
let payload;
globalThis.fetch = async (url, options) => { payload = { url, ...options }; return { ok: true, json: async () => ({ success: true }) }; };
await restoreButton.props.onClick();
assert.equal(payload.url, '/api/deletion');
assert.equal(payload.method, 'POST');
assert.deepEqual(JSON.parse(payload.body), { type: 'loading', id: 'record-1' });
assert.equal(restored, 1);
assert.ok(events.includes('logistics:records-changed'));
view = renderRows('loading');
restoreButton = descendants(view.tree).find((element) => element.type === 'button' && element.props.title?.startsWith('Restore record'));
globalThis.fetch = async () => ({ ok: false, json: async () => ({ message: 'Restore ORDER-PARENT first' }) });
await restoreButton.props.onClick();
assert.equal(states[3], 'Restore ORDER-PARENT first');
assert.equal(restored, 1, 'failed restore does not refresh active data as success');
console.log('PASS: all nine row layouts, visible reason/date, admin-only Restore, parent restriction, loading/empty states and restore success/failure.');

// Run request effects through filter changes and pagination, including a late
// response for the old search. No browser, network or production data is used.
{
  const slots = [];
  let cursor = 0, dirty = false, pendingEffects = [];
  let props = { type: 'loading' };
  const effectsReact = {
    ...React,
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = initial;
      return [slots[index], (next) => { const value = typeof next === 'function' ? next(slots[index]) : next; if (!Object.is(value, slots[index])) { slots[index] = value; dirty = true; } }];
    },
    useRef(initial) { const index = cursor++; return slots[index] ||= { current: initial }; },
    useEffect(effect, deps) {
      const index = cursor++, previous = slots[index];
      if (!previous || deps.some((value, position) => !Object.is(value, previous.deps[position]))) {
        pendingEffects.push(() => { previous?.cleanup?.(); slots[index] = { deps, cleanup: effect() }; });
      }
    },
  };
  globalThis.window = new EventTarget();
  const requests = [];
  globalThis.fetch = (url, options) => new Promise((resolve) => { requests.push({ url, options, resolve }); });
  const Component = loadModule('src/components/DeletedRecordRows.jsx', { react: effectsReact, '@/lib/deletion/listPresentation.mjs': presentation }).default;
  function flush() {
    let tree;
    for (let iteration = 0; iteration < 20; iteration++) {
      cursor = 0; dirty = false;
      tree = Component(props);
      const effects = pendingEffects; pendingEffects = [];
      effects.forEach((effect) => effect());
      if (!dirty) return tree;
    }
    throw new Error('Request effects did not settle');
  }
  const tick = () => new Promise((resolve) => setTimeout(resolve, 230));
  const reply = async (request, data, page = 1) => {
    request.resolve({ ok: true, json: async () => ({ success: true, data, total: 61, page, pageSize: 25, canRestore: true }) });
    await new Promise((resolve) => setImmediate(resolve));
  };
  flush(); await tick();
  assert.equal(requests.length, 1);
  assert.equal(new URL(requests[0].url, 'https://example.test').searchParams.get('includeDeleted'), 'true');
  props = { type: 'loading', search: 'MH12', fromDate: '2026-11-01', toDate: '2026-11-29' };
  flush(); await tick();
  assert.equal(requests[0].options.signal.aborted, true);
  await reply(requests[0], [{ ...loadingRecord, recordNo: 'STALE-RECORD' }]);
  let tree = flush();
  assert.ok(!renderToStaticMarkup(tree).includes('STALE-RECORD'));
  await reply(requests[1], [loadingRecord]); tree = flush();
  assert.ok(renderToStaticMarkup(tree).includes('LOAD-1'));
  const params = new URL(requests[1].url, 'https://example.test').searchParams;
  assert.equal(params.get('search'), 'MH12');
  assert.equal(params.get('fromDate'), '2026-11-01');
  assert.equal(params.get('toDate'), '2026-11-29');
  let next = descendants(tree).find((element) => element.type === 'button' && element.props.children === 'Next');
  next.props.onClick(); flush(); await tick();
  assert.equal(new URL(requests[2].url, 'https://example.test').searchParams.get('page'), '2');
  await reply(requests[2], [loadingRecord], 2); tree = flush();
  assert.ok(renderToStaticMarkup(tree).includes('Page 2 of 3'));
  props = { type: 'loading', search: 'Different search' }; flush(); await tick();
  assert.equal(new URL(requests[3].url, 'https://example.test').searchParams.get('page'), '1', 'new filters reset pagination');
  for (const slot of slots) slot?.cleanup?.();
  assert.equal(requests[3].options.signal.aborted, true, 'unmount aborts pending request');
}
console.log('PASS: request lifecycle, search/date parameters, stale-response cancellation, page navigation and filter page reset.');

// Compile and server-render every actual page in both filter modes. This catches
// executable-code errors and ensures deleted rows use the existing table only.
const pageNames = { order: 'order-panel', purchase: 'Purchase-Panel', advance: 'Advance-Payment', vnn: 'vehicle-negotiation', pricing: 'pricing-panel', loading: 'Loading-Info', lr: 'Consignment-Note', pod: 'ProofofDelivery', balance: 'Balance-Payment' };
for (const [type, name] of Object.entries(pageNames)) {
  const path = `src/app/(dashboard)/admin/${name}/page.jsx`;
  for (const deleted of [false, true]) {
    const react = { ...React, useEffect: () => {}, useCallback: (fn) => fn, useRef: (value) => ({ current: value }), useState: (initial) => {
      let value = initial;
      if (deleted && initial === 'all') value = 'Deleted';
      if (deleted && initial && typeof initial === 'object' && 'search' in initial) value = { ...initial, status: 'Deleted', podStatus: 'Deleted', pricingStatus: 'Deleted', approvalStatus: 'Deleted' };
      return [value, () => {}];
    } };
    const stub = () => null;
    const dependencies = { react, 'next/navigation': { useRouter: () => ({}) }, 'next/link': { default: stub }, '../hooks/usePermission': { usePermission: () => ({ canView: () => true, canCreate: () => true, canEdit: () => true, canDelete: () => true, canApprove: () => true, loading: false }) }, '@/lib/destination.mjs': { destinationLabel: () => '' } };
    for (const match of read(path).matchAll(/^import .*? from ['"]([^'"]+)['"];?/gm)) {
      const dependency = match[1];
      if (dependency.startsWith('@/components/')) dependencies[dependency] = { default: stub };
      if (dependency.startsWith('react-icons/')) dependencies[dependency] = new Proxy({}, { get: () => stub });
    }
    dependencies['@/components/DeletedRecordRows'] = { default: () => React.createElement('tr', { 'data-deleted-type': type }, React.createElement('td', { colSpan: DELETED_LIST_COLUMNS[type].length }, 'Deleted history')) };
    const Page = loadModule(path, dependencies).default;
    const html = renderToStaticMarkup(React.createElement(Page));
    assert.ok(html.includes('value="Deleted"'), `${type}: Deleted option is in executable markup`);
    assert.equal(html.includes(`data-deleted-type="${type}"`), deleted, `${type}: history only in Deleted filter`);
    assert.equal((html.match(/<table\b/g) || []).length, 1, `${type}: single existing table`);
    const head = html.match(/<thead[\s\S]*?<\/thead>/)[0];
    assert.equal((head.match(/<th\b/g) || []).length, DELETED_LIST_COLUMNS[type].length, `${type}: column alignment`);
  }
}
assert.ok(!read('src/app/(dashboard)/admin/layout.js').includes('AdminShowDeletedRecords'));
const loadingSource = read('src/app/(dashboard)/admin/Loading-Info/page.jsx').split(/^"use client";/m)[1];
assert.ok(!loadingSource.includes('includeDeleted=true'), 'normal Loading Info request excludes deleted rows');
// Production mutation rules are unchanged byte-for-byte.
const oldRoute = execFileSync('git', ['show', 'HEAD:src/app/api/deletion/route.js'], { encoding: 'utf8' });
const currentRoute = read('src/app/api/deletion/route.js');
const mutations = (source) => source.slice(source.indexOf('async function branchHandlerDELETE'), source.indexOf('async function branchHandlerGET')).replaceAll('\r\n', '\n');
assert.equal(mutations(currentRoute), mutations(oldRoute));
console.log('PASS: all nine actual pages render in All/Deleted modes, column alignment, banner removal, Loading exclusion and unchanged mutation handlers.');
