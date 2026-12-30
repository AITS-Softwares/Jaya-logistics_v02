import path from 'node:path';
import { configuredMongoDatabase } from './developmentClient.mjs';

// Database selection is explicit and shared by the web process and workers.
// No connections, migrations or configuration changes occur in this function.
export function resolveEncryptionSettings(env = process.env) {
  if (!env.MONGODB_URI) return null;
  const database = configuredMongoDatabase(env.MONGODB_URI);
  const testDatabase = database === 'jaya_encryption_test_dev';
  const productionDatabase = database === 'jaya_encrypted';
  if (!testDatabase && !productionDatabase) {
    if (/^jaya_(encrypted|encryption)/.test(database)) throw new Error('Unsupported encrypted database name. Use jaya_encrypted or jaya_encryption_test_dev.');
    return null;
  }
  const keyId = env.JAYA_ENCRYPTION_KEY_ID || (testDatabase ? env.JAYA_ENCRYPTION_TEST_KEY_ID : undefined);
  const masterKeyFile = env.JAYA_ENCRYPTION_MASTER_KEY_FILE || (testDatabase ? env.JAYA_ENCRYPTION_TEST_MASTER_KEY_FILE : undefined);
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(keyId || '')) throw new Error('Configure JAYA_ENCRYPTION_KEY_ID for the selected encrypted database.');
  if (!masterKeyFile || !path.isAbsolute(masterKeyFile)) throw new Error('Configure an absolute JAYA_ENCRYPTION_MASTER_KEY_FILE outside the checkout.');
  const readMode = env.JAYA_ENCRYPTION_READ_MODE || 'encrypted-only';
  if (!['mixed', 'encrypted-only'].includes(readMode)) throw new Error('Invalid encryption read mode.');
  if (productionDatabase && readMode !== 'encrypted-only') throw new Error('jaya_encrypted requires encrypted-only reads.');
  return Object.freeze({ uri: env.MONGODB_URI, database, keyVaultNamespace: `${database}.__keyVault`, keyId, masterKeyFile, readMode, testDatabase });
}
