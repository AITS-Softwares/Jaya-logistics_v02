import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { ClientEncryption, UUID } from 'mongodb';
import { resolveEncryptionSettings } from './runtimeSettings.mjs';
import { createFieldCodec } from './fieldCodec.mjs';
import { createEncryptedCollection } from './encryptedCollection.mjs';
import { createQueryGuard } from './queryGuard.mjs';
import { createEncryptedUniqueness } from './uniqueIndexes.mjs';
import { executeEncryptedBulk } from './bulkOperations.mjs';

// MONGODB_URI alone selects normal, test-encrypted or production-encrypted DB.
// No configuration is created, and importing this module does not connect.
export function applicationEncryptionSettings(env = process.env) {
  return resolveEncryptionSettings(env);
}

export function createEncryptedDatabase({ database, clientEncryption, keyId, resolvePolicy, readMode = 'encrypted-only', client }) {
  if (!database || typeof database.collection !== 'function' || typeof resolvePolicy !== 'function') {
    throw new Error('An application database and policy resolver are required.');
  }
  const collections = new Map();
  function collection(name) {
    if (typeof name !== 'string' || !name || name === '__keyVault') throw new Error('Invalid application collection.');
    if (collections.has(name)) return collections.get(name);
    // Resolve lazily: Next.js may compile a route/model after dbConnect().
    let resolved;
    function context() {
      const policy = resolvePolicy(name);
      if (!policy) throw new Error(`Missing encryption policy for collection: ${name}`);
      if (resolved?.policy === policy) return resolved;
      const native = database.collection(name);
      if (policy.technicalOnly === true || policy.passthrough === true) return (resolved = { native, policy, technicalOnly: true });
      const codec = createFieldCodec({ clientEncryption, keyId, fields: policy.fields, readMode });
      const guard = createQueryGuard(policy.fields);
      resolved = { native, policy, guard,
        unique: createEncryptedUniqueness({ client, database, collection: native, codec, guard, indexes: policy.uniqueIndexes }),
        storage: createEncryptedCollection({ collection: native, codec, fields: policy.fields, allowProtectedReads: true }) };
      return resolved;
    }
    const wrapped = new Proxy({}, {
      get(_target, property) {
        if (property === 'collectionName') return name;
        if (property === 'namespace') return `${database.databaseName}.${name}`;
        if (property === 'then' || typeof property === 'symbol') return undefined;
        return (...args) => {
          const current = context();
          if (current.technicalOnly) {
            const method = current.native[property];
            if (typeof method !== 'function') throw new Error('Unsupported technical collection operation.');
            return method.apply(current.native, args);
          }
          if (Object.hasOwn(current.storage, property)) {
            if (property === 'preflightBulkOperation') throw new Error('Bulk preparation is internal to application encryption.');
            const writes = ['insertOne', 'insertMany', 'updateOne', 'updateMany', 'replaceOne', 'bulkWrite',
              'deleteOne', 'deleteMany', 'findOneAndUpdate', 'findOneAndReplace', 'findOneAndDelete'];
            if (writes.includes(property)) {
              if (current.policy.readOnly) throw new Error(`A compiled model policy is required before writing ${name}.`);
              current.policy.validateWrite?.(property, args);
            }
            if (property === 'bulkWrite') return executeEncryptedBulk(args[0], args[1] || {},
              (method, values) => wrapped[method](...values), current.storage.preflightBulkOperation);
            if (writes.includes(property) && current.unique) return current.unique.run(property, args, values => current.storage[property](...values));
            return current.storage[property](...args);
          }
          if (['listIndexes', 'indexes', 'indexExists', 'indexInformation', 'estimatedDocumentCount'].includes(property)) {
            return current.native[property](...args);
          }
          if (property === 'createIndex') {
            current.guard.assertSort(args[0]);
            return current.native.createIndex(...args);
          }
          if (property === 'createIndexes') {
            for (const spec of args[0]) current.guard.assertSort(spec.key);
            return current.native.createIndexes(...args);
          }
          throw new Error(`Encrypted collection operation requires a query rewrite: ${String(property)}`);
        };
      },
    });
    collections.set(name, wrapped);
    return wrapped;
  }
  return new Proxy(database, {
    get(target, property) {
      if (property === 'collection') return collection;
      if (property === 'command' || property === 'aggregate' || property === 'watch' ||
          property === 'dropDatabase' || property === 'createCollection' || property === 'renameCollection') {
        return () => { throw new Error('Direct database commands bypass application encryption.'); };
      }
      const value = Reflect.get(target, property, target);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
}

export function attachEncryptedMongooseDatabase(connection, encryptedDatabase) {
  // Native collection methods run after Mongoose casting/validation and before
  // its hydration. This includes lean queries, populate and bulk writes.
  for (const collection of Object.values(connection.collections)) {
    if (collection.collection) collection.collection = encryptedDatabase.collection(collection.name);
  }
  // Models compiled subsequently obtain collections from this database too.
  connection.db = encryptedDatabase;
}

export async function initializeApplicationEncryption({ settings, client, database, resolvePolicy, workspace = process.cwd() }) {
  if (!settings || !['jaya_encrypted', 'jaya_encryption_test_dev'].includes(settings.database) ||
      database?.databaseName !== settings.database || settings.keyVaultNamespace !== `${settings.database}.__keyVault`) {
    throw new Error('Encryption runtime must use the selected encrypted database and its own key vault.');
  }
  const [projectDirectory, keyFile] = await Promise.all([realpath(workspace), realpath(settings.masterKeyFile)]);
  const relative = path.relative(projectDirectory, keyFile);
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) {
    throw new Error('Keep encryption keys outside the application checkout.');
  }
  const localKey = await readFile(keyFile);
  try {
    if (localKey.length !== 96) throw new Error('The local master key must contain exactly 96 raw bytes.');
    const encryption = new ClientEncryption(client, {
      keyVaultNamespace: settings.keyVaultNamespace,
      kmsProviders: { local: { key: localKey } },
    });
    const keyId = new UUID(settings.keyId);
    // Verify key availability and unwrap it without writing any business data.
    const probe = await encryption.encrypt('jaya-encryption-readiness', {
      keyId, algorithm: 'AEAD_AES_256_CBC_HMAC_SHA_512-Random',
    });
    if (await encryption.decrypt(probe) !== 'jaya-encryption-readiness') throw new Error('Encryption initialization failed.');
    return {
      database: createEncryptedDatabase({ database, clientEncryption: encryption, keyId, resolvePolicy, readMode: settings.readMode, client }),
      dispose() { localKey.fill(0); },
    };
  } catch (error) {
    localKey.fill(0);
    throw error;
  }
}
