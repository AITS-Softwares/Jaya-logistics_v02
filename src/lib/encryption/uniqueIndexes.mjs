import { BSON, MongoServerError } from 'mongodb';
import { createProtectedReads, makeProtectedMatcher, compareProtectedValues } from './protectedReads.mjs';
import { readDocumentPath } from './documentUpdates.mjs';

const mutationOptionsIndex = method => ['insertOne', 'insertMany'].includes(method) ? 1 : 2;
const numericType = value => typeof value === 'number' || ['Int32', 'Double', 'Long', 'Decimal128'].includes(value?._bsontype);
function equivalent(a, b, collation) {
  if (a == null || b == null) return a == null && b == null;
  if (typeof a === 'string' && typeof b === 'string') return compareProtectedValues(a, b, collation) === 0;
  if (numericType(a) && numericType(b)) {
    if (typeof a !== 'number' || typeof b !== 'number') throw new Error('A protected unique numeric index requires explicit BSON numeric normalization.');
    return a === b;
  }
  return BSON.serialize({ value: a }).equals(BSON.serialize({ value: b }));
}

// Randomized ciphertext cannot enforce plaintext unique keys. Serialize writes
// to each affected collection inside a MongoDB transaction, then validate the
// resulting plaintext keys before that transaction can commit. No business
// values are written to the lock collection, logs or error objects.
export function createEncryptedUniqueness({ client, database, collection, codec, guard, indexes }) {
  if (!indexes?.length) return null;
  if (!client?.startSession) throw new Error('Protected unique indexes require transaction-capable MongoDB sessions.');
  const locks = database.collection('_jaya_encryption_unique_locks');
  const name = collection.collectionName;
  const reads = createProtectedReads({ collection, codec, guard });
  let preparing;
  function prepareLock() {
    preparing ||= locks.updateOne({ _id: name }, { $setOnInsert: { version: 0 } }, { upsert: true })
      .catch(error => { preparing = undefined; if (error.code !== 11000) throw error; });
    return preparing;
  }
  async function validate(document, session) {
    for (const index of indexes) {
      const fields = Object.keys(index.key);
      const values = fields.map(field => readDocumentPath(document, field));
      if (values.some(Array.isArray)) throw new Error('A protected multikey unique index requires a dedicated key policy.');
      if (index.options.sparse && values.every(value => value === undefined)) continue;
      if (index.options.partialFilterExpression && !makeProtectedMatcher(index.options.partialFilterExpression, index.options.collation)(document)) continue;
      const scope = { _id: { $ne: document._id } };
      fields.forEach((field, position) => {
        try { guard.assertFilter({ [field]: null }); scope[field] = values[position] ?? null; } catch { /* Compare protected keys in memory. */ }
      });
      let scanned = 0, bytes = 0;
      const cursor = collection.find(scope, { session, maxTimeMS: 10000, ...(index.options.collation ? { collation: index.options.collation } : {}) });
      try {
        for await (const raw of cursor) {
          bytes += BSON.calculateObjectSize(raw);
          if (++scanned > 20000 || bytes > 64 * 1024 * 1024) throw new Error('Protected uniqueness validation exceeded its development scan budget.');
          const existing = await codec.decryptForApplication(raw);
          if (index.options.partialFilterExpression && !makeProtectedMatcher(index.options.partialFilterExpression, index.options.collation)(existing)) continue;
          if (fields.every((field, position) => equivalent(values[position], readDocumentPath(existing, field), index.options.collation))) {
            throw new MongoServerError({ errmsg: 'Duplicate value for a protected unique index.', code: 11000, keyPattern: index.key });
          }
        }
      } finally { await cursor.close(); }
    }
  }
  async function run(method, args, invoke) {
    if (method.startsWith('delete') || method === 'findOneAndDelete') return invoke(args);
    await prepareLock();
    const position = mutationOptionsIndex(method);
    const originalOptions = args[position] || {};
    async function operation(session) {
      const lock = await locks.updateOne({ _id: name }, { $inc: { version: 1 } }, { session });
      if (!lock.matchedCount) throw new MongoServerError({ errmsg: 'Restart the transaction to initialize its encryption lock.', code: 112, errorLabels: ['TransientTransactionError'] });
      const ids = new Map();
      const remember = id => { if (id != null) ids.set(BSON.serialize({ id }).toString('base64'), id); };
      if (!['insertOne', 'insertMany'].includes(method)) {
        const cursor = reads.find(args[0], { session, ...(originalOptions.sort ? { sort: originalOptions.sort } : {}),
          ...(originalOptions.collation ? { collation: originalOptions.collation } : {}) });
        try {
          for await (const document of cursor) {
            remember(document._id);
            if (!method.endsWith('Many')) break;
            if (ids.size > 20000) throw new Error('Protected unique update exceeded its development budget.');
          }
        } finally { await cursor.close(); }
      }
      const next = [...args]; next[position] = { ...originalOptions, session };
      const result = await invoke(next);
      remember(result?.insertedId); remember(result?.upsertedId); remember(result?.lastErrorObject?.upserted);
      remember(result?._id); remember(result?.value?._id);
      for (const id of Object.values(result?.insertedIds || {})) remember(id);
      for (const id of ids.values()) {
        const raw = await collection.findOne({ _id: id }, { session });
        if (raw) await validate(await codec.decryptForApplication(raw), session);
      }
      return result;
    }
    if (originalOptions.session?.inTransaction?.()) return operation(originalOptions.session);
    if (originalOptions.session) return originalOptions.session.withTransaction(() => operation(originalOptions.session));
    const session = client.startSession();
    try { return await session.withTransaction(() => operation(session)); }
    finally { await session.endSession(); }
  }
  return Object.freeze({ run });
}
