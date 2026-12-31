import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { Binary, UUID, ObjectId, Decimal128 } from 'mongodb';
import { createFieldCodec, isEncryptedValue } from '../src/lib/encryption/fieldCodec.mjs';
import { createEncryptedCollection } from '../src/lib/encryption/encryptedCollection.mjs';
import { createModelEncryptedStorage } from '../src/lib/encryption/modelStorage.mjs';
import { ENCRYPTION_AREAS, buildSchemaEncryptionPolicy } from '../src/lib/encryption/schemaPolicy.mjs';

// Offline storage-contract tests. This token provider deliberately performs NO
// cryptography. These tests neither connect to MongoDB nor prove app readiness.
function provider() {
  const values = new Map();
  return {
    async encrypt(value) {
      const token = Buffer.alloc(16);
      token.writeUInt32BE(values.size + 1, 12);
      values.set(token.toString('hex'), value);
      return new Binary(token, Binary.SUBTYPE_ENCRYPTED);
    },
    async decrypt(value) {
      const token = Buffer.from(value.value()).toString('hex');
      if (!values.has(token)) throw new Error('Unknown test ciphertext.');
      return values.get(token);
    },
  };
}
const keyId = new UUID('928f88b4-4f92-47ea-8bce-d963e16df442');

function fixture(fields = ['name', 'amount', 'snapshot']) {
  const calls = [];
  let documents = [];
  let closed = 0;
  const collection = {
    async insertOne(document, options) { calls.push(['insertOne', document, options]); documents.push(document); return { acknowledged: true, insertedId: document._id }; },
    async insertMany(batch, options) { calls.push(['insertMany', batch, options]); documents.push(...batch); return { acknowledged: true }; },
    async findOne(filter, options) { calls.push(['findOne', filter, options]); return documents[0] ?? null; },
    find(filter, options) {
      calls.push(['find', filter, options]);
      let position = 0;
      const cursor = {
        async next() { return documents[position++] ?? null; },
        async hasNext() { return position < documents.length; },
        async close() { closed++; },
        sort() { return cursor; }, project() { return cursor; },
        limit() { return cursor; }, skip() { return cursor; }, batchSize() { return cursor; },
        async *[Symbol.asyncIterator]() { while (position < documents.length) yield documents[position++]; },
      };
      return cursor;
    },
    async updateOne(...args) { calls.push(['updateOne', ...args]); return { modifiedCount: 1 }; },
    async updateMany(...args) { calls.push(['updateMany', ...args]); return { modifiedCount: 2 }; },
    async replaceOne(...args) { calls.push(['replaceOne', ...args]); return { modifiedCount: 1 }; },
    async findOneAndUpdate(filter, update, options) {
      calls.push(['findOneAndUpdate', filter, update, options]);
      return options.includeResultMetadata ? { ok: 1, value: documents[0] ?? null } : documents[0] ?? null;
    },
    async countDocuments(...args) { calls.push(['countDocuments', ...args]); return documents.length; },
    async deleteOne(...args) { calls.push(['deleteOne', ...args]); return { deletedCount: 1 }; },
    async deleteMany(...args) { calls.push(['deleteMany', ...args]); return { deletedCount: 2 }; },
    async bulkWrite(...args) { calls.push(['bulkWrite', ...args]); return { acknowledged: true }; },
  };
  const codec = createFieldCodec({ clientEncryption: provider(), keyId, fields });
  return { storage: createEncryptedCollection({ collection, codec, fields }), calls,
    documents: () => documents, closed: () => closed, collection, codec };
}

test('storage writes ciphertext and returns plaintext without mutating input', async () => {
  const f = fixture();
  const document = { _id: new ObjectId(), name: 'Example', amount: Decimal128.fromString('12.50'), snapshot: { rows: [{ quantity: 2 }] } };
  const session = {};
  await f.storage.insertOne(document, { session });
  assert.equal(document.name, 'Example');
  assert.ok(isEncryptedValue(f.documents()[0].name));
  assert.ok(isEncryptedValue(f.documents()[0].amount));
  assert.ok(isEncryptedValue(f.documents()[0].snapshot));
  assert.equal(f.calls[0][2].session, session);
  assert.deepEqual(await f.storage.findOne({ _id: document._id }), document);
});

