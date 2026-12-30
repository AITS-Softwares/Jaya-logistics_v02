import sift from 'sift';
import { BSON } from 'mongodb';
import { isDeepStrictEqual } from 'node:util';
import { decryptedCursor } from './decryptedCursor.mjs';

const operators = new Set(['$and', '$or', '$nor', '$not', '$eq', '$ne', '$in', '$nin', '$gt', '$gte', '$lt', '$lte',
  '$exists', '$regex', '$options', '$size', '$all', '$elemMatch', '$mod', '$type']);
const unsafe = new Set(['__proto__', 'prototype', 'constructor']);
const plain = value => value && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

function validate(value, depth = 0) {
  if (depth > 80) throw new Error('Encrypted query nesting exceeds the supported depth.');
  if (typeof value === 'function') throw new Error('Executable predicates are not allowed in encrypted queries.');
  if (Array.isArray(value)) return value.forEach(item => validate(item, depth + 1));
  if (!plain(value)) return;
  for (const [key, item] of Object.entries(value)) {
    if (key.split('.').some(part => unsafe.has(part))) throw new Error('Unsafe encrypted query path.');
    if (key.startsWith('$') && !operators.has(key)) throw new Error(`Unsupported encrypted query operator: ${key}`);
    validate(item, depth + 1);
  }
}

function collationComparator(collation) {
  if (!collation || collation.locale === 'simple') return null;
  if (collation.backwards) throw new Error('Backward collation requires a dedicated encrypted query implementation.');
  return new Intl.Collator(collation.locale, {
    sensitivity: collation.caseLevel ? 'variant' : collation.strength === 1 ? 'base' : collation.strength === 2 ? 'accent' : 'variant',
    numeric: Boolean(collation.numericOrdering), ignorePunctuation: collation.alternate === 'shifted',
    ...(collation.caseFirst && collation.caseFirst !== 'off' ? { caseFirst: collation.caseFirst } : {}),
  });
}

function pathValue(document, path) {
  let value = document;
  for (const part of path.split('.')) value = value?.[part];
  return value;
}

function bsonRank(value) {
  if (value == null) return 0;
  if (typeof value === 'number') return 1;
  if (typeof value === 'string') return 2;
  if (value?._bsontype === 'ObjectId') return 3;
  if (typeof value === 'boolean') return 4;
  if (value instanceof Date) return 5;
  throw new Error('Encrypted sorting currently supports scalar strings, Numbers, ObjectIds, booleans and dates.');
}

