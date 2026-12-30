import { BSON, ObjectId, MongoServerError } from 'mongodb';
import { createProtectedReads, makeProtectedMatcher } from './protectedReads.mjs';
import { applyDocumentUpdate, cloneDocument, seedUpsertDocument, validateDocumentUpdate } from './documentUpdates.mjs';

const readOptions = options => Object.fromEntries(['session', 'signal', 'maxTimeMS', 'readPreference', 'readConcern', 'sort', 'collation']
  .filter(key => options[key] !== undefined).map(key => [key, options[key]]));
const identity = document => BSON.serialize({ id: document._id }).toString('base64');
const emptyUpdate = () => ({ acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 0, upsertedId: null });
const same = (a, b) => BSON.serialize(a).equals(BSON.serialize(b));

// Used only when the native modifier/filter cannot operate on ciphertext.
// Full-document comparisons make each replacement/deletion conditional on the
// exact BSON snapshot that was decrypted and evaluated by the application.
export function createProtectedWrites({ collection, codec, guard, fields }) {
  async function* snapshots(filter, options) {
    const originals = new Map();
    const trackingCodec = { async decryptForApplication(raw) {
      originals.set(identity(raw), raw);
      return codec.decryptForApplication(raw);
    } };
    const reader = createProtectedReads({ collection, codec: trackingCodec, guard });
    const cursor = reader.find(filter, readOptions(options));
    try {
      for await (const plain of cursor) {
        const key = identity(plain), raw = originals.get(key);
        originals.delete(key);
        if (!raw) throw new Error('Missing encrypted write snapshot.');
        yield { plain, raw };
      }
    } finally { originals.clear(); await cursor.close(); }
  }

  function needsCompatibility(filter, update, options = {}) {
    try { guard.assertFilter(filter); if (options.sort) guard.assertSort(options.sort); if (options.projection) guard.assertProjection(options.projection); }
    catch { return true; }
    if (!update) return false;
    if (!update || Array.isArray(update) || typeof update !== 'object') return true;
    for (const [operator, values] of Object.entries(update)) {
      if (!['$set', '$setOnInsert', '$unset', '$inc', '$mul', '$min', '$max', '$currentDate', '$push', '$pull', '$addToSet', '$pop'].includes(operator)) return true;
      for (const field of Object.keys(values || {})) {
        const location = field.split('.');
        const relevant = fields.map(path => path.split('.')).filter(policy =>
          policy.slice(0, Math.min(policy.length, location.length)).every((part, index) => part === location[index] || part === '*'));
        if (relevant.some(policy => policy.length < location.length)) return true;
        if (!['$set', '$setOnInsert', '$unset'].includes(operator) && relevant.length) return true;
      }
    }
    return false;
  }

  async function execute(method, filter, value, options = {}) {
    const deletion = ['deleteOne', 'deleteMany', 'findOneAndDelete'].includes(method);
    const replacing = ['replaceOne', 'findOneAndReplace'].includes(method);
    const returning = method.startsWith('findOneAnd');
    const multiple = method === 'updateMany' || method === 'deleteMany';
    if (replacing && (!value || (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) || Object.keys(value).some(key => key.startsWith('$')))) {
      throw new Error('A plain replacement document is required.');
    }
    if (!deletion && !replacing) validateDocumentUpdate(value);
    // Compile before reads to reject executable/unsupported filters even when
    // a collection is empty. Native-safe predicates still retain driver types.
    const matches = makeProtectedMatcher(filter, options.collation);
    const totals = deletion ? { acknowledged: true, deletedCount: 0 } : emptyUpdate();
    const done = new Set();
    for (let attempt = 0; attempt < 5; attempt++) {
      let conflict = false;
      for await (const { plain, raw } of snapshots(filter, options)) {
        const token = identity(raw);
        if (done.has(token) || !matches(plain)) continue;
        const compare = { _id: raw._id, $expr: { $eq: ['$$ROOT', { $literal: raw }] } };
        let encrypted, changed = true;
        if (!deletion) {
          const next = replacing ? { ...cloneDocument(value), _id: value._id ?? plain._id } : applyDocumentUpdate(plain, value, options);
          if (!same({ id: plain._id }, { id: next._id })) throw new Error('Document identity cannot be changed.');
          changed = !same(plain, next);
          encrypted = changed ? await codec.encryptForStorage(next) : raw;
        }
        const writeOptions = Object.fromEntries(['session', 'signal', 'maxTimeMS', 'writeConcern', 'collation']
          .filter(key => options[key] !== undefined).map(key => [key, options[key]]));
        const result = deletion
          ? await collection.deleteOne(compare, writeOptions)
          : changed ? await collection.replaceOne(compare, encrypted, writeOptions) : { matchedCount: 1, modifiedCount: 0 };
        if (!(deletion ? result.deletedCount : result.matchedCount)) { conflict = true; if (!multiple) break; continue; }
        done.add(token);
        if (returning) {
          const after = !deletion && (options.returnDocument === 'after' || options.returnOriginal === false);
          const document = after ? encrypted : raw;
          return options.includeResultMetadata ? { ok: 1, value: document, lastErrorObject: { n: 1, ...(!deletion ? { updatedExisting: true } : {}) } } : document;
        }
        if (deletion) totals.deletedCount++;
        else { totals.matchedCount++; totals.modifiedCount += result.modifiedCount || 0; }
        if (!multiple) return totals;
      }
      if (!conflict) {
        if (!deletion && !done.size && options.upsert) {
          const seed = seedUpsertDocument(filter);
          const document = replacing ? { ...seed, ...cloneDocument(value) } : applyDocumentUpdate(seed, value, { ...options, inserting: true });
          document._id ??= new ObjectId();
          const encrypted = await codec.encryptForStorage(document);
          const result = await collection.insertOne(encrypted, Object.fromEntries(['session', 'signal', 'maxTimeMS', 'writeConcern']
            .filter(key => options[key] !== undefined).map(key => [key, options[key]])));
          if (returning) {
            const after = options.returnDocument === 'after' || options.returnOriginal === false;
            return options.includeResultMetadata
              ? { ok: 1, value: after ? encrypted : null, lastErrorObject: { n: 1, updatedExisting: false, upserted: result.insertedId } }
              : after ? encrypted : null;
          }
          return { ...emptyUpdate(), upsertedCount: 1, upsertedId: result.insertedId };
        }
        if (returning) return options.includeResultMetadata ? { ok: 1, value: null, lastErrorObject: { n: 0, updatedExisting: false } } : null;
        return totals;
      }
    }
    throw new MongoServerError({ errmsg: 'The encrypted record changed concurrently. Retry the operation.', code: 112, codeName: 'WriteConflict',
      ...(options.session?.inTransaction?.() ? { errorLabels: ['TransientTransactionError'] } : {}) });
  }
  return Object.freeze({ needsCompatibility, execute });
}
