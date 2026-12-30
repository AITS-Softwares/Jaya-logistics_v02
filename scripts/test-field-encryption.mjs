import test from 'node:test';
import assert from 'node:assert/strict';
import { Binary, ClientEncryption, Decimal128, MongoClient, ObjectId, UUID } from 'mongodb';
import { createFieldCodec, isEncryptedValue } from '../src/lib/encryption/fieldCodec.mjs';
import { validateDevelopmentEncryptionSettings } from '../src/lib/encryption/developmentClient.mjs';

// Offline adapter tests only. The fixture is deliberately NOT cryptography.
// Native CSFLE encryption/decryption needs an isolated MongoDB integration test.
const keyId = new UUID('928f88b4-4f92-47ea-8bce-d963e16df442');

test('installed native CSFLE library initializes without a database connection', async () => {
  const client = new MongoClient('mongodb://127.0.0.1:1/jaya_encryption_test_offline');
  try {
    // Disposable fixture bytes, never a real master key. No connect/encrypt call.
    const encryption = new ClientEncryption(client, {
      keyVaultNamespace: 'jaya_encryption_test_offline.__keyVault',
      kmsProviders: { local: { key: Buffer.alloc(96) } },
    });
    assert.equal(typeof encryption.encrypt, 'function');
    assert.equal(typeof encryption.decrypt, 'function');
  } finally { await client.close(); }
});
function fixture() {
  const stored = new Map();
  const calls = [];
  return {
    calls,
    async encrypt(value, options) {
      calls.push(options);
      const token = Buffer.alloc(16);
      token.writeUInt32BE(stored.size + 1, 12);
      stored.set(token.toString('hex'), value);
      return new Binary(token, Binary.SUBTYPE_ENCRYPTED);
    },
    async decrypt(value) {
      const key = Buffer.from(value.value()).toString('hex');
      if (!stored.has(key)) throw new Error('Fixture decryption failed.');
      return stored.get(key);
    },
  };
}
function codec(fields, options = {}) {
  const provider = fixture();
  return { provider, codec: createFieldCodec({ clientEncryption: provider, keyId, fields, ...options }) };
}

test('round trip preserves BSON values and does not mutate the original document', async () => {
  const { codec: c, provider } = codec(['name', 'amount', 'date', 'details']);
  const input = { _id: new ObjectId(), name: 'Test party', amount: Decimal128.fromString('123.45'), date: new Date('2026-01-01Z'), details: { address: 'Example', terms: ['cash'] } };
  const encrypted = await c.encryptForStorage(input);
  assert.equal(input.name, 'Test party');
  assert.equal(encrypted._id, input._id);
  for (const field of ['name', 'amount', 'date', 'details']) assert.ok(isEncryptedValue(encrypted[field]));
  assert.deepEqual(await c.decryptForApplication(encrypted), input);
  assert.ok(provider.calls.every(call => call.keyId === keyId && call.algorithm === 'AEAD_AES_256_CBC_HMAC_SHA_512-Random'));
});

test('nested arrays of records are transformed without losing neighboring fields', async () => {
  const { codec: c } = codec(['addresses.*.line', 'lines.*.amount']);
  const input = { addresses: [{ line: 'One', active: true }, { line: 'Two' }], lines: [{ amount: 0 }, { amount: 5 }] };
  const encrypted = await c.encryptForStorage(input);
  assert.ok(encrypted.addresses.every(a => isEncryptedValue(a.line)));
  assert.equal(encrypted.addresses[0].active, true);
  assert.deepEqual(await c.decryptForApplication(encrypted), input);
});

test('strict reads reject plaintext; migration-period reads explicitly allow legacy values', async () => {
  const { codec: strict } = codec(['pan']);
  await assert.rejects(strict.decryptForApplication({ pan: 'LEGACY' }), /Plaintext/);
  const { codec: mixed } = codec(['pan'], { readMode: 'mixed' });
  assert.deepEqual(await mixed.decryptForApplication({ pan: 'LEGACY' }), { pan: 'LEGACY' });
});

