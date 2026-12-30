import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const base = {
  ...process.env, JAYA_SOURCE_URI: 'mongodb://127.0.0.1:1/jaya',
  MONGODB_URI: 'mongodb://127.0.0.1:1/jaya_encrypted',
  JAYA_ENCRYPTION_KEY_ID: '00000000-0000-0000-0000-000000000001',
  JAYA_ENCRYPTION_MASTER_KEY_FILE: 'C:/outside/master.key',
};
function rejected(extraArgs, overrides, expected) {
  const result = spawnSync(process.execPath, ['--import', './scripts/register-alias-loader.mjs', './scripts/migrate-encrypted-production.mjs', ...extraArgs], {
    env: { ...base, ...overrides }, encoding: 'utf8', timeout: 15000,
  });
  assert.equal(result.error, undefined);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, expected);
}
test('production migration requires exact destination confirmation before apply', () => {
  rejected(['--apply'], {}, /explicit confirmation/);
});
test('production migration rejects original database as the destination', () => {
  rejected([], { MONGODB_URI: 'mongodb://127.0.0.1:1/jaya' }, /Destination URI must select jaya_encrypted/);
});
test('production migration rejects encrypted database as the source', () => {
  rejected([], { JAYA_SOURCE_URI: 'mongodb://127.0.0.1:1/jaya_encrypted' }, /Source URI must explicitly select/);
});
test('production migration rejects missing key configuration before connecting', () => {
  rejected([], { JAYA_ENCRYPTION_KEY_ID: '' }, /existing data-key UUID/);
});
