// Translate arithmetic on encrypted Number fields into encrypted $set updates.
// Compare the entire original BSON snapshot in MongoDB so concurrent writes
// cannot be overwritten. The comparison contains ciphertext, never plaintext.
export function createEncryptedArithmetic({ collection, codec, guard }) {
  function protectedField(field) {
    try { guard.assertFilter({ [field]: null }); return false; }
    catch (error) {
      if (error.message.startsWith('Query operation is not supported on protected field:')) return true;
      throw error;
    }
  }
  function hasProtectedArithmetic(update) {
    return ['$inc', '$mul'].some(operator => update?.[operator] &&
      Object.keys(update[operator]).some(protectedField));
  }
  function readPath(document, field) {
    let value = document;
    for (const part of field.split('.')) value = value?.[part];
    return value;
  }

  async function execute(method, filter, update, options) {
    if (options.upsert) throw new Error('Encrypted arithmetic upserts require an explicit document creation path.');
    const readOptions = Object.fromEntries(['session', 'signal', 'maxTimeMS', 'readPreference', 'readConcern', 'sort']
      .filter(key => options[key] !== undefined).map(key => [key, options[key]]));
    for (let attempt = 0; attempt < 5; attempt++) {
      const original = await collection.findOne(filter, readOptions);
      if (!original) return method === 'updateOne'
        ? { acknowledged: true, matchedCount: 0, modifiedCount: 0, upsertedCount: 0, upsertedId: null }
        : options.includeResultMetadata ? { ok: 1, value: null, lastErrorObject: { n: 0, updatedExisting: false } } : null;
      const plain = await codec.decryptForApplication(original);
      const translated = Object.fromEntries(Object.entries(update).map(([operator, values]) => [operator, { ...values }]));
      translated.$set ||= {};
      for (const operator of ['$inc', '$mul']) {
        for (const [field, operand] of Object.entries(update[operator] || {})) {
          if (!protectedField(field)) continue;
          if (Object.hasOwn(translated.$set, field)) throw new Error('Conflicting encrypted arithmetic update paths.');
          const previous = readPath(plain, field);
          if (typeof operand !== 'number' || !Number.isFinite(operand) ||
              (previous !== undefined && (typeof previous !== 'number' || !Number.isFinite(previous)))) {
            throw new Error('Encrypted arithmetic requires finite Number operands and values.');
          }
          const value = operator === '$inc' ? (previous ?? 0) + operand : (previous ?? 0) * operand;
          if (!Number.isFinite(value)) throw new Error('Encrypted arithmetic overflow.');
          translated.$set[field] = value;
          delete translated[operator][field];
        }
        if (translated[operator] && !Object.keys(translated[operator]).length) delete translated[operator];
      }
      const encrypted = await codec.encryptUpdateForStorage(translated);
      const compare = { $and: [filter, { _id: original._id }, { $expr: { $eq: ['$$ROOT', { $literal: original }] } }] };
      if (method === 'updateOne') {
        const result = await collection.updateOne(compare, encrypted, options);
        if (result.matchedCount) return result;
      } else {
        // Always request metadata internally to distinguish a lost comparison
        // from a successfully updated document omitted by a caller projection.
        const result = await collection.findOneAndUpdate(compare, encrypted, { ...options, includeResultMetadata: true });
        if (result?.lastErrorObject?.n || result?.value != null) return options.includeResultMetadata ? result : result.value;
      }
    }
    const error = new Error('The record changed concurrently. Retry the operation.');
    error.code = 'ENCRYPTED_WRITE_CONFLICT';
    throw error;
  }
  return Object.freeze({ hasProtectedArithmetic, execute });
}