test('new writes encrypt values even in migration-period read mode', async () => {
  const { codec: c } = codec(['pan'], { readMode: 'mixed' });
  assert.ok(isEncryptedValue((await c.encryptForStorage({ pan: 'TEST' })).pan));
});

test('encryption failures never return a plaintext fallback', async () => {
  const c = createFieldCodec({ keyId, fields: ['pan'], clientEncryption: { async encrypt() { throw new Error('Key unavailable'); }, async decrypt() {} } });
  await assert.rejects(c.encryptForStorage({ pan: 'TEST' }), /Key unavailable/);
});

test('ciphertext cannot be encrypted twice and unknown ciphertext fails decryption', async () => {
  const { codec: c } = codec(['pan']);
  const encrypted = await c.encryptForStorage({ pan: 'TEST' });
  await assert.rejects(c.encryptForStorage(encrypted), /again/);
  await assert.rejects(c.decryptForApplication({ pan: new Binary(Buffer.alloc(16), Binary.SUBTYPE_ENCRYPTED) }), /decryption failed/);
});

test('missing, null and empty values have deliberate behavior', async () => {
  const { codec: c } = codec(['pan', 'nested.value', 'lines.*.amount']);
  assert.deepEqual(await c.encryptForStorage({ pan: null, nested: null, lines: [] }), { pan: null, nested: null, lines: [] });
  assert.ok(isEncryptedValue((await c.encryptForStorage({ pan: '' })).pan));
  assert.deepEqual(await c.encryptForStorage({}), {});
});

test('invalid and overlapping policies fail before any writes', () => {
  for (const fields of [[], ['_id'], ['__proto__.x'], ['a.constructor'], ['a..b'], ['a', 'a.b'], ['lines.*.amount', 'lines.0.amount']]) {
    assert.throws(() => createFieldCodec({ clientEncryption: fixture(), keyId, fields }));
  }
  assert.throws(() => createFieldCodec({ clientEncryption: fixture(), fields: ['pan'] }), /UUID/);
});

test('unexpected array shape and unsafe document properties are rejected', async () => {
  const { codec: c } = codec(['addresses.*.line']);
  await assert.rejects(c.encryptForStorage({ addresses: 'invalid' }), /array/);
  await assert.rejects(c.encryptForStorage(JSON.parse('{"__proto__":{"x":1}}')), /Unsafe/);
});

const settings = {
  uri: 'mongodb://127.0.0.1:27017/jaya_encryption_test_fixture',
  database: 'jaya_encryption_test_fixture',
  keyVaultNamespace: 'jaya_encryption_test_fixture.__keyVault',
  keyId: keyId.toHexString(),
  masterKeyFile: new URL(import.meta.url).pathname.startsWith('/D:') ? 'C:\\Jaya-Test-Secrets\\master.key' : '/private-test-secrets/master.key',
};

test('only an explicitly named development database can be configured', () => {
  assert.equal(validateDevelopmentEncryptionSettings(settings, { nodeEnv: 'development' }).database, settings.database);
  for (const database of ['jaya', 'admin', 'test', 'jaya_uat']) {
    assert.throws(() => validateDevelopmentEncryptionSettings({ ...settings, database }, { nodeEnv: 'development' }), /dedicated/);
  }
});

test('production mode, wrong database URI, wrong vault, and missing keys fail closed', () => {
  assert.throws(() => validateDevelopmentEncryptionSettings(settings, { nodeEnv: 'production' }), /production/);
  for (const patch of [{ uri: 'mongodb://127.0.0.1:27017/jaya' }, { keyVaultNamespace: 'jaya.__keyVault' }, { keyId: 'invalid' }, { keyId: undefined }, { keyId: null }, { masterKeyFile: './key' }]) {
    assert.throws(() => validateDevelopmentEncryptionSettings({ ...settings, ...patch }, { nodeEnv: 'development' }));
  }
});

