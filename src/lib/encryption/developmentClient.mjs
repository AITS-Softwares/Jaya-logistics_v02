import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { ClientEncryption, MongoClient, UUID } from 'mongodb';

// Parse through MongoDB's driver, not WHATWG URL: replica-set URIs may contain
// several host:port pairs. Constructing a client here does not connect to it.
// Never include an input URI or a native parser exception in the error output.
export function configuredMongoDatabase(uri) {
  if (typeof uri !== 'string' || !/^mongodb(?:\+srv)?:\/\//.test(uri)) {
    throw new Error('A MongoDB connection URI is required.');
  }
  try { return new MongoClient(uri).options.dbName; }
  catch { throw new Error('Invalid MongoDB connection URI. Check its database path and options.'); }
}

export function isEncryptionTestConnection(env = process.env) {
  return Boolean(env.MONGODB_URI) && configuredMongoDatabase(env.MONGODB_URI) === 'jaya_encryption_test_dev';
}

// Production/UAT activation requires a reviewed field/query policy and a
// migration rehearsal. Existing application settings are never modified here.
export function validateDevelopmentEncryptionSettings(settings, { nodeEnv = process.env.NODE_ENV } = {}) {
  if (nodeEnv === 'production') throw new Error('Development encryption cannot be activated in production mode.');
  const { uri, database, keyVaultNamespace, keyId, masterKeyFile } = settings || {};
  if (!/^jaya_encryption_test_[a-z0-9_]+$/.test(database || '')) {
    throw new Error('Use a dedicated jaya_encryption_test_* database.');
  }
  if (configuredMongoDatabase(uri) !== database) {
    throw new Error('The URI must explicitly select the dedicated encryption test database.');
  }
  if (keyVaultNamespace !== `${database}.__keyVault`) {
    throw new Error('The key vault must be inside the dedicated development database.');
  }
  if (typeof keyId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(keyId)) {
    throw new Error('An existing data encryption key UUID is required.');
  }
  if (!masterKeyFile || !path.isAbsolute(masterKeyFile)) throw new Error('Use an absolute path to a separately protected master key file.');
  return { uri, database, keyVaultNamespace, keyId, masterKeyFile };
}

export async function openDevelopmentEncryptionClient(settings, options = {}) {
  const config = validateDevelopmentEncryptionSettings(settings, options);
  const [workspace, keyFile] = await Promise.all([
    realpath(options.workspace || process.cwd()), realpath(config.masterKeyFile),
  ]);
  const relative = path.relative(workspace, keyFile);
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) {
    throw new Error('Keep the master key outside the application checkout.');
  }
  const localKey = await readFile(keyFile);
  if (localKey.length !== 96) {
    localKey.fill(0);
    throw new Error('The local development master key must contain exactly 96 raw bytes.');
  }
  let client;
  let encryption;
  try {
    client = new MongoClient(config.uri, { serverSelectionTimeoutMS: 10000 });
    encryption = new ClientEncryption(client, {
      keyVaultNamespace: config.keyVaultNamespace,
      kmsProviders: { local: { key: localKey } },
    });
    await client.connect();
    return {
      client, encryption, database: client.db(config.database), keyId: new UUID(config.keyId),
      async close() {
        // Node driver 6 ClientEncryption has no close() method. Its supplied
        // MongoClient is owned here and must be closed by this lifecycle.
        try { await client.close(); } finally { localKey.fill(0); }
      },
    };
  } catch {
    try { if (client) await client.close(); } finally { localKey.fill(0); }
    throw new Error('Unable to initialize the development encryption client. Verify its dependency, credentials and key configuration.');
  }
}
