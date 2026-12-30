import { Binary } from 'mongodb';

// Development foundation only. Callers must explicitly integrate each write,
// read and query path; this module does not install global Mongoose hooks.
const algorithm = 'AEAD_AES_256_CBC_HMAC_SHA_512-Random';
const forbidden = new Set(['__proto__', 'prototype', 'constructor']);

function segments(path) {
  if (typeof path !== 'string' || !path.length) throw new Error('An encryption field path is required.');
  const parts = path.split('.');
  if (parts.some(part => !part || forbidden.has(part) || (part !== '*' && part.startsWith('$')))) {
    throw new Error('Invalid encryption field path.');
  }
  if (parts[0] === '_id') throw new Error('Document identity requires a separate query design.');
  return parts;
}

export function isEncryptedValue(value) {
  return value?._bsontype === 'Binary' && value.sub_type === Binary.SUBTYPE_ENCRYPTED;
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object') return false;
  return Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null;
}

function clone(value) {
  if (Array.isArray(value)) return value.map(clone);
  if (!isPlainObject(value)) return value;
  const result = {};
  for (const [key, item] of Object.entries(value)) {
    if (forbidden.has(key)) throw new Error('Unsafe document property.');
    result[key] = clone(item);
  }
  return result;
}

async function transformAt(value, parts, transform) {
  const [part, ...rest] = parts;
  if (part === '*') {
    if (!Array.isArray(value)) throw new Error('Encrypted wildcard fields require an array.');
    for (let index = 0; index < value.length; index++) {
      if (value[index] == null) continue;
      if (rest.length) await transformAt(value[index], rest, transform);
      else value[index] = await transform(value[index]);
    }
    return;
  }
  if (!isPlainObject(value)) throw new Error('Encrypted field traverses an unsupported document shape.');
  if (!Object.hasOwn(value, part)) return;
  if (value[part] == null) return;
  if (rest.length) await transformAt(value[part], rest, transform);
  else value[part] = await transform(value[part]);
}

