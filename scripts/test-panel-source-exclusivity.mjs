import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { matches } from './workflow-role-harness.mjs';

const require = createRequire(import.meta.url);
const parser = require('@babel/parser');
const oid = (number) => number.toString(16).padStart(24, '0');
const user = { companyId: oid(1), activeOperatingCompanyId: oid(2) };
const scope = (identity, filter = {}) => ({ $and: [filter, { companyId: identity.companyId, subCompanyId: identity.activeOperatingCompanyId }] });
let database, versions, owners, attempts, sequence, nextId;
const clone = (value) => structuredClone(value);
const transient = () => Object.assign(new Error('WriteConflict'), { transient: true });

// Deterministic snapshot-isolation driver: concurrent writers wait for a source
// lock and then retry if their snapshot predates the winning commit. All data
// stays in memory; this does not connect to MongoDB or change production data.
function sessionFactory() {
  const session = { owned: [], touched: new Set(), data: null };
  session.withTransaction = async (work) => {
    for (let retry = 0; retry < 5; retry++) {
      attempts++;
      session.data = clone(database); session.versions = new Map(versions);
      session.touched = new Set(); session.owned = []; session.sequence = sequence;
      try {
        const result = await work(session);
        for (const key of session.touched) {
          const [name, id] = key.split(':');
          const record = session.data[name].find((item) => item._id === id);
          const position = database[name].findIndex((item) => item._id === id);
          if (position >= 0) database[name][position] = clone(record); else database[name].push(clone(record));
          versions.set(key, (versions.get(key) || 0) + 1);
        }
        sequence = session.sequence;
        return result;
      } catch (error) {
        if (!error.transient || retry === 4) throw error;
      } finally {
        for (const key of session.owned) { const owner = owners.get(key); if (owner?.session === session) { owners.delete(key); owner.release(); } }
      }
    }
  };
  session.endSession = async () => {};
  return session;
}
const mongoose = {
  isValidObjectId: (value) => /^[0-9a-f]{24}$/i.test(String(value)),
  startSession: async () => sessionFactory(),
  connection: { transaction: async (work) => { const session = sessionFactory(); return session.withTransaction(() => work(session)); } },
};
const modelNames = ['VehicleNegotiation', 'PricingPanel', 'LoadingPanel', 'PurchasePanel', 'AdvancePayment', 'ConsignmentNote', 'POD', 'BalancePayment'];
function model(name) {
  function Model(fields) {
    Object.assign(this, clone(fields));
    this._id ||= oid(++nextId);
  }
  Model.prototype.toObject = function () { return clone(Object.fromEntries(Object.entries(this).filter(([, value]) => typeof value !== 'function'))); };
  Model.prototype.set = function (path, value) { const keys = path.split('.'); let target = this; for (const key of keys.slice(0, -1)) target = target[key] ||= {}; target[keys.at(-1)] = value; };
  Model.prototype.$session = function () {};
  Model.prototype.save = async function ({ session }) {
    assert.ok(session, 'guard and persistence share a session');
    const record = this.toObject();
    const position = session.data[name].findIndex((item) => item._id === this._id);
    if (position >= 0) session.data[name][position] = record; else session.data[name].push(record);
    session.touched.add(`${name}:${this._id}`);
    return this;
  };
  const query = (filter, single) => {
    let session;
    return { select() { return this; }, session(value) { session = value; return this; }, async lean() {
      assert.ok(session, 'source and conflict reads use the save session');
      const rows = session.data[name].filter((item) => item.isDeleted !== true && matches(item, filter));
      return clone(single ? rows[0] || null : rows);
    } };
  };
  Model.find = (filter) => query(filter, false);
  Model.findOne = (filter) => query(filter, true);
  Model.updateOne = async (filter, update, { session, timestamps }) => {
    const source = session.data[name].find((item) => item.isDeleted !== true && matches(item, filter));
    if (!source) return { matchedCount: 0 };
    assert.equal(update.$inc.__v, 1);
    assert.equal(timestamps, false, 'locking must not change business timestamps');
    const key = `${name}:${source._id}`;
    const owner = owners.get(key);
    if (owner && owner.session !== session) await owner.done;
    if ((versions.get(key) || 0) !== (session.versions.get(key) || 0)) throw transient();
    if (!owners.has(key)) {
      let release; const done = new Promise((resolve) => { release = resolve; });
      owners.set(key, { session, release, done }); session.owned.push(key);
    }
    source.__v = (source.__v || 0) + 1; session.touched.add(key);
    return { matchedCount: 1 };
  };
  return Model;
}
const models = Object.fromEntries(modelNames.map((name) => [name, model(name)]));
const source = fs.readFileSync('src/lib/panelSourceExclusivity.js', 'utf8');
const dependencies = { mongoose, ...models, companyScopeFilter: scope };
const { assertPanelSourceAvailable: guard, withPanelSourceGuard: guardedWrite } = new Function(...Object.keys(dependencies), source.replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '') + '\nreturn { assertPanelSourceAvailable, withPanelSourceGuard };')(...Object.values(dependencies));
const saveSource = fs.readFileSync('src/lib/saveNumberedDocument.js', 'utf8').replace(/^import .*;\r?\n/gm, '').replace(/^export /gm, '');
const saveNumbered = new Function('mongoose', saveSource + '\nreturn saveNumberedDocument;')(mongoose);
const cases = [
  ['pricing', 'PricingPanel', 'pricingSerialNo', { orders: [{ vehicleNegotiationId: oid(10), vnnNumber: 'VNN-1' }] }, {}],
  ['loading', 'LoadingPanel', 'vehicleArrivalNo', { selectedVehicleNegotiation: { id: oid(10), vnnNo: 'VNN-1' }, vehicleNegotiationNo: 'VNN-1' }, {}],
  ['purchase', 'PurchasePanel', 'purchaseNo', { loadingInfoNo: 'LOAD-1' }, {}],
  ['advance', 'AdvancePayment', 'paymentNo', { purchaseId: oid(30), purchaseNo: 'PUR-1' }, {}],
  ['pod', 'POD', 'podNo', { purchaseNo: 'PUR-1' }, {}],
  ['balance', 'BalancePayment', 'balancePaymentNo', { podNo: 'POD-1' }, {}],
  ['lr', 'ConsignmentNote', 'lrNo', { loadingInfoNo: 'LOAD-1' }, { exclusiveLoading: true }],
];
function reset() {
  database = Object.fromEntries(modelNames.map((name) => [name, []])); versions = new Map(); owners = new Map(); attempts = 0; sequence = 0; nextId = 100;
  for (const [name, numberField, prefix, base] of [['VehicleNegotiation', 'vnnNo', 'VNN', 10], ['LoadingPanel', 'vehicleArrivalNo', 'LOAD', 20], ['PurchasePanel', 'purchaseNo', 'PUR', 30], ['POD', 'podNo', 'POD', 40]]) {
    for (let index = 0; index < 2; index++) database[name].push({ ...user, subCompanyId: user.activeOperatingCompanyId, _id: oid(base + index), [numberField]: `${prefix}-${index + 1}`, __v: 0 });
  }
}
async function create(test, fields = {}) {
  const [type, modelName, numberField, links, options] = test;
  const record = new models[modelName]({ companyId: user.companyId, subCompanyId: user.activeOperatingCompanyId, ...links, ...fields });
  return saveNumbered(record, async (session) => { await guard(user, type, record, session, options); return `${type}-${++session.sequence}`; }, [numberField]);
}
for (const test of cases) {
  reset();
  const target = test[1];
  const beforeCount = database[target].length;
  const results = await Promise.allSettled([create(test), create(test)]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1, `${test[0]}: exactly one concurrent request commits`);
  assert.equal(results.find((result) => result.status === 'rejected').reason.status, 409, test[0]);
  assert.equal(database[target].length, beforeCount + 1, test[0]);
  assert.equal(sequence, 1, 'losing request does not consume a document number');
  assert.ok(attempts >= 3, 'losing snapshot is retried before returning the conflict');
  assert.equal(owners.size, 0);
  const winner = database[target].at(-1);
  winner.isDeleted = true;
  await create(test);
  assert.equal(database[target].filter((record) => record.isDeleted !== true && record[test[2]]?.startsWith(test[0])).length, 1, 'deleted reservation can be replaced');
}
console.log('PASS: seven source relationships reject simultaneous creates, retry stale snapshots, release locks, preserve numbering and permit replacement after deletion.');

