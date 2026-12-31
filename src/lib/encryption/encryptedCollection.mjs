import { createQueryGuard } from './queryGuard.mjs';
import { createEncryptedArithmetic } from './encryptedArithmetic.mjs';
import { createProtectedReads, projectProtectedDocument } from './protectedReads.mjs';
import { createProtectedWrites } from './protectedWrites.mjs';
import { cloneDocument, validateDocumentUpdate } from './documentUpdates.mjs';
import { executeEncryptedBulk } from './bulkOperations.mjs';
import { BSON } from 'mongodb';

// Explicit driver boundary: documents are encrypted AFTER application/schema
// validation, and decrypted BEFORE hydration, business calculations or exports.
// Nothing is installed globally and importing this module never opens a DB.
export function createEncryptedCollection({ collection, codec, fields, allowProtectedReads = false }) {
  if (!collection || !codec || typeof codec.encryptForStorage !== 'function' ||
      typeof codec.decryptForApplication !== 'function' || typeof codec.encryptUpdateForStorage !== 'function') {
    throw new Error('A collection and configured field codec are required.');
  }
  const guard = createQueryGuard(fields);
  const arithmetic = createEncryptedArithmetic({ collection, codec, guard });
  const protectedReads = allowProtectedReads ? createProtectedReads({ collection, codec, guard }) : null;
  const protectedWrites = allowProtectedReads ? createProtectedWrites({ collection, codec, guard, fields }) : null;
  const applicationOptions = new Set(['includeUnapprovedMasters','includeDeleted','allowCancellationWrite','allowHardDelete']);
  const optionNames = new Set(['session', 'signal', 'maxTimeMS', 'comment', 'writeConcern', 'readConcern',
    'readPreference', 'sort', 'skip', 'limit', 'batchSize', 'projection', 'upsert', 'ordered',
    'returnDocument', 'returnOriginal', 'includeResultMetadata', 'collation', 'checkKeys', 'retryWrites',
    'serializeFunctions', 'ignoreUndefined', 'promoteLongs', 'promoteValues', 'promoteBuffers',
    'useBigInt64', 'bsonRegExp', 'enableUtf8Validation', 'forceServerObjectId', 'maxCommitTimeMS', ...applicationOptions]);

  function options(value = {}, { read = false, protectedRead = false } = {}) {
    if (!value || Object.getPrototypeOf(value) !== Object.prototype) throw new Error('Plain collection options are required.');
    for (const name of Object.keys(value)) {
      if (!optionNames.has(name)) throw new Error(`Unsupported encrypted collection option: ${name}`);
      if (applicationOptions.has(name) && value[name] !== undefined && typeof value[name] !== 'boolean') throw new Error(`${name} must be boolean.`);
    }
    if (value.sort && !protectedRead) guard.assertSort(value.sort);
    if (value.projection && !protectedRead) guard.assertProjection(value.projection);
    // A write projection could return only a portion of a protected object.
    // assertProjection rejects that shape for both reads and writes.
    if (!read && value.includeResultMetadata != null && typeof value.includeResultMetadata !== 'boolean') {
      throw new Error('includeResultMetadata must be boolean.');
    }
    const result = { ...value };
    // Mongoose approval/soft-delete/cancellation middleware has already used
    // these flags. Preserve its resulting filters and send only driver options.
    for (const name of applicationOptions) delete result[name];
    return result;
  }

  async function decrypt(document) {
    return document == null ? document : codec.decryptForApplication(document);
  }

  function wrapCursor(cursor) {
    // Keep the raw cursor private; never return native methods that could leak
    // ciphertext into app business logic or mutate an unchecked query.
    const wrapped = {
      async next() { return decrypt(await cursor.next()); },
      async hasNext() { return cursor.hasNext(); },
      async toArray() {
        const result = [];
        for await (const document of wrapped) result.push(document);
        return result;
      },
      async forEach(callback) {
        for await (const document of wrapped) await callback(document);
      },
      async close() { await cursor.close(); },
      sort(specification) { guard.assertSort(specification); cursor.sort(specification); return wrapped; },
      project(projection) { guard.assertProjection(projection); cursor.project(projection); return wrapped; },
      limit(count) { cursor.limit(count); return wrapped; },
      skip(count) { cursor.skip(count); return wrapped; },
      batchSize(count) { cursor.batchSize(count); return wrapped; },
      async *[Symbol.asyncIterator]() {
        try {
          for await (const document of cursor) yield await decrypt(document);
        } finally { await cursor.close(); }
      },
    };
    return Object.freeze(wrapped);
  }

  async function prepareOperation(operation) {
    if (!operation || Object.getPrototypeOf(operation) !== Object.prototype || Object.keys(operation).length !== 1) {
      throw new Error('Exactly one bulk operation is required.');
    }
    const [name] = Object.keys(operation);
    const value = operation[name];
    if (!value || Object.getPrototypeOf(value) !== Object.prototype) throw new Error('Invalid bulk operation.');
    const allowed = name === 'insertOne' ? ['document'] : name === 'replaceOne' ? ['filter', 'replacement', 'upsert', 'collation'] :
      ['updateOne', 'updateMany'].includes(name) ? ['filter', 'update', 'upsert', 'collation'] :
        ['deleteOne', 'deleteMany'].includes(name) ? ['filter', 'collation'] : [];
    if (!allowed.length || Object.keys(value).some(key => !allowed.includes(key))) throw new Error('Unsupported encrypted bulk operation.');
    if (name === 'insertOne') return { insertOne: { document: await codec.encryptForStorage(value.document) } };
    guard.assertFilter(value.filter);
    if (name === 'replaceOne') return { [name]: { ...value, replacement: await codec.encryptForStorage(value.replacement) } };
    if (name === 'updateOne' || name === 'updateMany') return { [name]: { ...value, update: await codec.encryptUpdateForStorage(value.update) } };
    return { [name]: { ...value } };
  }

  function needsWriteCompatibility(filter, update, opts) {
    return protectedWrites?.needsCompatibility(filter, update, opts);
  }
  async function returnedDocument(result, checked, project = false) {
    if (checked.includeResultMetadata) {
      const value = await decrypt(result?.value);
      return { ...result, value: project && value ? projectProtectedDocument(value, checked.projection) : value };
    }
    const value = await decrypt(result);
    return project && value ? projectProtectedDocument(value, checked.projection) : value;
  }
  const storage = Object.freeze({
    find(filter = {}, opts) {
      if (protectedReads) return protectedReads.find(filter, options(opts, { read: true, protectedRead: true }));
      guard.assertFilter(filter);
      return wrapCursor(collection.find(filter, options(opts, { read: true })));
    },
    async findOne(filter = {}, opts) {
      if (protectedReads) {
        const cursor = protectedReads.find(filter, { ...options(opts, { read: true, protectedRead: true }), limit: 1 });
        try { return await cursor.next(); } finally { await cursor.close(); }
      }
      guard.assertFilter(filter);
      return decrypt(await collection.findOne(filter, options(opts, { read: true })));
    },
    async insertOne(document, opts) {
      const checked = options(opts);
      const encrypted = await codec.encryptForStorage(document);
      return collection.insertOne(encrypted, checked);
    },
    async insertMany(documents, opts) {
      const checked = options(opts);
      if (!Array.isArray(documents) || !documents.length) throw new Error('Nonempty documents are required.');
      const encrypted = [];
      // Finish encryption of the entire batch before any document is written.
      for (const document of documents) encrypted.push(await codec.encryptForStorage(document));
      return collection.insertMany(encrypted, checked);
    },
    async updateOne(filter, update, opts) {
      if (needsWriteCompatibility(filter, update, opts)) return protectedWrites.execute('updateOne', filter, update, options(opts, { protectedRead: true }));
      guard.assertFilter(filter);
      const checked = options(opts);
      if (arithmetic.hasProtectedArithmetic(update)) return arithmetic.execute('updateOne', filter, update, checked);
      return collection.updateOne(filter, await codec.encryptUpdateForStorage(update), checked);
    },
    async updateMany(filter, update, opts) {
      if (needsWriteCompatibility(filter, update, opts)) return protectedWrites.execute('updateMany', filter, update, options(opts, { protectedRead: true }));
      guard.assertFilter(filter);
      const checked = options(opts);
      return collection.updateMany(filter, await codec.encryptUpdateForStorage(update), checked);
    },
    async replaceOne(filter, replacement, opts) {
      if (needsWriteCompatibility(filter, null, opts)) return protectedWrites.execute('replaceOne', filter, replacement, options(opts, { protectedRead: true }));
      guard.assertFilter(filter);
      const checked = options(opts);
      return collection.replaceOne(filter, await codec.encryptForStorage(replacement), checked);
    },
    async findOneAndUpdate(filter, update, opts) {
      if (needsWriteCompatibility(filter, update, opts)) {
        const checked = options(opts, { protectedRead: true });
        return returnedDocument(await protectedWrites.execute('findOneAndUpdate', filter, update, checked), checked, true);
      }
      guard.assertFilter(filter);
      const checked = options(opts);
      const result = arithmetic.hasProtectedArithmetic(update)
        ? await arithmetic.execute('findOneAndUpdate', filter, update, checked)
        : await collection.findOneAndUpdate(filter, await codec.encryptUpdateForStorage(update), checked);
      return checked.includeResultMetadata ? { ...result, value: await decrypt(result?.value) } : decrypt(result);
    },
    async findOneAndReplace(filter, replacement, opts) {
      if (needsWriteCompatibility(filter, null, opts)) {
        const checked = options(opts, { protectedRead: true });
        return returnedDocument(await protectedWrites.execute('findOneAndReplace', filter, replacement, checked), checked, true);
      }
      guard.assertFilter(filter);
      const checked = options(opts);
      const result = await collection.findOneAndReplace(filter, await codec.encryptForStorage(replacement), checked);
      return checked.includeResultMetadata ? { ...result, value: await decrypt(result?.value) } : decrypt(result);
    },
    async findOneAndDelete(filter, opts) {
      if (needsWriteCompatibility(filter, null, opts)) {
        const checked = options(opts, { protectedRead: true });
        return returnedDocument(await protectedWrites.execute('findOneAndDelete', filter, undefined, checked), checked, true);
      }
      guard.assertFilter(filter);
      const checked = options(opts);
      const result = await collection.findOneAndDelete(filter, checked);
      return checked.includeResultMetadata ? { ...result, value: await decrypt(result?.value) } : decrypt(result);
    },
    async countDocuments(filter = {}, opts) {
      if (protectedReads && !protectedReads.nativeSafe(filter, {})) {
        let count = 0;
        for await (const _row of protectedReads.find(filter, options(opts, { read: true, protectedRead: true }))) count++;
        return count;
      }
      guard.assertFilter(filter);
      return collection.countDocuments(filter, options(opts, { read: true }));
    },
    async distinct(field, filter = {}, opts) {
      if (typeof field !== 'string' || !field || field.split('.').some(part => !part || part.startsWith('$') || ['__proto__', 'constructor', 'prototype'].includes(part))) throw new Error('Invalid distinct field.');
      if (protectedReads && !protectedReads.nativeSafe({ $and: [filter, { [field]: { $exists: true } }] }, {})) {
        const values = new Map();
        function collect(value, parts) {
          if (Array.isArray(value)) { for (const item of value) collect(item, parts); return; }
          if (parts.length) { if (value != null) collect(value[parts[0]], parts.slice(1)); return; }
          if (value !== undefined) values.set(BSON.serialize({ value }).toString('base64'), value);
        }
        for await (const row of protectedReads.find(filter, options(opts, { read: true, protectedRead: true }))) collect(row, field.split('.'));
        return [...values.values()];
      }
      guard.assertFilter(filter);
      guard.assertFilter({ [field]: null });
      return collection.distinct(field, filter, options(opts, { read: true }));
    },
    async deleteOne(filter, opts) {
      if (needsWriteCompatibility(filter, null, opts)) return protectedWrites.execute('deleteOne', filter, undefined, options(opts, { protectedRead: true }));
      guard.assertFilter(filter);
      return collection.deleteOne(filter, options(opts));
    },
    async deleteMany(filter, opts) {
      if (needsWriteCompatibility(filter, null, opts)) return protectedWrites.execute('deleteMany', filter, undefined, options(opts, { protectedRead: true }));
      guard.assertFilter(filter);
      return collection.deleteMany(filter, options(opts));
    },
    async bulkWrite(operations, opts) {
      const checked = options(opts);
      if (allowProtectedReads) return executeEncryptedBulk(operations, checked, (name, args) => storage[name](...args), storage.preflightBulkOperation);
      if (!Array.isArray(operations) || !operations.length) throw new Error('Nonempty bulk operations are required.');
      const prepared = [];
      for (const operation of operations) prepared.push(await prepareOperation(operation));
      return collection.bulkWrite(prepared, checked);
    },
    async preflightBulkOperation(name, value) {
      if (name === 'insertOne') { await codec.encryptForStorage(value.document); return; }
      // Compile the filter without reading any records or creating a cursor on
      // the server. Cryptographic failures must also happen before bulk writes.
      if (protectedReads) protectedReads.find(value.filter, value.collation ? { collation: value.collation } : {});
      else guard.assertFilter(value.filter);
      if (name === 'replaceOne') { await codec.encryptForStorage(value.replacement); return; }
      if (name === 'updateOne' || name === 'updateMany') {
        validateDocumentUpdate(value.update);
        if (!needsWriteCompatibility(value.filter, value.update, {})) await codec.encryptUpdateForStorage(value.update);
        else {
          // Validate/encrypt each supplied $set object using a document shape
          // where possible. The full replacement is built only after a read.
          const values = value.update.$set || {};
          await codec.encryptForStorage(cloneDocument(Object.fromEntries(Object.entries(values).filter(([field]) => !field.includes('.')))));
        }
      }
    },
    // Aggregation and raw-command APIs are deliberately not exposed. The
    // selected menus calculate their reports from decrypted document reads.
  });
  return storage;
}
