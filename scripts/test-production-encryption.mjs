import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { applicationEncryptionSettings, initializeApplicationEncryption } from '../src/lib/encryption/applicationRuntime.mjs';
import { isEncryptionTestConnection } from '../src/lib/encryption/developmentClient.mjs';
import { isFrappeConfigured } from '../src/lib/frappe-client.mjs';

const production = {
  NODE_ENV: 'production', MONGODB_URI: 'mongodb://127.0.0.1:27017/jaya_encrypted',
  JAYA_ENCRYPTION_KEY_ID: '3433c174-5dd4-4371-9fc3-deceda30dc4b',
  JAYA_ENCRYPTION_MASTER_KEY_FILE: path.resolve('..', 'external-test-only', 'master.key'),
};
test('production encrypted database uses one URI and its own key vault', () => {
  const result = applicationEncryptionSettings(production);
  assert.equal(result.uri, production.MONGODB_URI);
  assert.equal(result.database, 'jaya_encrypted');
  assert.equal(result.keyVaultNamespace, 'jaya_encrypted.__keyVault');
  assert.equal(result.testDatabase, false);
  assert.equal(result.readMode, 'encrypted-only');
});
test('original jaya stays unencrypted even with leftover encryption settings', () => {
  assert.equal(applicationEncryptionSettings({ ...production, MONGODB_URI: 'mongodb://127.0.0.1:27017/jaya' }), null);
});
test('runtime refuses attaching encrypted storage or key vaults to original jaya', async () => {
  const settings = applicationEncryptionSettings(production);
  await assert.rejects(initializeApplicationEncryption({ settings, database: { databaseName: 'jaya' } }), /selected encrypted database/);
  await assert.rejects(initializeApplicationEncryption({ settings: { ...settings, keyVaultNamespace: 'jaya.__keyVault' }, database: { databaseName: 'jaya_encrypted' } }), /selected encrypted database/);
});
test('production encryption rejects missing keys, development-key fallback, mixed reads and misspelled databases', () => {
  assert.throws(() => applicationEncryptionSettings({ ...production, JAYA_ENCRYPTION_KEY_ID: '' }));
  assert.throws(() => applicationEncryptionSettings({ ...production, JAYA_ENCRYPTION_MASTER_KEY_FILE: 'relative.key' }));
  assert.throws(() => applicationEncryptionSettings({ ...production, JAYA_ENCRYPTION_KEY_ID: '', JAYA_ENCRYPTION_TEST_KEY_ID: production.JAYA_ENCRYPTION_KEY_ID }));
  assert.throws(() => applicationEncryptionSettings({ ...production, JAYA_ENCRYPTION_READ_MODE: 'mixed' }));
  assert.throws(() => applicationEncryptionSettings({ ...production, MONGODB_URI: 'mongodb://127.0.0.1:27017/jaya_encrypted_typo' }));
});
test('test database also supports production builds but retains integration suppression', () => {
  const env = { ...production, MONGODB_URI: 'mongodb://127.0.0.1:27017/jaya_encryption_test_dev', FRAPPE_URL: 'https://erp.example.com', FRAPPE_API_KEY: 'fixture', FRAPPE_API_SECRET: 'fixture' };
  assert.equal(applicationEncryptionSettings(env).testDatabase, true);
  assert.equal(isEncryptionTestConnection(env), true);
  assert.equal(isFrappeConfigured(env), false);
  assert.equal(isEncryptionTestConnection(production), false);
  assert.equal(isFrappeConfigured({ ...env, MONGODB_URI: production.MONGODB_URI }), true);
});