test('partial updates protect exact fields and retain unrelated metadata', async () => {
  const { codec: c } = codec(['pan', 'header.partyName']);
  const input = { $set: { pan: 'TEST', 'header.partyName': 'Party', status: 'draft' } };
  const output = await c.encryptUpdateForStorage(input);
  assert.ok(isEncryptedValue(output.$set.pan));
  assert.ok(isEncryptedValue(output.$set['header.partyName']));
  assert.equal(output.$set.status, 'draft');
  assert.equal(input.$set.pan, 'TEST');
});

test('replacing a parent or array protects its nested policy fields', async () => {
  const { codec: c } = codec(['header.partyName', 'lines.*.amount']);
  const input = { $set: { header: { partyName: 'Party', status: 'draft' }, lines: [{ amount: 4, index: 0 }] } };
  const output = await c.encryptUpdateForStorage(input);
  assert.ok(isEncryptedValue(output.$set.header.partyName));
  assert.ok(isEncryptedValue(output.$set.lines[0].amount));
  assert.equal(output.$set.lines[0].index, 0);
  assert.equal(input.$set.lines[0].amount, 4);
});

test('array index updates and insert-only values are encrypted', async () => {
  const { codec: c } = codec(['lines.*.amount', 'pan']);
  const output = await c.encryptUpdateForStorage({ $set: { 'lines.2.amount': 0 }, $setOnInsert: { pan: 'TEST' } });
  assert.ok(isEncryptedValue(output.$set['lines.2.amount']));
  assert.ok(isEncryptedValue(output.$setOnInsert.pan));
});

test('updates cannot bypass encrypted array fields with non-index paths', async () => {
  const { codec: c } = codec(['lines.*.amount']);
  for (const path of ['lines.secret.amount', 'lines.01.amount', 'lines.-1.amount']) {
    await assert.rejects(c.encryptUpdateForStorage({ $set: { [path]: 123 } }), /numeric index/);
  }
});

test('unset remains supported without trying to encrypt deletion markers', async () => {
  const { codec: c } = codec(['header.partyName', 'pan']);
  const input = { $unset: { pan: '', header: '' } };
  assert.deepEqual(await c.encryptUpdateForStorage(input), input);
});

test('unsupported arithmetic, replacement and positional updates fail before storage', async () => {
  const { codec: c } = codec(['amount', 'lines.*.amount']);
  for (const update of [{}, [{ $set: { amount: 1 } }], { amount: 1 }, { $inc: { amount: 1 } }, { $addToSet: { lines: { amount: 2 } } }, { $set: { 'lines.$.amount': 2 } }, { $set: { 'lines.*.amount': 2 } }]) {
    await assert.rejects(c.encryptUpdateForStorage(update));
  }
});

test('document-array appends encrypt new business values and preserve the input', async () => {
  const { codec: c } = codec(['history.*.amount', 'history.*.reference']);
  const input = { $push: { history: { amount: 12, reference: 'UTR-example', sentAt: new Date() } } };
  const output = await c.encryptUpdateForStorage(input);
  assert.ok(isEncryptedValue(output.$push.history.amount));
  assert.ok(isEncryptedValue(output.$push.history.reference));
  assert.equal(input.$push.history.amount, 12);
  const batch = await c.encryptUpdateForStorage({ $push: { history: { $each: [{ amount: 1 }, { amount: 2 }], $slice: -20 } } });
  assert.ok(batch.$push.history.$each.every(row => isEncryptedValue(row.amount)));
  assert.equal(batch.$push.history.$slice, -20);
  await assert.rejects(c.encryptUpdateForStorage({ $push: { history: { $each: [], $sort: { amount: 1 } } } }));
});

test('editing inside ciphertext and conflicting updates fail closed', async () => {
  const { codec: c } = codec(['header']);
  for (const update of [{ $set: { 'header.partyName': 'Party' } }, { $unset: { 'header.partyName': '' } }, { $set: { header: {}, 'header.partyName': 'Party' } }, { $set: { header: {} }, $unset: { header: '' } }]) {
    await assert.rejects(c.encryptUpdateForStorage(update));
  }
});
