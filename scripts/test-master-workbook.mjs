import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { NextRequest, NextResponse } from 'next/server.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as config from '../src/lib/masterWorkbook.mjs';
import * as approval from '../src/lib/masterApprovalPolicy.mjs';
import * as workbookContext from '../src/lib/masterWorkbookContext.mjs';
import { createMasterTemplate } from '../src/lib/masterWorkbookTemplate.mjs';

const log = [];
const db = new Map();
let nextId = 0;
let lock = null;
let user = { id: 'admin-one', companyId: 'test-company', roles: ['Admin'] };
const handlers = Object.fromEntries(config.workbookMasters.map(master => {
  const path = master.api.split('?')[0];
  db.set(path, []);
  return [path, {
    async GET() { return NextResponse.json({ data: db.get(path) }); },
    async POST(req) {
      assert.equal(req.headers.get('authorization'), 'Bearer fixture');
      const body = await req.json();
      log.push({ path, body, migration: workbookContext.isMasterWorkbookMigration() });
      if (body.name === 'Reject at save') return NextResponse.json({ message: 'Model validation rejected the row.' }, { status: 400 });
      const id = (++nextId).toString(16).padStart(24, '0');
      const fields = ['suppliers', 'rate-master'].includes(path) ? approval.initialApproval(user) : {};
      const row = { ...body, ...fields, _id: id };
      db.get(path).push(row);
      return NextResponse.json({ data: row }, { status: 201 });
    },
  }];
}));
const mockLock = {
  async updateOne(filter, update, options) {
    if (options?.upsert) {
      if (lock) throw Object.assign(new Error('locked'), { code: 11000 });
      lock = update.$set.owner;
      return { matchedCount: 0 };
    }
    return { matchedCount: Number(filter.owner === lock) };
  },
  async deleteOne({ owner }) { if (lock === owner) lock = null; },
};
const context = vm.createContext({ URL, Buffer, Response, console: { info() {}, error() {} } });
const imports = {
  'next/server': { NextRequest, NextResponse },
  'node:crypto': { randomUUID: () => 'test-import' },
  mongoose: { default: { connection: { db: { collection: () => mockLock } } } },
  '@/lib/db': { default: async () => {} },
  '@/lib/masterDataPermission': { validateMasterDataRequest: async () => ({ user }) },
  '@/lib/masterApprovalPolicy.mjs': approval,
  '@/lib/companyScope': { activeOperatingCompanyId: () => 'operating-one' },
  '@/lib/masterWorkbookRoutes': { masterWorkbookRoutes: handlers },
  '@/lib/masterWorkbookContext.mjs': workbookContext,
  '@/lib/masterWorkbookTemplate.mjs': { createMasterTemplate },
  '@/lib/masterWorkbook.mjs': config,
};
const source = await readFile(new URL('../src/app/api/master-workbook/route.js', import.meta.url), 'utf8');
const route = new vm.SourceTextModule(source, { context });
await route.link(name => {
  assert.ok(Object.hasOwn(imports, name), name);
  return new vm.SyntheticModule(Object.keys(imports[name]), function () {
    for (const [key, value] of Object.entries(imports[name])) this.setExport(key, value);
  }, { context });
});
await route.evaluate();