function linksFor(test, index) {
  return JSON.parse(JSON.stringify(test[3])
    .replaceAll(oid(10), oid(9 + index)).replaceAll(oid(30), oid(29 + index))
    .replaceAll('VNN-1', `VNN-${index}`).replaceAll('LOAD-1', `LOAD-${index}`)
    .replaceAll('PUR-1', `PUR-${index}`).replaceAll('POD-1', `POD-${index}`));
}
for (const test of cases) {
  reset();
  const existing = await create(test, linksFor(test, 2));
  const previous = existing.toObject();
  Object.assign(existing, clone(test[3]));
  const results = await Promise.allSettled([
    create(test),
    guardedWrite(user, test[0], existing, previous, (session) => existing.save({ session }), test[4]),
  ]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1, `${test[0]}: create versus relink`);
  assert.equal(results.find((result) => result.status === 'rejected').reason.status, 409);
  reset();
  for (const [name, numberField, prefix, base] of [['VehicleNegotiation', 'vnnNo', 'VNN', 10], ['LoadingPanel', 'vehicleArrivalNo', 'LOAD', 20], ['PurchasePanel', 'purchaseNo', 'PUR', 30], ['POD', 'podNo', 'POD', 40]]) {
    database[name].push({ companyId: user.companyId, subCompanyId: user.activeOperatingCompanyId, _id: oid(base + 2), [numberField]: `${prefix}-3`, __v: 0 });
  }
  const first = await create(test, linksFor(test, 2));
  const second = await create(test, linksFor(test, 3));
  const oldFirst = first.toObject(), oldSecond = second.toObject();
  Object.assign(first, clone(test[3])); Object.assign(second, clone(test[3]));
  const edits = await Promise.allSettled([
    guardedWrite(user, test[0], first, oldFirst, (session) => first.save({ session }), test[4]),
    guardedWrite(user, test[0], second, oldSecond, (session) => second.save({ session }), test[4]),
  ]);
  assert.equal(edits.filter((result) => result.status === 'fulfilled').length, 1, `${test[0]}: relink versus relink`);
  assert.equal(edits.find((result) => result.status === 'rejected').reason.status, 409);
}
reset();
assert.ok((await Promise.allSettled([create(cases[0]), create(cases[1])])).every((result) => result.status === 'fulfilled'), 'one VNN can independently have both Pricing and Loading');
console.log('PASS: create-versus-relink and relink-versus-relink races for all seven relationships; independent Pricing/Loading workflows remain allowed.');