test('all batch encryption finishes before the first write', async () => {
  const f = fixture();
  await assert.rejects(f.storage.insertMany([{ name: 'valid' }, { name: new Binary(Buffer.alloc(16), 6) }]));
  assert.equal(f.calls.length, 0);
  await assert.rejects(f.storage.bulkWrite([{ insertOne: { document: { name: 'valid' } } }, { updateOne: { filter: {}, update: { $inc: { amount: 1 } } } }]));
  assert.equal(f.calls.length, 0);
});

test('bulk writes protect inserts, replacements and updates and retain transaction sessions', async () => {
  const f = fixture();
  const session = {};
  await f.storage.bulkWrite([
    { insertOne: { document: { name: 'A' } } },
    { replaceOne: { filter: { _id: 1 }, replacement: { amount: 12 } } },
    { updateOne: { filter: { _id: 2 }, update: { $set: { name: 'B' } }, upsert: true } },
    { deleteOne: { filter: { _id: 3 } } },
  ], { session });
  const operations = f.calls[0][1];
  assert.ok(isEncryptedValue(operations[0].insertOne.document.name));
  assert.ok(isEncryptedValue(operations[1].replaceOne.replacement.amount));
  assert.ok(isEncryptedValue(operations[2].updateOne.update.$set.name));
  assert.equal(f.calls[0][2].session, session);
});

test('encrypted filters, sort and unsafe options never reach the driver', async () => {
  const f = fixture();
  assert.throws(() => f.storage.find({ name: /example/ }));
  assert.throws(() => f.storage.find({}, { sort: { amount: 1 } }));
  await assert.rejects(f.storage.updateOne({}, { $set: { name: 'A' } }, { arrayFilters: [] }));
  await assert.rejects(f.storage.deleteMany({ amount: { $gt: 0 } }));
  await assert.rejects(f.storage.bulkWrite([{ updateOne: { filter: {}, update: { $set: { name: 'A' } }, arrayFilters: [] } }]));
  assert.equal(f.calls.length, 0);
});

test('application middleware flags accept booleans and never reach the MongoDB driver', async () => {
  const f=fixture();
  const flags={includeDeleted:false,includeUnapprovedMasters:true,allowCancellationWrite:true,allowHardDelete:false};
  const filter={isDeleted:{$ne:true}};
  await f.storage.find(filter,{...flags,limit:10}).toArray();
  assert.deepEqual(f.calls.at(-1),['find',filter,{limit:10}]);
  await f.storage.countDocuments(filter,flags);
  assert.deepEqual(f.calls.at(-1),['countDocuments',filter,{}]);
  await f.storage.updateOne(filter,{$set:{name:'A'}},{...flags,upsert:false});
  assert.deepEqual(f.calls.at(-1)[1],filter);
  assert.deepEqual(f.calls.at(-1)[3],{upsert:false});
  for(const name of Object.keys(flags)){
    assert.throws(()=>f.storage.find({}, {[name]:'true'}),/must be boolean/);
  }
});

test('projections cannot slice ciphertext or introduce computed fields', () => {
  const f = fixture();
  assert.throws(() => f.storage.find({}, { projection: { 'snapshot.rows': 1 } }));
  assert.throws(() => f.storage.find({}, { projection: { alias: '$name' } }));
  assert.throws(() => f.storage.find({}, { projection: { name: { $slice: 1 } } }));
  assert.equal(f.calls.length, 0);
  assert.doesNotThrow(() => f.storage.find({}, { projection: { name: 1, _id: 0 } }));
});

test('cursor iteration, next and toArray decrypt documents and close on early exit', async () => {
  const f = fixture();
  await f.storage.insertMany([{ name: 'A' }, { name: 'B' }]);
  const cursor = f.storage.find({}).sort({ _id: 1 }).limit(2);
  assert.throws(() => cursor.sort({ name: 1 }));
  assert.equal((await cursor.next()).name, 'A');
  assert.equal(await cursor.hasNext(), true);
  assert.equal((await cursor.next()).name, 'B');
  assert.equal(await cursor.next(), null);
  assert.deepEqual(await f.storage.find({}).toArray(), [{ name: 'A' }, { name: 'B' }]);
  const before = f.closed();
  for await (const row of f.storage.find({})) { assert.equal(row.name, 'A'); break; }
  assert.equal(f.closed(), before + 1);
});

test('findOneAndUpdate decrypts driver document and metadata return formats', async () => {
  const f = fixture();
  await f.storage.insertOne({ name: 'A' });
  assert.deepEqual(await f.storage.findOneAndUpdate({}, { $set: { name: 'B' } }), { name: 'A' });
  assert.deepEqual(await f.storage.findOneAndUpdate({}, { $set: { name: 'B' } }, { includeResultMetadata: true }), { ok: 1, value: { name: 'A' } });
  assert.ok(isEncryptedValue(f.calls.at(-1)[2].$set.name));
});