const headers = { authorization: 'Bearer fixture', 'content-type': 'application/json' };
const post = (mode, sheets, master, migration) => route.namespace.POST(new NextRequest('http://localhost/api/master-workbook', {
  method: 'POST', headers, body: JSON.stringify({ mode, master, sheets, migration }),
}));
const sheet = (name, data) => {
  const { fields } = config.masterBySheet.get(name);
  return [fields, ...data.map(row => fields.map(field => row[field] ?? null))];
};
const batch = {
  'Account Heads': sheet('Account Heads', [{ accountHeadCode: 'REV', accountHeadDescription: 'Revenue', status: 'Active' }]),
  'Ledger Accounts': sheet('Ledger Accounts', [{ accountCode: '4000', accountName: 'Sales', accountHead: 'REV', status: 'Active', isActualBank: false }]),
  Branches: sheet('Branches', [{ name: 'Main', code: 'HQ' }]),
  Locations: sheet('Locations', [{ name: 'Pune', state: 'Maharashtra' }]),
  Customers: sheet('Customers', [{ customerName: 'Fixture customer', customerType: 'Company', gstCategory: 'Registered', glAccount: '4000' }]),
  Suppliers: sheet('Suppliers', [{ supplierCode: 'SUP-1', supplierName: 'Fixture supplier', supplierType: 'Company', pan: 'ABCDE1234F', dueDays: 0 }]),
  'Rate Master': sheet('Rate Master', [{ title: 'Retail', approvalOption: 'contract_rate', customerId: 'Fixture customer', branchId: 'HQ', locationRates: JSON.stringify([{ locationName: 'Pune', fromQty: 0, toQty: 15, rate: 150 }]) }]),
};

assert.equal(config.workbookMasters.length, new Set(config.workbookMasters.map(master => master.sheet)).size);
assert.equal((await post('preview', { Locations: [['name', 'companyId'], ['Pune', 'other']] })).status, 422);
assert.equal((await post('preview', { Locations: [['name'], ['Pune'], [' pune ']] })).status, 422);
assert.equal((await post('preview', batch, 'Locations')).status, 422);
assert.equal((await post('preview', { 'Rate Master': batch['Rate Master'] })).status, 200);
assert.equal(log.length, 0);
const preview = await (await post('preview', batch)).json();
assert.ok(preview.results.every(row => row.status === 'ready'));
assert.equal(log.length, 0, 'preview must not write');

