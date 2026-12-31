import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { Binary, UUID } from 'mongodb';
import { applicationEncryptionSettings, createEncryptedDatabase, attachEncryptedMongooseDatabase } from '../src/lib/encryption/applicationRuntime.mjs';
import { applicationPolicyResolver, prepareApplicationEncryptionIndexes } from '../src/lib/encryption/applicationPolicies.mjs';
import { createProtectedReads } from '../src/lib/encryption/protectedReads.mjs';
import { createQueryGuard } from '../src/lib/encryption/queryGuard.mjs';
import softDeletePlugin from '../src/lib/softDelete.js';

// No .env loading, network calls, real credentials or persisted test data.
// This fixture tests the real Mongoose casting/hydration boundary, while the
// encryption provider and MongoDB transport remain deliberately in memory.
test('nested protected projection fetches selected roots and returns only requested fields', async () => {
  let actualProjection;
  let closed = false;
  const reads = createProtectedReads({
    collection: { find(filter, options) {
      actualProjection = options.projection;
      return { async *[Symbol.asyncIterator]() { yield { _id: 1, header: { status: 'Approved', remarks: 'private' }, code: 'A' }; },
        async close() { closed = true; } };
    } },
    codec: { async decryptForApplication(document) { return document; } },
    guard: createQueryGuard(['header']),
  });
  const rows = await reads.find({}, { projection: { 'header.status': 1, code: 1, _id: 0 } }).toArray();
  assert.deepEqual(actualProjection, { header: 1, code: 1, _id: 0 });
  assert.deepEqual(rows, [{ header: { status: 'Approved' }, code: 'A' }]);
  assert.equal(closed, true);
});

test('index startup skips existing indexes and only creates a missing index', async () => {
  const schema = new mongoose.Schema({ name: String, code: String });
  schema.index({ code: 1 });
  schema.index({ createdAt: 1 });
  const calls = [];
  const database = {
    listCollections() { return { async toArray() { return [{ name: 'groups' }]; } }; },
    async createCollection() { throw new Error('Existing collection must not be recreated.'); },
    collection() { return {
      listIndexes() { return { async toArray() { return [{ name: 'code_1', key: { code: 1 } }]; } }; },
      async createIndex(key) { calls.push(key); },
    }; },
  };
  await prepareApplicationEncryptionIndexes(database, { Group: { modelName: 'Group', schema, collection: { name: 'groups' } } });
  assert.deepEqual(calls, [{ createdAt: 1 }]);
});

function fixtureProvider() {
  const values = new Map();
  return {
    async encrypt(value) {
      const bytes = Buffer.alloc(16); bytes.writeUInt32BE(values.size + 1, 12);
      values.set(bytes.toString('hex'), value);
      return new Binary(bytes, 6);
    },
    async decrypt(value) { return values.get(Buffer.from(value.value()).toString('hex')); },
  };
}
const keyId = new UUID('928f88b4-4f92-47ea-8bce-d963e16df442');

test('Mongoose soft-delete filtering and includeDeleted true/false work with encrypted reads',async()=>{
  const isolated=new mongoose.Mongoose(),connection=isolated.createConnection();connection.readyState=1;
  const rows=[],calls=[];
  const matching=filter=>rows.filter(row=>filter.isDeleted?.$ne===true ? row.isDeleted!==true : true);
  const native={
    async insertMany(documents){rows.push(...documents);return{acknowledged:true};},
    find(filter,options){calls.push({filter,options});const selected=matching(filter);return{async *[Symbol.asyncIterator](){yield* selected;},async close(){}};},
    async countDocuments(filter,options){calls.push({filter,options});return matching(filter).length;},
  };
  const nativeDb={databaseName:'offline_fixture',collection(){return native;}};connection.db=nativeDb;
  const schema=new isolated.Schema({name:String},{bufferCommands:false,autoCreate:false,autoIndex:false});schema.plugin(softDeletePlugin);
  const Model=connection.model('LoadingPanel',schema);
  attachEncryptedMongooseDatabase(connection,createEncryptedDatabase({database:nativeDb,clientEncryption:fixtureProvider(),keyId,resolvePolicy:applicationPolicyResolver(()=>connection.models)}));
  await Model.collection.insertMany([{_id:new mongoose.Types.ObjectId(),name:'Active',isDeleted:false},{_id:new mongoose.Types.ObjectId(),name:'Deleted',isDeleted:true}]);
  assert.deepEqual((await Model.find({}).setOptions({includeDeleted:false}).lean()).map(row=>row.name),['Active']);
  assert.deepEqual(calls.at(-1).filter,{isDeleted:{$ne:true}});assert.equal(Object.hasOwn(calls.at(-1).options,'includeDeleted'),false);
  assert.deepEqual((await Model.find({}).setOptions({includeDeleted:true}).lean()).map(row=>row.name),['Active','Deleted']);
  assert.deepEqual(calls.at(-1).filter,{});assert.equal(Object.hasOwn(calls.at(-1).options,'includeDeleted'),false);
  assert.equal(await Model.countDocuments({}).setOptions({includeDeleted:false}),1);
  assert.equal(await Model.countDocuments({}).setOptions({includeDeleted:true}),2);
  connection.readyState=0;
});

