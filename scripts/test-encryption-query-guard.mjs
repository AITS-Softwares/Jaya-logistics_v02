import test from 'node:test';
import assert from 'node:assert/strict';
import { createQueryGuard } from '../src/lib/encryption/queryGuard.mjs';

const guard = createQueryGuard(['customerName', 'header.partyName', 'lines.*.amount']);

test('allows unrelated filters and sorts', () => {
  assert.doesNotThrow(() => guard.assertFilter({ companyId: 'x', $or: [{ status: 'open' }, { branchId: 'y' }] }));
  assert.doesNotThrow(() => guard.assertSort({ createdAt: -1 }));
});

test('blocks encrypted fields and parent objects across logical predicates', () => {
  for (const filter of [{ customerName: 'x' }, { header: { partyName: 'x' } }, { 'lines.amount': 2 }, { 'lines.0.amount': { $gt: 1 } }, { $or: [{ status: 'open' }, { 'header.partyName': /a/ }] }]) {
    assert.throws(() => guard.assertFilter(filter), /protected field/);
  }
});

test('blocks server sorting by protected paths', () => {
  assert.throws(() => guard.assertSort({ customerName: 1 }), /protected field/);
  assert.throws(() => guard.assertSort({ 'lines.amount': -1 }), /protected field/);
});

test('rejects unreviewed top-level operators and malformed filters', () => {
  for (const filter of [{ $expr: { $eq: ['$customerName', 'x'] } }, { $where: 'true' }, { $or: [] }, [], null]) assert.throws(() => guard.assertFilter(filter));
});