user.roles = ['Staff'];
assert.equal((await post('import', batch)).status, 403);
assert.equal((await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook', { headers }))).status, 403);
user.roles = ['Admin'];
lock = 'other';
assert.equal((await post('import', batch)).status, 409);
lock = null;

const result = await (await post('import', batch, undefined, true)).json();
assert.equal(result.results.length, 7);
assert.ok(result.results.every(row => row.status === 'created'));
assert.equal(db.get('suppliers')[0].approvalStatus, 'Approved');
assert.equal(db.get('rate-master')[0].approvalStatus, 'Approved');
assert.equal(db.get('rate-master')[0].locationRates[0].locationId, db.get('locations')[0]._id);
assert.equal(db.get('bank-head')[0].accountHead, 'REV');
assert.equal(db.get('customers')[0].glAccount, db.get('bank-head')[0]._id);
assert.equal(lock, null);
assert.ok(log.every(entry => entry.migration === true));

const repeated = await (await post('import', batch)).json();
assert.ok(repeated.results.every(row => row.status === 'existing'));
assert.equal(log.length, 7);
const exported = await (await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook', { headers }))).json();
assert.equal(exported.data['Rate Master'][0].customerId, 'Fixture customer');
assert.equal(exported.data['Rate Master'][0].branchId, 'HQ');
assert.equal(JSON.parse(exported.data['Rate Master'][0].locationRates)[0].locationName, 'Pune');
assert.equal(exported.data.Customers[0].glAccount, '4000');
assert.ok(!Object.hasOwn(exported.data.Suppliers[0], 'approvalLog'));

const missingId = 'f'.repeat(24);
const orphanItem = {
  itemCode: 'ORPHAN-1', itemName: 'Item with missing customer', customerId: missingId,
  category: 'Transport', gstCode: 'Fixture GST', uom: 'Nos',
};
db.get('itemGroups').push({ _id: 'c'.repeat(24), code: 'TRN', name: 'Transport', subgroups: ['Road'] });
db.get('uoms').push({ _id: 'd'.repeat(24), name: 'Nos', isActive: true });
db.get('items').push({ ...orphanItem, _id: 'a'.repeat(24) });
db.get('items').push({ ...orphanItem, itemCode: 'LINKED-1', itemName: 'Item with customer', customerId: db.get('customers')[0]._id });
const itemExport = await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook?master=Items', { headers }));
assert.equal(itemExport.status, 200);
const { data: itemData } = await itemExport.json();
assert.equal(itemData.Items.length, 2);
assert.match(itemData.Items[0].customerId, /\[Missing link\] Customers/);
assert.equal(itemData.Items[1].customerId, 'Fixture customer');

const itemsSheet = { Items: sheet('Items', itemData.Items) };
const beforeBlockedImport = log.length;
const missingReport = await (await post('import', itemsSheet, 'Items', true)).json();
assert.equal(missingReport.results[0].status, 'invalid');
assert.match(missingReport.results[0].message, /missing from the Customers master.*row could not be imported/i);
assert.equal(missingReport.results[1].status, 'existing');
assert.equal(log.length, beforeBlockedImport);
db.set('items', []);
const missingByName = await (await post('preview', {
  Items: sheet('Items', [{ ...itemData.Items[0], customerId: 'Customer not migrated yet' }]),
}, 'Items')).json();
assert.match(missingByName.results[0].message, /"Customer not migrated yet" is missing from the Customers master/);
const fixedLink = await (await post('preview', {
  Items: sheet('Items', [{ ...itemData.Items[0], customerId: 'Fixture customer' }]),
}, 'Items')).json();
assert.equal(fixedLink.results[0].status, 'ready');
const blankLink = await (await post('preview', {
  Items: sheet('Items', [{ ...itemData.Items[0], customerId: null }]),
}, 'Items')).json();
assert.match(blankLink.issues[0], /Items, row 2.*Customers master.*could not be imported/);

db.get('rate-master')[0].locationRates[0].locationId = missingId;
const rateExport = await (await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook?master=Rate+Master', { headers }))).json();
assert.match(JSON.parse(rateExport.data['Rate Master'][0].locationRates)[0].locationName, /\[Missing link\] Locations/);
const missingRate = await (await post('preview', { 'Rate Master': sheet('Rate Master', rateExport.data['Rate Master']) }, 'Rate Master')).json();
assert.match(missingRate.results[0].message, /missing from the Locations master.*row could not be imported/i);
console.log('PASS: stale links remain in Excel exports and identify the missing master during import.');

const fail = await (await post('import', { Locations: [['name'], ['Good'], ['Reject at save'], ['Later']] })).json();
assert.equal(fail.remaining, 1);
assert.deepEqual(fail.results.map(row => row.status), ['created', 'failed']);
assert.equal(lock, null);
assert.ok(log.slice(7).every(entry => entry.migration === false));
assert.equal(db.get('locations').some(row => row.name === 'Later'), false);
console.log('PASS: workbook validation, Admin authorization, reference remapping, create-only retry, export, concurrent import lock and stop-on-failure (offline API doubles).');

const require = createRequire(import.meta.url);
const { transformSync } = require('next/dist/build/swc');
const toolbarSource = await readFile(new URL('../src/components/MasterWorkbook.jsx', import.meta.url), 'utf8');
const { code } = transformSync(toolbarSource, {
  filename: 'MasterWorkbook.jsx',
  jsc: { parser: { syntax: 'ecmascript', jsx: true }, transform: { react: { runtime: 'automatic' } } },
  module: { type: 'commonjs' },
});
const toolbar = { exports: {} };
vm.runInNewContext(code, {
  exports: toolbar.exports,
  require: name => name === '@/lib/masterWorkbook.mjs' ? config : require(name),
});
const MasterWorkbook = toolbar.exports.default;
const Access = toolbar.exports.MasterWorkbookAccess;
const renderToolbar = (key, isAdmin, props = {}) => renderToStaticMarkup(createElement(Access.Provider, { value: isAdmin },
  createElement(MasterWorkbook, { masterKey: key, ...props })));
assert.equal(renderToolbar('Items', false), '');
assert.equal(renderToolbar('Email & App Password Master', true), '');
assert.match(renderToolbar('Branches', true), /> Template</);
assert.match(renderToolbar('Branches', true), /Import Excel/);
assert.match(renderToolbar('Branches', true), /Export Excel/);
assert.doesNotMatch(renderToolbar('Customers', true, { legacyUpload: true }), /> Template</);
assert.match(renderToolbar('Customers', true, { legacyUpload: true }), /Import Excel/);
assert.doesNotMatch(renderToolbar('Items', true, { legacyUpload: true, workbookRef: { current: null } }), /Import Excel|> Template</);
assert.match(renderToolbar('Items', true, { legacyUpload: true, workbookRef: { current: null } }), /Export Excel/);
assert.equal(toolbar.exports.isJayaMasterWorkbook({ Sheets: { Items: {} } }), false);
assert.equal(toolbar.exports.isJayaMasterWorkbook({ Sheets: { Instructions: { A1: { v: 'JAYA master data' } } } }), true);
console.log('PASS: per-page Excel actions preserve existing template/import controls and are visible only to supported Admins.');
const renderMigration = admin => renderToStaticMarkup(createElement(Access.Provider, { value: admin },
  createElement(toolbar.exports.MasterDataMigration)));
assert.match(renderMigration(true), /Import All Masters/);
assert.match(renderMigration(true), /Export All Masters/);
assert.doesNotMatch(renderMigration(true), /Excel template|> Template<|Download Combined Template|type="checkbox"/);
assert.doesNotMatch(renderMigration(false), /Import All Masters|Export All Masters/);
assert.doesNotMatch(renderToolbar('Rate Master', true), /All masters workbook|Export All Masters|type="checkbox"/);
assert.match(renderToolbar('Rate Master', true), /type="file"[^>]*hidden|hidden=""[^>]*type="file"/);
console.log('PASS: combined migration is Admin-only, has two actions, and individual masters use native file selection.');

const XLSX = require('xlsx');
const masterSpecs = [config.masterByKey.get('Locations'), config.masterByKey.get('Customers')];
const serializeWorkbook = book => XLSX.read(XLSX.write(book, { bookType: 'xlsx', type: 'buffer' }));
const standardExport = serializeWorkbook(toolbar.exports.createMasterWorkbook(XLSX, masterSpecs, exported.data));
assert.deepEqual(standardExport.SheetNames, ['Locations', 'Customers']);
assert.equal(toolbar.exports.isJayaMasterWorkbook(standardExport), true);
delete standardExport.Custprops;
assert.equal(toolbar.exports.isJayaMasterWorkbook(standardExport), true);
assert.equal(toolbar.exports.isJayaMasterWorkbook({ Sheets: {
  Items: XLSX.utils.aoa_to_sheet([['Item Name', 'Item Group', 'Customer']]),
  Locations: XLSX.utils.aoa_to_sheet([['Location Name', 'State']]),
} }), false);
const template = serializeWorkbook(toolbar.exports.createMasterWorkbook(XLSX, masterSpecs));
assert.ok(template.SheetNames.includes('Instructions'));
const parsedExport = Object.fromEntries(standardExport.SheetNames.map(name => [
  name, XLSX.utils.sheet_to_json(standardExport.Sheets[name], { header: 1, defval: null, blankrows: true }),
]));
const exportPreview = await (await post('preview', parsedExport)).json();
assert.ok(exportPreview.results.length > 0);
assert.ok(exportPreview.results.every(row => row.status === 'existing'));
db.set('customers', []);
const restoredRows = await (await post('import', parsedExport, undefined, true)).json();
assert.equal(restoredRows.results.find(row => row.sheet === 'Customers').status, 'created');
assert.equal(db.get('customers')[0].glAccount, db.get('bank-head')[0]._id);
console.log('PASS: data-only Excel exports re-import correctly, preserve linked master names/codes and leave existing records in place.');

const templateDownload = await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook?format=template', { headers }));
assert.equal(templateDownload.status, 200);
const serverTemplate = XLSX.read(Buffer.from(await templateDownload.arrayBuffer()), { bookFiles: true });
assert.ok(serverTemplate.SheetNames.includes(config.rateSlabsSheet));
assert.ok(serverTemplate.SheetNames.includes(config.workbookLookupSheet));
assert.equal(serverTemplate.Workbook.Sheets.find(sheet => sheet.name === config.workbookLookupSheet).Hidden, 1);
const validationXml = name => {
  const path = 'xl/worksheets/sheet' + (serverTemplate.SheetNames.indexOf(name) + 1) + '.xml';
  return Buffer.from(serverTemplate.files[path].content).toString('utf8');
};
assert.match(validationXml('Items'), /type="list"/);
assert.match(validationXml('Ledger Accounts'), /type="list"/);
assert.match(validationXml(config.rateSlabsSheet), /<formula1>JayaRateTitles<\/formula1>/);
assert.ok(serverTemplate.Workbook.Names.some(name => name.Ref.includes(config.workbookLookupSheet)));
const liveOptions = XLSX.utils.sheet_to_json(serverTemplate.Sheets[config.workbookLookupSheet], { header: 1 }).flat();
for (const choice of ['Fixture customer', 'Transport', 'Road', 'Nos', 'Pune', 'REV']) {
  assert.ok(liveOptions.includes(choice), `Expected server option: ${choice}`);
}
const singleDownload = await route.namespace.GET(new NextRequest('http://localhost/api/master-workbook?format=template&master=Items', { headers }));
const singleTemplate = XLSX.read(Buffer.from(await singleDownload.arrayBuffer()));
assert.deepEqual(singleTemplate.SheetNames, ['Instructions', 'Items', config.workbookLookupSheet]);
const itemWithSelections = { ...orphanItem, itemCode: 'MATCH-1', customerId: 'Fixture customer', subgroup: 'Road' };
const dropdownImport = await (await post('import', { Items: sheet('Items', [itemWithSelections]) }, 'Items')).json();
assert.equal(dropdownImport.results[0].status, 'created');
assert.equal(db.get('items')[0].customerId, db.get('customers')[0]._id);
assert.equal(db.get('items')[0].category, 'Transport');
assert.equal(db.get('items')[0].subgroup, 'Road');
const rateImport = await (await post('import', {
  'Rate Master': sheet('Rate Master', [{ title: 'Dropdown rate', approvalOption: 'contract_rate', customerId: 'Fixture customer', branchId: 'HQ' }]),
  [config.rateSlabsSheet]: [config.rateSlabColumns, ['Dropdown rate', 'Pune', 0, 15, 150]],
}, 'Rate Master')).json();
assert.equal(rateImport.results[0].status, 'created');
assert.equal(db.get('rate-master').at(-1).locationRates[0].locationId, db.get('locations')[0]._id);
const newItem = { ...itemWithSelections, itemCode: 'NEW-1', itemName: 'New master seed', category: 'New group', subgroup: 'New subgroup', uom: 'New unit' };
const newMasters = {
  'Item Groups': sheet('Item Groups', [{ name: 'New group', code: 'NEW', subgroups: '["New subgroup"]' }]),
  UOM: sheet('UOM', [{ name: 'New unit' }]),
  Items: sheet('Items', [newItem]),
};
const freshPreview = await (await post('preview', newMasters)).json();
assert.ok(freshPreview.results.every(row => row.status === 'ready'));
const freshImport = await (await post('import', newMasters, undefined, true)).json();
assert.ok(freshImport.results.every(row => row.status === 'created'));
assert.equal(db.get('items').at(-1).category, 'New group');
assert.equal(db.get('items').at(-1).uom, 'New unit');
console.log('PASS: server dropdowns are embedded in single and combined templates, and chosen linked values import into Items and Rate Master.');