// ID/number aliases, multiple source panels and legacy links.
reset();
await create(cases[0], { orders: [{ vehicleNegotiationId: oid(10) }, { vehicleNegotiationId: oid(10) }] });
await assert.rejects(create(cases[0], { orders: [{ vnnNumber: 'VNN-1' }] }), (error) => error.status === 409);
reset();
await create(cases[0], { orders: [{ vehicleNegotiationId: oid(11), vnnNumber: 'VNN-2' }, { vehicleNegotiationId: oid(10), vnnNumber: 'VNN-1' }] });
await assert.rejects(create(cases[0]), (error) => error.status === 409);
reset();
await create(cases[1], { vehicleNegotiationNo: '', selectedVehicleNegotiation: { id: oid(10) } });
await assert.rejects(create(cases[1], { selectedVehicleNegotiation: null }), (error) => error.status === 409);
reset();
await create(cases[3], { purchaseNo: '', header: { purchaseNo: 'PUR-1' } });
await assert.rejects(create(cases[3], { purchaseId: null }), (error) => error.status === 409);
reset();
await assert.rejects(create(cases[0], { orders: [{ vehicleNegotiationId: oid(10) }, { vehicleNegotiationId: oid(99) }] }), (error) => error.status === 409);
assert.equal(sequence, 0, 'unavailable source cannot be saved without a lock');
console.log('PASS: ID/number aliases, legacy references, repeated rows within one document, multi-VNN reservations and missing-source rollback.');

