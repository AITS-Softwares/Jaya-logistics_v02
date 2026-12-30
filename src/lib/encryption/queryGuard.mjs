// Randomized CSFLE ciphertext cannot support application plaintext predicates.
// Call this before executing queries against a collection using this policy.
// This guard does not transform queries or install itself on MongoDB clients.
const forbiddenKeys = new Set(['__proto__', 'constructor', 'prototype']);

function parsePath(path) {
  if (typeof path !== 'string' || !path || path.split('.').some(p => !p || forbiddenKeys.has(p))) {
    throw new Error('Invalid field path in encryption policy or query.');
  }
  return path.split('.').filter(part => !/^\d+$/.test(part));
}

function overlaps(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== '*' && a[i] !== b[i]) return false;
  return true;
}

export function createQueryGuard(fields) {
  if (!Array.isArray(fields) || !fields.length) throw new Error('A field policy is required.');
  const policies = fields.map(parsePath).map(parts => parts.filter(p => p !== '*'));
  function checkPath(name) {
    const parts = parsePath(name);
    if (policies.some(policy => overlaps(policy, parts))) throw new Error(`Query operation is not supported on protected field: ${name}`);
  }
  function walk(query, prefix = '') {
    if (!query || typeof query !== 'object' || Array.isArray(query) || Object.getPrototypeOf(query) !== Object.prototype) {
      throw new Error('Only plain-object query filters are supported.');
    }
    for (const [key, value] of Object.entries(query)) {
      if (key === '$and' || key === '$or' || key === '$nor') {
        if (!Array.isArray(value) || !value.length) throw new Error('Logical queries require nonempty arrays.');
        for (const child of value) walk(child, prefix);
      } else if (key.startsWith('$')) {
        throw new Error(`Unsupported query operator: ${key}`);
      } else {
        const name = prefix ? `${prefix}.${key}` : key;
        checkPath(name);
        // A comparison of a parent object can include protected descendants;
        // checkPath catches the parent before inspecting its value.
      }
    }
  }
  return Object.freeze({
    assertFilter(filter) { walk(filter); },
    assertSort(sort) {
      if (!sort || Object.getPrototypeOf(sort) !== Object.prototype) throw new Error('Only object sort specifications are supported.');
      for (const [field, direction] of Object.entries(sort)) {
        checkPath(field);
        if (direction !== 1 && direction !== -1) throw new Error('Only ascending or descending sorts are supported.');
      }
    },
    assertProjection(projection) {
      if (!projection || Object.getPrototypeOf(projection) !== Object.prototype) throw new Error('Only plain projections are supported.');
      for (const [field, value] of Object.entries(projection)) {
        if (![0, 1, false, true].includes(value)) throw new Error('Computed and positional projections require a query rewrite.');
        if (field.split('.').some(part => part.startsWith('$'))) throw new Error('Positional projections are not supported.');
        const parts = parsePath(field);
        if (policies.some(policy => parts.length > policy.length && overlaps(policy, parts))) {
          throw new Error('Cannot project inside an encrypted value.');
        }
      }
    },
  });
}
