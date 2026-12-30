import test from 'node:test';
import assert from 'node:assert/strict';
import { decryptedCursor } from '../src/lib/encryption/decryptedCursor.mjs';
import { createProtectedReads } from '../src/lib/encryption/protectedReads.mjs';
import { createQueryGuard } from '../src/lib/encryption/queryGuard.mjs';

function cursor(documents) {
  return { closed: false, read: 0,
    async *[Symbol.asyncIterator]() { for (const row of documents) { this.read++; yield row; } },
    async close() { this.closed = true; },
  };
}

test('document decryption is bounded, concurrent and retains source order', async () => {
  const raw = cursor(Array.from({ length: 19 }, (_, id) => ({ id })));
  let active = 0, peak = 0;
  const codec = { async decryptForApplication(row) {
    peak = Math.max(peak, ++active);
    await new Promise(resolve => setImmediate(resolve));
    active--; return row;
  } };
  const rows = [];
  for await (const row of decryptedCursor(raw, codec)) rows.push(row.id);
  assert.deepEqual(rows, Array.from({ length: 19 }, (_, id) => id));
  assert.equal(peak, 8);
  assert.equal(raw.closed, true);
});

test('decryption failure closes cursor and never yields a raw batch', async () => {
  const raw = cursor([{ id: 1 }, { id: 2 }]);
  const rows = [];
  await assert.rejects(async () => {
    for await (const row of decryptedCursor(raw, { async decryptForApplication() { throw new Error('key failed'); } })) rows.push(row);
  }, /key failed/);
  assert.deepEqual(rows, []);
  assert.equal(raw.closed, true);
});

test('unsorted protected findOne stops after the matching batch', async () => {
  const raw = cursor(Array.from({ length: 100 }, (_, id) => ({ id, name: id === 2 ? 'match' : 'other' })));
  const reads = createProtectedReads({ collection: { find() { return raw; } },
    codec: { async decryptForApplication(row) { return row; } }, guard: createQueryGuard(['name']) });
  const rows = await reads.find({ name: 'match' }, { limit: 1 }).toArray();
  assert.deepEqual(rows, [{ id: 2, name: 'match' }]);
  assert.equal(raw.read, 8);
  assert.equal(raw.closed, true);
});

test('protected sort scans all matches before applying skip and limit', async () => {
  const raw = cursor([{ name: 'C' }, { name: 'A' }, { name: 'B' }]);
  const reads = createProtectedReads({ collection: { find() { return raw; } },
    codec: { async decryptForApplication(row) { return row; } }, guard: createQueryGuard(['name']) });
  assert.deepEqual(await reads.find({}, { sort: { name: 1 }, skip: 1, limit: 1 }).toArray(), [{ name: 'B' }]);
  assert.equal(raw.read, 3);
});