reset();
const existing = await create(cases[2]);
let writes = 0, sessionSeen;
await guardedWrite(user, 'purchase', existing, existing.toObject(), async (session) => { sessionSeen = session; writes++; return existing; });
assert.equal(sessionSeen, null, 'unchanged source edits preserve existing behavior');
assert.equal(writes, 1);
const previous = existing.toObject(); existing.loadingInfoNo = 'LOAD-2';
await guardedWrite(user, 'purchase', existing, previous, async (session) => { sessionSeen = session; return existing.save({ session }); });
assert.ok(sessionSeen);
await create(cases[2]); // Source LOAD-1 was released by the edit.
const prior = existing.toObject(); existing.loadingInfoNo = 'LOAD-1';
await assert.rejects(guardedWrite(user, 'purchase', existing, prior, (session) => existing.save({ session })), (error) => error.status === 409);
assert.equal(database.PurchasePanel.find((record) => record._id === existing._id).loadingInfoNo, 'LOAD-2', 'failed relink rolls back');
reset();
await create(cases[4], { podStatus: 'Rejected' });
await create(cases[4]);
reset();
// Row-based LRs remain independent on the same Loading Info; the existing
// order-row unique index (not this legacy loading guard) protects those rows.
await create([...cases[6].slice(0, 4), { exclusiveLoading: false }], { orderRowId: 'row-1' });
await create([...cases[6].slice(0, 4), { exclusiveLoading: false }], { orderRowId: 'row-2' });
assert.equal(database.ConsignmentNote.length, 2);
reset();
database.PurchasePanel.push({ companyId: oid(88), subCompanyId: user.activeOperatingCompanyId, _id: oid(89), loadingInfoNo: 'LOAD-1', purchaseNo: 'OTHER-TENANT' });
database.PurchasePanel.push({ companyId: user.companyId, subCompanyId: oid(87), _id: oid(90), loadingInfoNo: 'LOAD-1', purchaseNo: 'OTHER-COMPANY' });
await create(cases[2]);
await assert.rejects(guard(user, 'purchase', {}, null), /save transaction/);
console.log('PASS: unchanged-source edits, guarded relinking and rollback, rejected POD replacement, multiple LR rows and tenant/operating-company isolation.');

// Inspect executable AST nodes, not commented legacy route copies.
const routeFolders = { pricing: 'pricing-panel', loading: 'loading-panel', purchase: 'purchase-panel', advance: 'Advance-Payment', pod: 'pod-panel', balance: 'balance-payment', lr: 'consignment-note' };
function visit(node, callback) { if (!node || typeof node !== 'object') return; callback(node); for (const value of Object.values(node)) Array.isArray(value) ? value.forEach((child) => visit(child, callback)) : value && typeof value === 'object' && visit(value, callback); }
for (const [type, folder] of Object.entries(routeFolders)) {
  const code = fs.readFileSync(`src/app/api/${folder}/route.js`, 'utf8');
  const ast = parser.parse(code, { sourceType: 'module' });
  const calls = [];
  visit(ast, (node) => { if (node.type === 'CallExpression') calls.push(node); });
  const createCall = calls.find((node) => node.callee.name === 'saveNumberedDocument');
  assert.ok(createCall, type);
  let guardInsideAllocation = false;
  visit(createCall.arguments[1], (node) => { if (node.type === 'CallExpression' && node.callee.name === 'assertPanelSourceAvailable' && node.arguments[1].value === type) guardInsideAllocation = true; });
  assert.ok(guardInsideAllocation, `${type}: guard runs in numbering/save transaction`);
  assert.ok(calls.some((node) => node.callee.name === 'withPanelSourceGuard' && node.arguments[1].value === type), `${type}: edits wired`);
}
parser.parse(source, { sourceType: 'module' });
console.log('PASS: executable create/edit routes for all seven panels use the guard; all changed guard modules parse.');