function compare(left, right, collator) {
  const a = bsonRank(left), b = bsonRank(right);
  if (a !== b) return a - b;
  if (!a) return 0;
  if (a === 1 && (!Number.isFinite(left) || !Number.isFinite(right))) throw new Error('Nonfinite encrypted sort value.');
  if (a === 2 && collator) return collator.compare(left, right);
  if (a === 2) return Buffer.compare(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8'));
  if (a === 3) { left = left.toHexString(); right = right.toHexString(); }
  if (a === 5) { left = left.getTime(); right = right.getTime(); }
  return left === right ? 0 : left < right ? -1 : 1;
}

export function compareProtectedValues(left, right, collation) {
  return compare(left, right, collationComparator(collation));
}

export function makeProtectedMatcher(filter, collation) {
  validate(filter);
  const collator = collationComparator(collation);
  return sift(filter, collator ? { compare: (a, b) =>
    typeof a === 'string' && typeof b === 'string' ? collator.compare(a, b) === 0 : isDeepStrictEqual(a, b) } : {});
}

export function projectProtectedDocument(document, projection) {
  if (!projection || !Object.keys(projection).length) return document;
  const nonIdentity = Object.entries(projection).filter(([field]) => field !== '_id');
  const include = nonIdentity.some(([, value]) => Boolean(value)) || (!nonIdentity.length && Boolean(projection._id));
  const tree = {};
  for (const [field, value] of Object.entries(projection)) {
    if (field !== '_id' && Boolean(value) !== include) throw new Error('Mixed inclusion and exclusion projections are not supported.');
    if (field === '_id') continue;
    let branch = tree;
    const parts = field.split('.');
    for (let index = 0; index < parts.length; index++) {
      const part = parts[index];
      if (branch[part] === true) throw new Error('Conflicting encrypted projection paths.');
      if (index === parts.length - 1) {
        if (branch[part]) throw new Error('Conflicting encrypted projection paths.');
        branch[part] = true;
      } else branch = branch[part] ||= {};
    }
  }
  function apply(value, selection) {
    if (Array.isArray(value)) return value.map(item => apply(item, selection));
    if (!plain(value)) return value;
    const result = {};
    for (const [field, item] of Object.entries(value)) {
      const chosen = Object.hasOwn(selection, field) ? selection[field] : undefined;
      if (include ? !chosen : chosen === true) continue;
      result[field] = chosen && chosen !== true ? apply(item, chosen) : item;
    }
    return result;
  }
  const result = apply(document, tree);
  if (projection._id === 0 || projection._id === false) delete result._id;
  else if (document._id !== undefined) result._id = document._id;
  return result;
}

export function createProtectedReads({ collection, codec, guard, maxDocuments = 20000, maxBytes = 64 * 1024 * 1024 }) {
  function nativeSafe(filter, options) {
    try {
      guard.assertFilter(filter);
      if (options.sort) guard.assertSort(options.sort);
      if (options.projection) guard.assertProjection(options.projection);
      return true;
    } catch { return false; }
  }
  function pushdown(filter) {
    const clauses = [];
    for (const [field, value] of Object.entries(filter)) {
      if (field === '$and') {
        for (const child of value) { const safe = pushdown(child); if (Object.keys(safe).length) clauses.push(safe); }
      } else if (field === '$or') {
        const children = value.map(pushdown);
        if (children.every(child => Object.keys(child).length)) clauses.push({ $or: children });
      } else {
        try { guard.assertFilter({ [field]: value }); clauses.push({ [field]: value }); } catch { /* Evaluate after decryption. */ }
      }
    }
    return clauses.length === 0 ? {} : clauses.length === 1 ? clauses[0] : { $and: clauses };
  }
  function validateOptions(options) {
    if (options.sort) for (const [field, direction] of Object.entries(options.sort)) {
      validate({ [field]: null });
      if (direction !== 1 && direction !== -1) throw new Error('Only numeric ascending/descending sorts are supported.');
    }
    if (options.projection) for (const [field, value] of Object.entries(options.projection)) {
      validate({ [field]: null });
      if (field.split('.').some(part => part.startsWith('$')) || ![0, 1, true, false].includes(value)) {
        throw new Error('Only explicit field projections are supported for protected reads.');
      }
    }
    for (const key of ['skip', 'limit', 'batchSize']) if (options[key] != null && (!Number.isSafeInteger(options[key]) || options[key] < 0)) {
      throw new Error(`Invalid encrypted cursor ${key}.`);
    }
  }

  function find(filter = {}, initialOptions = {}) {
    validate(filter);
    if (!plain(filter)) throw new Error('An object query filter is required.');
    const options = { ...initialOptions };
    validateOptions(options);
    let iterator, lookahead, closed = false;
    async function* run() {
      // A projection into an encrypted object needs application projection,
      // but does not require a collection scan when the filter/sort are safe.
      if (nativeSafe(filter, { ...options, projection: undefined })) {
        const directProjection = nativeSafe(filter, options);
        const nativeOptions = { ...options };
        if (!directProjection) {
          // A nested selection such as header.status must fetch the encrypted
          // parent. Retain the other selected roots instead of fetching and
          // decrypting every field in the transaction document.
          const selected = Object.entries(options.projection || {}).filter(([field]) => field !== '_id');
          if (selected.length && selected.every(([, value]) => Boolean(value))) {
            nativeOptions.projection = Object.fromEntries(selected.map(([field]) => [field.split('.')[0], 1]));
            if (options.projection._id === 0 || options.projection._id === false) nativeOptions.projection._id = 0;
          } else delete nativeOptions.projection;
        }
        const cursor = collection.find(filter, nativeOptions);
        try {
          for await (const plain of decryptedCursor(cursor, codec, { batchSize: options.limit ? Math.min(options.limit, 8) : 8 })) {
            yield directProjection ? plain : projectProtectedDocument(plain, options.projection);
          }
        }
        finally { await cursor.close(); }
        return;
      }
      const collator = collationComparator(options.collation);
      const matches = makeProtectedMatcher(filter, options.collation);
      const scanOptions = Object.fromEntries(['session', 'signal', 'readPreference', 'readConcern', 'collation', 'batchSize']
        .filter(key => options[key] !== undefined).map(key => [key, options[key]]));
      scanOptions.maxTimeMS = options.maxTimeMS || 10000;
      const cursor = collection.find(pushdown(filter), scanOptions);
      const rows = [];
      let scanned = 0, bytes = 0;
      let matched = 0, emitted = 0;
      try {
        const inspect = raw => {
          bytes += BSON.calculateObjectSize(raw);
          if (++scanned > maxDocuments || bytes > maxBytes) throw new Error('Encrypted query exceeded its development scan budget. Add a dedicated search index before using a larger dataset.');
        };
        for await (const row of decryptedCursor(cursor, codec, { inspect })) {
          if (!matches(row)) continue;
          if (options.sort) { rows.push(row); continue; }
          // Unsorted searches/findOne need only enough matching documents for
          // the requested page. Preserve source order and stop decrypting once
          // that page is complete; sorting still requires the complete scan.
          if (matched++ < (options.skip || 0)) continue;
          yield projectProtectedDocument(row, options.projection);
          if (options.limit && ++emitted >= options.limit) return;
        }
      } finally { await cursor.close(); }
      if (!options.sort) return;
      if (options.sort) rows.sort((a, b) => {
        for (const [field, direction] of Object.entries(options.sort)) {
          const result = compare(pathValue(a, field), pathValue(b, field), collator);
          if (result) return result * direction;
        }
        return 0;
      });
      const start = options.skip || 0;
      const end = options.limit ? start + options.limit : rows.length;
      for (let index = start; index < Math.min(end, rows.length); index++) yield projectProtectedDocument(rows[index], options.projection);
    }
    function change(key, value) {
      if (iterator) throw new Error('Cannot change an encrypted cursor after reading starts.');
      options[key] = value; validateOptions(options); return wrapped;
    }
    const wrapped = Object.freeze({
      async next() {
        if (closed) return null;
        iterator ||= run();
        const result = lookahead || await iterator.next(); lookahead = undefined;
        return result.done ? null : result.value;
      },
      async hasNext() {
        if (closed) return false;
        iterator ||= run(); lookahead ||= await iterator.next(); return !lookahead.done;
      },
      async close() { closed = true; if (iterator) await iterator.return(); },
      async toArray() { const rows = []; for await (const row of wrapped) rows.push(row); return rows; },
      async forEach(callback) { for await (const row of wrapped) await callback(row); },
      sort(value) { return change('sort', value); },
      project(value) { return change('projection', value); },
      skip(value) { return change('skip', value); },
      limit(value) { return change('limit', value); },
      batchSize(value) { return change('batchSize', value); },
      async *[Symbol.asyncIterator]() {
        try { while (await wrapped.hasNext()) yield await wrapped.next(); }
        finally { await wrapped.close(); }
      },
    });
    return wrapped;
  }
  return Object.freeze({ find, nativeSafe });
}