test('missing documents stay null and native aggregation/raw handles are not exposed', async () => {
  const f = fixture();
  assert.equal(await f.storage.findOne({ _id: 1 }), null);
  assert.equal(await f.storage.countDocuments({}), 0);
  for (const name of ['aggregate', 'collection', 'mapReduce', 'raw', 'client']) assert.equal(f.storage[name], undefined);
  // Distinct is now a reviewed wrapper; protected fields must still be
  // rejected when application-side protected reads are not enabled.
  await assert.rejects(f.storage.distinct('name'), /protected field/);
});

const examples = {
  'customer-supplier-masters': { customerName: String, billingAddress: String, pan: String, bankDetails: mongoose.Schema.Types.Mixed, paymentTerms: String },
  'other-masters': { description: String, unitPrice: Number, warehouseLocation: String, vehicleNumber: String, ownerName: String },
  transactions: { orderRows: [{ quantity: Number, negotiatedRate: Number, remark: String }], loading: mongoose.Schema.Types.Mixed, lr: mongoose.Schema.Types.Mixed, pod: String },
  'payments-accounting': { amount: Number, balance: Number, bankReference: String, utr: String, deductions: mongoose.Schema.Types.Mixed },
  users: { name: String, email: String, mobileNumber: String, password: String },
  'reports-history': { rows: mongoose.Schema.Types.Mixed, summary: mongoose.Schema.Types.Mixed, before: mongoose.Schema.Types.Mixed, after: mongoose.Schema.Types.Mixed },
  'notifications-integrations': { message: String, payloadSnapshot: mongoose.Schema.Types.Mixed, response: mongoose.Schema.Types.Mixed, password: String },
};

for (const area of ENCRYPTION_AREAS) {
  test(`schema coverage and encryption composition: ${area}`, async () => {
    const schema = new mongoose.Schema({ ...examples[area], companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' }, status: String }, { timestamps: true });
    const f = fixture();
    const composed = createModelEncryptedStorage({ schema, modelName: 'OfflineFixture', area, collection: f.collection,
      clientEncryption: provider(), keyId, plaintextPaths: ['status'] });
    const policy = composed.policy;
    assert.equal(policy.area, area);
    assert.ok(policy.fields.length > 0);
    assert.ok(!policy.fields.includes('companyId'));
    assert.ok(!policy.fields.includes('status'));
    assert.ok(!policy.fields.includes('createdAt'));
    const row = { companyId: new ObjectId(), status: 'active', createdAt: new Date() };
    for (const path of Object.keys(examples[area])) {
      row[path] = path === 'orderRows' ? [{ quantity: 2, negotiatedRate: 12, remark: 'example' }] :
        examples[area][path] === Number ? 12.5 : examples[area][path] === mongoose.Schema.Types.Mixed ? { details: 'example' } : 'example';
    }
    if (area === 'users') row.password = '$2a$fixturehash';
    await composed.storage.insertOne(row);
    const raw = f.documents()[0];
    for (const field of Object.keys(examples[area])) {
      if (field === 'orderRows') assert.ok(isEncryptedValue(raw.orderRows[0].quantity));
      else if (area === 'users' && field === 'password') assert.equal(raw.password, row.password);
      else assert.ok(isEncryptedValue(raw[field]), field);
    }
    assert.deepEqual(await composed.storage.findOne({ companyId: row.companyId }), row);
  });
}

test('schema policies reject unknown exemptions and require an explicit business area', () => {
  const schema = new mongoose.Schema({ name: String });
  assert.throws(() => buildSchemaEncryptionPolicy({ schema, modelName: 'A', area: 'unknown' }));
  assert.throws(() => buildSchemaEncryptionPolicy({ schema, modelName: 'A', area: 'users', plaintextPaths: ['typo'] }));
});

test('reference arrays stay usable and arbitrary nested snapshots are protected atomically', () => {
  const schema = new mongoose.Schema({
    assignedAgents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CompanyUser' }],
    snapshot: mongoose.Schema.Types.Mixed,
    contacts: [{ email: String, name: String }],
    settings: { type: Map, of: String },
  });
  const policy = buildSchemaEncryptionPolicy({ schema, modelName: 'A', area: 'customer-supplier-masters' });
  assert.deepEqual(policy.fields, ['contacts.*.email', 'contacts.*.name', 'settings', 'snapshot']);
});
