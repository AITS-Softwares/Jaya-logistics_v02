// Policies are derived from an explicitly supplied Mongoose schema, not field
// name guesses. Every stored leaf is protected unless it is an identity,
// password hash, version/timestamp or a reviewed plaintext control field.
// This module is pure: it never loads application models, environment or DBs.
export const ENCRYPTION_AREAS = Object.freeze([
  'customer-supplier-masters',
  'other-masters',
  'transactions',
  'payments-accounting',
  'users',
  'reports-history',
  'notifications-integrations',
]);

const identityTypes = new Set(['ObjectId', 'ObjectID']);
const builtInPlaintext = new Set(['_id', '__v', 'createdAt', 'updatedAt']);
const hashFields = new Set(['password', 'passwordHash']);
const unsafe = new Set(['__proto__', 'prototype', 'constructor']);

function validPath(value) {
  return typeof value === 'string' && value.length > 0 &&
    value.split('.').every(part => part && !unsafe.has(part) && !part.startsWith('$'));
}

export function buildSchemaEncryptionPolicy({ schema, modelName, area, plaintextPaths = [], passwordHashPaths = [] }) {
  if (!schema || typeof schema.eachPath !== 'function') throw new Error('A Mongoose schema is required.');
  if (typeof modelName !== 'string' || !modelName.trim()) throw new Error('An explicit model name is required.');
  if (!ENCRYPTION_AREAS.includes(area)) throw new Error('An explicit business encryption area is required.');
  if (!Array.isArray(plaintextPaths) || !Array.isArray(passwordHashPaths) ||
      [...plaintextPaths, ...passwordHashPaths].some(path => !validPath(path))) {
    throw new Error('Reviewed plaintext/hash paths must be explicit valid paths.');
  }
  const exempt = new Set(plaintextPaths);
  const hashes = new Set(passwordHashPaths);
  const fields = [];
  const plaintext = [];
  const visitedExemptions = new Set();

  function walk(current, prefix = '') {
    current.eachPath((name, type) => {
      // Mongoose adds a synthetic `$*` path for a Map's values. The owning
      // Map is already encrypted atomically; this is not a stored field.
      if (name.endsWith('.$*') && current.path(name.slice(0, -3))?.instance === 'Map') return;
      if (!validPath(name)) throw new Error('Unsafe schema field path.');
      const path = prefix ? `${prefix}.${name}` : name;
      if (exempt.has(path) || hashes.has(path)) {
        visitedExemptions.add(path);
        plaintext.push(Object.freeze({ path, reason: hashes.has(path) ? 'password-hash' : 'reviewed-control-field' }));
        return;
      }
      // Only user credential passwords are inferred as hashes. In other areas
      // a field named password may contain an integration/app credential and
      // must be encrypted rather than accidentally exempted.
      if (area === 'users' && !prefix && hashFields.has(name)) {
        plaintext.push(Object.freeze({ path, reason: 'password-hash' }));
        return;
      }
      if (builtInPlaintext.has(name) || identityTypes.has(type.instance) || type.options?.ref || type.options?.refPath) {
        plaintext.push(Object.freeze({ path, reason: 'identity-or-storage-metadata' }));
        return;
      }
      if (type.$isMongooseDocumentArray) {
        walk(type.schema, `${path}.*`);
      } else if (type.schema) {
        walk(type.schema, path);
      } else if (type.instance === 'Array' && identityTypes.has(type.caster?.instance)) {
        plaintext.push(Object.freeze({ path, reason: 'identity-or-storage-metadata' }));
      } else if (type.instance === 'Map') {
        // Unknown map keys cannot form an exhaustive static field policy. Keep
        // the map atomic; nested key updates must replace the protected map.
        fields.push(path);
      } else {
        // Includes Mixed snapshots/payloads, primitive arrays, strings, numbers,
        // booleans, business dates and opaque buffers. Protect copied report,
        // history and integration values independently of their source record.
        fields.push(path);
      }
    });
  }
  walk(schema);
  // Some schemas opt into virtuals in toObject(). If such display/alias values
  // reach a native write, protect the duplicated business value as well.
  for (const name of Object.keys(schema.virtuals || {})) {
    if (name === 'id' || !validPath(name)) continue;
    if (!fields.some(field => field === name || field.startsWith(`${name}.`) || name.startsWith(`${field}.`)) &&
        !plaintext.some(field => field.path === name)) fields.push(name);
  }
  for (const path of [...exempt, ...hashes]) {
    if (!visitedExemptions.has(path)) throw new Error(`Plaintext exemption is not a stored schema path: ${path}`);
  }
  if (!fields.length) throw new Error('Schema has no business fields to encrypt.');
  return Object.freeze({
    modelName,
    area,
    fields: Object.freeze(fields.sort()),
    plaintext: Object.freeze(plaintext.sort((a, b) => a.path.localeCompare(b.path))),
  });
}