test('existing Mongoose save/find/lean/update paths cross the encrypted driver boundary', async () => {
  const isolated = new mongoose.Mongoose();
  const connection = isolated.createConnection();
  connection.readyState = 1;
  const rows = [];
  const nativeCollection = {
    async insertOne(row) { rows.push(row); return { acknowledged: true, insertedId: row._id }; },
    async findOne() { return rows[0] || null; },
    async updateOne(_filter, update) {
      Object.assign(rows[0], update.$set || {});
      return { acknowledged: true, matchedCount: 1, modifiedCount: 1 };
    },
    find() {
      return { async *[Symbol.asyncIterator]() { yield* rows; }, async close() {} };
    },
  };
  const nativeDb = { databaseName: 'offline_fixture', collection() { return nativeCollection; } };
  connection.db = nativeDb;
  const schema = new isolated.Schema({ name: String, amount: Number, status: String,
    companyId: isolated.Schema.Types.ObjectId }, { bufferCommands: false, autoCreate: false, autoIndex: false });
  const Model = connection.model('AdvancePayment', schema);
  const encryptedDb = createEncryptedDatabase({ database: nativeDb, clientEncryption: fixtureProvider(), keyId,
    resolvePolicy: applicationPolicyResolver(() => connection.models) });
  attachEncryptedMongooseDatabase(connection, encryptedDb);
  const input = new Model({ name: 'Party', amount: 12.5, status: 'active', companyId: new mongoose.Types.ObjectId() });
  await input.save();
  assert.equal(input.name, 'Party');
  assert.equal(rows[0].name.sub_type, 6);
  assert.equal(rows[0].amount.sub_type, 6);
  assert.equal(rows[0].status, 'active');
  const hydrated = await Model.findOne({ _id: input._id });
  assert.ok(hydrated instanceof Model);
  assert.equal(hydrated.name, 'Party');
  assert.equal(hydrated.amount, 12.5);
  assert.equal((await Model.findOne({ _id: input._id }).lean()).name, 'Party');
  await Model.updateOne({ _id: input._id }, { $set: { amount: 22.5 } });
  assert.equal(rows[0].amount.sub_type, 6);
  assert.equal((await Model.findOne({ _id: input._id })).amount, 22.5);
  assert.equal((await Model.find({ companyId: input.companyId }).lean())[0].name, 'Party');
  // Compiling a model after initialization must not acquire a raw collection.
  const Later = connection.model('BalancePayment', schema.clone());
  await Later.updateOne({ _id: input._id }, { $set: { amount: 30 } });
  assert.equal(rows[0].amount.sub_type, 6);
  assert.equal((await Model.findOne({ _id: input._id })).amount, 30);
  connection.readyState = 0;
});

test('one URI selects encryption only for the exact test database', () => {
  assert.equal(applicationEncryptionSettings({ MONGODB_URI: 'mongodb://original/jaya' }), null);
  assert.equal(applicationEncryptionSettings({ JAYA_FIELD_ENCRYPTION_MODE: 'development', MONGODB_URI: 'mongodb://original/jaya' }), null);
  assert.equal(applicationEncryptionSettings({ MONGODB_URI: 'mongodb://original/jaya', JAYA_ENCRYPTION_TEST_URI: 'mongodb://other/jaya_encryption_test_dev' }), null);
  assert.throws(() => applicationEncryptionSettings({ MONGODB_URI: 'mongodb://other/jaya_encryption_test_dev' }));
  assert.throws(() => applicationEncryptionSettings({ MONGODB_URI: 'mongodb://other/jaya_encryption_test_typo' }));
  const settings = applicationEncryptionSettings({ MONGODB_URI: 'mongodb://other/jaya_encryption_test_dev', NODE_ENV: 'development',
    JAYA_ENCRYPTION_TEST_KEY_ID: '3433c174-5dd4-4371-9fc3-deceda30dc4b',
    JAYA_ENCRYPTION_TEST_MASTER_KEY_FILE: 'C:/separate/master.key' });
  assert.equal(settings.uri, 'mongodb://other/jaya_encryption_test_dev');
  assert.equal(settings.database, 'jaya_encryption_test_dev');
  assert.equal(settings.readMode, 'encrypted-only');
});

test('unregistered raw collections and database command bypasses are blocked', () => {
  let driverCalls = 0;
  const db = createEncryptedDatabase({ database: { databaseName: 'offline_fixture', collection() { driverCalls++; return {}; } },
    clientEncryption: fixtureProvider(), keyId, resolvePolicy: () => null });
  assert.throws(() => db.collection('missing').find({}), /Missing encryption policy/);
  assert.throws(() => db.command({ find: 'missing' }), /bypass/);
  assert.throws(() => db.collection('__keyVault'));
  assert.equal(driverCalls, 0);
});

test('notification worker payloads encrypt while retry controls remain atomic', async () => {
  let write;
  const db = createEncryptedDatabase({ database: { databaseName: 'offline_fixture', collection() { return {
    async updateOne(filter, update) { write = update; return { modifiedCount: 1 }; },
  }; } }, clientEncryption: fixtureProvider(), keyId, resolvePolicy: applicationPolicyResolver() });
  await db.collection('notifications').updateOne({ pushState: 'pending' }, {
    $set: { message: 'Business details', reference: 'Customer', pushState: 'sending' }, $inc: { pushAttempts: 1 },
  });
  assert.equal(write.$set.message.sub_type, 6);
  assert.equal(write.$set.reference.sub_type, 6);
  assert.equal(write.$set.pushState, 'sending');
  assert.equal(write.$inc.pushAttempts, 1);
});
