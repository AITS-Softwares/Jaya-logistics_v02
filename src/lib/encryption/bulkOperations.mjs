export class EncryptedBulkWriteError extends Error {
  constructor(errors, result) {
    super('One or more encrypted bulk operations failed.');
    this.name = 'EncryptedBulkWriteError';
    this.code = errors[0].code;
    this.writeErrors = errors;
    this.result = result;
  }
}

export function validateBulkOperation(operation) {
  if (!operation || Object.getPrototypeOf(operation) !== Object.prototype || Object.keys(operation).length !== 1) throw new Error('Exactly one bulk operation is required.');
  const [name] = Object.keys(operation), value = operation[name];
  const allowed = name === 'insertOne' ? ['document'] : name === 'replaceOne' ? ['filter', 'replacement', 'upsert', 'collation'] :
    ['updateOne', 'updateMany'].includes(name) ? ['filter', 'update', 'upsert', 'collation'] :
      ['deleteOne', 'deleteMany'].includes(name) ? ['filter', 'collation'] : [];
  if (!allowed.length || !value || Object.getPrototypeOf(value) !== Object.prototype || Object.keys(value).some(key => !allowed.includes(key))) {
    throw new Error('Unsupported encrypted bulk operation.');
  }
  return { name, value };
}

// Preserve the caller's session and ordered/unordered behavior. Each operation
// goes through the same protected-write and uniqueness paths as normal APIs.
export async function executeEncryptedBulk(operations, options, invoke, preflight) {
  if (!Array.isArray(operations) || !operations.length) throw new Error('Nonempty bulk operations are required.');
  for (const operation of operations) {
    const parsed = validateBulkOperation(operation);
    await preflight(parsed.name, parsed.value);
  }
  const result = { acknowledged: true, insertedCount: 0, matchedCount: 0, modifiedCount: 0, deletedCount: 0,
    upsertedCount: 0, insertedIds: {}, upsertedIds: {} };
  const errors = [];
  for (let index = 0; index < operations.length; index++) {
    const { name, value } = validateBulkOperation(operations[index]);
    const opts = { ...options, ...(value.collation ? { collation: value.collation } : {}), ...(value.upsert !== undefined ? { upsert: value.upsert } : {}) };
    delete opts.ordered;
    try {
      const args = name === 'insertOne' ? [value.document, opts] : name === 'replaceOne' ? [value.filter, value.replacement, opts] :
        name === 'updateOne' || name === 'updateMany' ? [value.filter, value.update, opts] : [value.filter, opts];
      const current = await invoke(name, args);
      if (name === 'insertOne') { result.insertedCount++; result.insertedIds[index] = current.insertedId; }
      else if (name === 'deleteOne' || name === 'deleteMany') result.deletedCount += current.deletedCount || 0;
      else {
        result.matchedCount += current.matchedCount || 0;
        result.modifiedCount += current.modifiedCount || 0;
        result.upsertedCount += current.upsertedCount || (current.upsertedId != null ? 1 : 0);
        if (current.upsertedId != null) result.upsertedIds[index] = current.upsertedId;
      }
    } catch (error) {
      if (options.session?.inTransaction?.()) throw error;
      errors.push({ index, code: error.code || 8, errmsg: error.code === 11000 ? 'Duplicate protected master value.' : 'Encrypted bulk operation failed.' });
      if (options.ordered !== false) break;
    }
  }
  if (errors.length) throw new EncryptedBulkWriteError(errors, result);
  return result;
}
