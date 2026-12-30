import { readFile, realpath, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { ClientEncryption, MongoClient, UUID } from 'mongodb';
import { configuredMongoDatabase } from '../src/lib/encryption/developmentClient.mjs';

const database = 'jaya_encrypted';
if (process.argv.slice(2).join(' ') !== '--confirm-target=jaya_encrypted') throw new Error('Explicit --confirm-target=jaya_encrypted is required.');
const uri = process.env.MONGODB_URI;
const keyPath = process.env.JAYA_ENCRYPTION_MASTER_KEY_FILE;
if (configuredMongoDatabase(uri) !== database || !keyPath || !path.isAbsolute(keyPath)) throw new Error('Set MONGODB_URI to jaya_encrypted and specify an absolute production master-key path.');
const directory = await realpath(path.dirname(keyPath));
const checkout = await realpath(process.cwd());
const relative = path.relative(checkout, directory);
if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('The key must be outside the checkout.');
const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
let masterKey;
try {
  await client.connect();
  const db = client.db(database);
  const vault = db.collection('__keyVault');
  const existing = await vault.findOne({ keyAltNames: 'jaya-production-fields-v1' });
  const collections = await db.listCollections({}, { nameOnly: true }).toArray();
  if (!existing) {
    for (const item of collections.filter(item => item.name !== '__keyVault' && !item.name.startsWith('system.'))) {
      if (await db.collection(item.name).findOne({}, { projection: { _id: 1 } })) throw new Error('Destination already contains business data; initialize/recover its original key rather than creating a new key.');
    }
  }
  try { masterKey = await readFile(keyPath); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    if (existing || await vault.findOne({})) throw new Error('A key vault already exists but its master key is missing. Restore the original key.');
    masterKey = randomBytes(96);
    await writeFile(keyPath, masterKey, { flag: 'wx', mode: 0o600 });
  }
  if (masterKey.length !== 96) throw new Error('The master key must contain 96 raw bytes.');
  await vault.createIndex({ keyAltNames: 1 }, { unique: true, partialFilterExpression: { keyAltNames: { $exists: true } } });
  const encryption = new ClientEncryption(client, { keyVaultNamespace: `${database}.__keyVault`, kmsProviders: { local: { key: masterKey } } });
  const keyId = existing?._id || await encryption.createDataKey('local', { keyAltNames: ['jaya-production-fields-v1'] });
  const probe = await encryption.encrypt('production-key-check', { keyId, algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Random' });
  if (await encryption.decrypt(probe) !== 'production-key-check') throw new Error('Key verification failed.');
  console.log('Production database and encryption key are ready.');
  console.log(`JAYA_ENCRYPTION_KEY_ID=${new UUID(keyId.value()).toHexString()}`);
} catch (error) {
  console.error(`Production key setup failed (${error.name}${error.code ? `, code ${error.code}` : ''}). No source database was accessed. Retain any created master-key file.`);
  if (error.name === 'Error') console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[URI redacted]'));
  process.exitCode = 1;
} finally {
  masterKey?.fill(0);
  await client.close();
}
