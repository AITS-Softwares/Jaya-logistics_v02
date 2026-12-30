import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { createFieldCodec, isEncryptedValue } from '../src/lib/encryption/fieldCodec.mjs';
import { openDevelopmentEncryptionClient } from '../src/lib/encryption/developmentClient.mjs';

// Never loads .env or falls back to the application's MONGODB_URI.
// Only temporary fixtures are written, and only after explicit opt-in.
const args = process.argv.slice(2);
if (!args.includes('--run')) {
  console.log('NOT RUN: real database testing requires --run and --confirm-db=EXACT_TEST_DATABASE.');
  process.exit(0);
}
const database = process.env.JAYA_ENCRYPTION_TEST_DATABASE;
if (args.find(arg => arg.startsWith('--confirm-db=')) !== `--confirm-db=${database}` || !database) {
  throw new Error('Explicit confirmation of the dedicated development database is required.');
}
const settings = {
  uri: process.env.JAYA_ENCRYPTION_TEST_URI,
  database,
  keyVaultNamespace: `${database}.__keyVault`,
  keyId: process.env.JAYA_ENCRYPTION_TEST_KEY_ID,
  masterKeyFile: process.env.JAYA_ENCRYPTION_TEST_MASTER_KEY_FILE,
};
let handle;
let collection;
let ownCollectionCreated = false;
let failed = false;
try {
  handle = await openDevelopmentEncryptionClient(settings);
  const fields = ['party.name', 'amount', 'rows.*.quantity', 'rows.*.remark'];
  const strict = createFieldCodec({ clientEncryption: handle.encryption, keyId: handle.keyId, fields });
  const mixed = createFieldCodec({ clientEncryption: handle.encryption, keyId: handle.keyId, fields, readMode: 'mixed' });
  const collectionName = `encryption_smoke_${randomUUID().replaceAll('-', '')}`;
  // createCollection fails if a collection unexpectedly already exists.
  collection = await handle.database.createCollection(collectionName);
  ownCollectionCreated = true;
  const input = {
    _id: new ObjectId(), fixture: true,
    party: { name: 'ENCRYPTION TEST ONLY' }, amount: 125.5,
    rows: [{ quantity: 2, remark: 'Disposable test fixture' }],
  };
  await collection.insertOne(await strict.encryptForStorage(input));
  const stored = await collection.findOne({ _id: input._id });
  assert.ok(isEncryptedValue(stored.party.name));
  assert.ok(isEncryptedValue(stored.amount));
  assert.ok(isEncryptedValue(stored.rows[0].quantity));
  assert.ok(isEncryptedValue(stored.rows[0].remark));
  assert.deepEqual(await strict.decryptForApplication(stored), input);

  await collection.updateOne({ _id: input._id }, await strict.encryptUpdateForStorage({
    $set: { amount: 200, 'rows.0.remark': 'Updated disposable fixture' },
  }));
  const updated = await collection.findOne({ _id: input._id });
  assert.ok(isEncryptedValue(updated.amount));
  assert.ok(isEncryptedValue(updated.rows[0].remark));
  const readable = await strict.decryptForApplication(updated);
  assert.equal(readable.amount, 200);
  assert.equal(readable.rows[0].remark, 'Updated disposable fixture');

  // Simulates a pre-migration record only in this newly created fixture collection.
  const legacy = { ...input, _id: new ObjectId() };
  await collection.insertOne(legacy);
  const oldRecord = await collection.findOne({ _id: legacy._id });
  await assert.rejects(strict.decryptForApplication(oldRecord), /Plaintext/);
  assert.deepEqual(await mixed.decryptForApplication(oldRecord), legacy);
  console.log('PASS: native encrypted writes, raw ciphertext, decryption, partial updates, and legacy-read modes.');
} catch (error) {
  failed = true;
  // Do not print connection strings, credentials, key material, or documents.
  console.error(`Integration failed (${error.name}${error.code ? `, code ${error.code}` : ''}). Check test settings and service availability.`);
} finally {
  try {
    if (ownCollectionCreated) await collection.drop();
  } catch {
    failed = true;
    console.error('Fixture cleanup failed; remove only the temporary encryption_smoke_* collection created by this run.');
  } finally {
    if (handle) await handle.close();
  }
}
if (failed) process.exitCode = 1;