export function createFieldCodec({ clientEncryption, keyId, fields, readMode = 'encrypted-only' }) {
  if (!clientEncryption || typeof clientEncryption.encrypt !== 'function' || typeof clientEncryption.decrypt !== 'function') {
    throw new Error('A configured MongoDB ClientEncryption instance is required.');
  }
  if (keyId?._bsontype !== 'Binary' || keyId.sub_type !== Binary.SUBTYPE_UUID) {
    throw new Error('An existing BSON UUID data encryption key identifier is required.');
  }
  if (!Array.isArray(fields) || !fields.length) throw new Error('An explicit encryption field policy is required.');
  if (!['mixed', 'encrypted-only'].includes(readMode)) throw new Error('Invalid encrypted read mode.');
  const paths = fields.map(segments);
  for (let i = 0; i < paths.length; i++) for (let j = i + 1; j < paths.length; j++) {
    const length = Math.min(paths[i].length, paths[j].length);
    if (paths[i].slice(0, length).every((part, index) => part === paths[j][index] || part === '*' || paths[j][index] === '*')) {
      throw new Error('Encryption field paths must not overlap.');
    }
  }

  async function transformDocument(document, transform) {
    if (!isPlainObject(document)) throw new Error('Encryption requires a plain BSON document.');
    const result = clone(document);
    // Policies cannot overlap, so independent field paths can be processed
    // concurrently without racing mutations. Bound native crypto work to
    // eight paths per document rather than launching hundreds at once.
    let nextPath = 0;
    await Promise.all(Array.from({ length: Math.min(8, paths.length) }, async () => {
      while (nextPath < paths.length) {
        const path = paths[nextPath++];
        await transformAt(result, path, transform);
      }
    }));
    return result;
  }

  async function encryptValue(value) {
    if (value == null) return value;
    if (isEncryptedValue(value)) throw new Error('Refusing to encrypt ciphertext again.');
    const encrypted = await clientEncryption.encrypt(value, { keyId, algorithm });
    if (!isEncryptedValue(encrypted)) throw new Error('Encryption did not return BSON ciphertext.');
    return encrypted;
  }

  async function decryptAdditionalValues(value, depth = 0) {
    if (depth > 100) throw new Error('Encrypted document nesting exceeds the supported depth.');
    if (isEncryptedValue(value)) return decryptAdditionalValues(await clientEncryption.decrypt(value), depth + 1);
    if (Array.isArray(value)) {
      const result = [];
      for (const item of value) result.push(await decryptAdditionalValues(item, depth + 1));
      return result;
    }
    if (isPlainObject(value)) {
      const result = {};
      for (const [field, item] of Object.entries(value)) {
        if (forbidden.has(field)) throw new Error('Unsafe decrypted document property.');
        result[field] = await decryptAdditionalValues(item, depth + 1);
      }
      return result;
    }
    return value;
  }

  function matchesPrefix(a, b) {
    return a.slice(0, Math.min(a.length, b.length)).every((part, index) => part === b[index] || (part === '*' && /^(0|[1-9]\d*)$/.test(b[index])));
  }

  return Object.freeze({
    async encryptForStorage(document) {
      return transformDocument(document, encryptValue);
    },
    async encryptUpdateForStorage(update) {
      if (!isPlainObject(update) || !Object.keys(update).length) throw new Error('An explicit modifier update is required.');
      const directOperators = ['$set', '$setOnInsert', '$unset'];
      const controlOperators = ['$inc', '$mul', '$min', '$max', '$currentDate', '$push', '$pull', '$addToSet', '$pop'];
      if (Object.keys(update).some(operator => ![...directOperators, ...controlOperators].includes(operator))) {
        throw new Error('Unsupported encrypted update operator.');
      }
      const result = clone(update);
      const seen = [];
      for (const [operator, values] of Object.entries(result)) {
        if (!isPlainObject(values)) throw new Error('Update modifiers require an object.');
        for (const [field, value] of Object.entries(values)) {
          if (field === '_id' && operator === '$setOnInsert') continue;
          const location = segments(field);
          if (location.includes('*')) throw new Error('Use concrete array indexes in updates.');
          // Wildcard segments represent arrays only. MongoDB permits numeric
          // array indices here, not arbitrary nested properties or positions.
          for (const policy of paths) {
            const length = Math.min(policy.length, location.length);
            for (let index = 0; index < length; index++) {
              const prefixMatches = policy.slice(0, index).every((part, pos) => part === location[pos] || (part === '*' && /^(0|[1-9]\d*)$/.test(location[pos])));
              if (prefixMatches && policy[index] === '*' && !/^(0|[1-9]\d*)$/.test(location[index])) {
                throw new Error('Encrypted array paths require a numeric index.');
              }
            }
          }
          if (seen.some(previous => {
            const size = Math.min(previous.length, location.length);
            return previous.slice(0, size).every((part, index) => part === location[index]);
          })) throw new Error('Conflicting update paths are not supported.');
          seen.push(location);
          const relevant = paths.filter(policy => matchesPrefix(policy, location));
          // Leases, retry counts and other explicitly unprotected controls can
          // retain their atomic MongoDB updates. Business arithmetic still
          // requires a transactional application rewrite; never $inc BinData.
          if (controlOperators.includes(operator)) {
            if (operator === '$push' && relevant.length) {
              // A document array remains an array when only its business
              // leaves are encrypted. Protect each newly appended record;
              // pushing into an atomically encrypted array is forbidden.
              if (relevant.some(policy => policy[location.length] !== '*')) {
                throw new Error('Replace an atomically encrypted array instead of pushing into ciphertext.');
              }
              let additions;
              if (isPlainObject(value) && Object.hasOwn(value, '$each')) {
                if (!Array.isArray(value.$each) || Object.keys(value).some(key => !['$each', '$position', '$slice'].includes(key))) {
                  throw new Error('Encrypted array pushes support $each, $position and $slice only.');
                }
                additions = value.$each;
              } else {
                additions = [value];
              }
              for (const policy of relevant) {
                await transformAt(additions, policy.slice(location.length), encryptValue);
              }
              if (!(isPlainObject(value) && Object.hasOwn(value, '$each'))) result[operator][field] = additions[0];
              continue;
            }
            if (relevant.length) throw new Error('This update operator cannot modify an encrypted business field.');
            continue;
          }
          for (const policy of relevant) {
            if (policy.length < location.length) {
              throw new Error('Cannot update inside an encrypted value; replace the protected value atomically.');
            }
            if (operator === '$unset') continue;
            if (policy.length === location.length) result[operator][field] = await encryptValue(value);
            else if (value != null) await transformAt(value, policy.slice(location.length), encryptValue);
          }
        }
      }
      return result;
    },
    async decryptForApplication(document) {
      const result = await transformDocument(document, async value => {
        if (value == null) return value;
        if (isEncryptedValue(value)) return clientEncryption.decrypt(value);
        if (readMode === 'mixed') return value;
        throw new Error('Plaintext encountered in an encrypted-only field.');
      });
      // A native worker can read a document whose full schema was registered
      // by the web app. Decode its additional ciphertext too, so copied user,
      // driver and integration fields never reach business logic as BinData.
      return decryptAdditionalValues(result);
    },
  });
}
