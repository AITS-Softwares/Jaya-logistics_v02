import { BSON } from 'mongodb';
import { makeProtectedMatcher, compareProtectedValues } from './protectedReads.mjs';

const forbidden = new Set(['__proto__', 'prototype', 'constructor']);
const supported = new Set(['$set', '$setOnInsert', '$unset', '$inc', '$mul', '$min', '$max', '$currentDate', '$push', '$addToSet', '$pull', '$pullAll', '$pop']);
const object = value => value && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

export function cloneDocument(value) {
  if (Array.isArray(value)) return value.map(cloneDocument);
  if (!object(value)) return value;
  const result = {};
  for (const [field, item] of Object.entries(value)) {
    if (forbidden.has(field)) throw new Error('Unsafe document property.');
    result[field] = cloneDocument(item);
  }
  return result;
}

function parts(field) {
  if (typeof field !== 'string' || !field) throw new Error('An explicit update path is required.');
  const result = field.split('.');
  if (result.some(part => !part || forbidden.has(part) || part.startsWith('$') || (/^\d+$/.test(part) && !/^(0|[1-9]\d*)$/.test(part)))) {
    throw new Error('Unsupported encrypted update path. Use concrete array indexes.');
  }
  return result;
}

export function readDocumentPath(document, field) {
  let value = document;
  for (const part of parts(field)) value = value?.[part];
  return value;
}

function assign(document, field, value, remove = false) {
  const path = parts(field);
  let cursor = document;
  for (let index = 0; index < path.length - 1; index++) {
    const key = path[index];
    if (cursor[key] === undefined) {
      if (remove) return;
      cursor[key] = /^(0|[1-9]\d*)$/.test(path[index + 1]) ? [] : {};
    }
    if (!object(cursor[key]) && !Array.isArray(cursor[key])) throw new Error('Update traverses a scalar value.');
    cursor = cursor[key];
  }
  const last = path.at(-1);
  if (remove) {
    if (Array.isArray(cursor) && /^\d+$/.test(last)) {
      if (Number(last) < cursor.length) cursor[last] = null;
    } else delete cursor[last];
  } else cursor[last] = cloneDocument(value);
}

export function validateDocumentUpdate(update) {
  if (!object(update) || !Object.keys(update).length) throw new Error('An explicit modifier update is required.');
  const seen = [];
  for (const [operator, values] of Object.entries(update)) {
    if (!supported.has(operator) || !object(values)) throw new Error(`Unsupported encrypted update operator: ${operator}`);
    for (const field of Object.keys(values)) {
      const path = parts(field);
      if (path[0] === '_id' && !(field === '_id' && operator === '$setOnInsert')) throw new Error('Document identity cannot be changed.');
      if (seen.some(previous => previous.slice(0, Math.min(path.length, previous.length)).every((part, index) => part === path[index]))) {
        throw new Error('Conflicting encrypted update paths.');
      }
      seen.push(path);
    }
  }
}

const equal = (a, b) => BSON.serialize({ value: a }).equals(BSON.serialize({ value: b }));

export function applyDocumentUpdate(document, update, { inserting = false, collation } = {}) {
  validateDocumentUpdate(update);
  const result = cloneDocument(document);
  for (const [operator, values] of Object.entries(update)) for (const [field, operand] of Object.entries(values)) {
    if (operator === '$setOnInsert' && !inserting) continue;
    const current = readDocumentPath(result, field);
    if (operator === '$set' || operator === '$setOnInsert') assign(result, field, operand);
    else if (operator === '$unset') assign(result, field, undefined, true);
    else if (operator === '$inc' || operator === '$mul') {
      if (typeof operand !== 'number' || !Number.isFinite(operand) || (current !== undefined && (typeof current !== 'number' || !Number.isFinite(current)))) {
        throw new Error('Encrypted arithmetic requires finite Number operands and values.');
      }
      const value = operator === '$inc' ? (current ?? 0) + operand : (current ?? 0) * operand;
      if (!Number.isFinite(value)) throw new Error('Encrypted arithmetic overflow.');
      assign(result, field, value);
    } else if (operator === '$min' || operator === '$max') {
      if (current === undefined || compareProtectedValues(operand, current, collation) * (operator === '$min' ? 1 : -1) < 0) assign(result, field, operand);
    } else if (operator === '$currentDate') {
      if (operand !== true && !(object(operand) && Object.keys(operand).length === 1 && operand.$type === 'date')) throw new Error('Only date-valued $currentDate is supported.');
      assign(result, field, new Date());
    } else {
      if (current !== undefined && !Array.isArray(current)) throw new Error('Encrypted array updates require an array.');
      let array = current === undefined ? [] : cloneDocument(current);
      if (operator === '$push' || operator === '$addToSet') {
        const each = object(operand) && Object.hasOwn(operand, '$each');
        if (each && (!Array.isArray(operand.$each) || Object.keys(operand).some(key => !(operator === '$push' ? ['$each', '$position', '$slice', '$sort'] : ['$each']).includes(key)))) {
          throw new Error('Invalid encrypted array update modifiers.');
        }
        const additions = each ? operand.$each : [operand];
        if (operator === '$addToSet') {
          for (const value of additions) if (!array.some(item => equal(item, value))) array.push(cloneDocument(value));
        } else {
          const position = each && operand.$position !== undefined ? operand.$position : array.length;
          if (!Number.isSafeInteger(position)) throw new Error('Invalid array push position.');
          array.splice(position < 0 ? Math.max(0, array.length + position) : position, 0, ...additions.map(cloneDocument));
          if (each && operand.$sort !== undefined) {
            const sort = operand.$sort;
            if (sort === 1 || sort === -1) array.sort((a, b) => compareProtectedValues(a, b, collation) * sort);
            else if (object(sort)) array.sort((a, b) => {
              for (const [path, direction] of Object.entries(sort)) {
                if (direction !== 1 && direction !== -1) throw new Error('Invalid encrypted array sort.');
                const comparison = compareProtectedValues(readDocumentPath(a, path), readDocumentPath(b, path), collation);
                if (comparison) return comparison * direction;
              }
              return 0;
            });
            else throw new Error('Invalid encrypted array sort.');
          }
          if (each && operand.$slice !== undefined) {
            if (!Number.isSafeInteger(operand.$slice)) throw new Error('Invalid array push slice.');
            array = operand.$slice < 0 ? array.slice(operand.$slice) : array.slice(0, operand.$slice);
          }
        }
      } else if (operator === '$pull') {
        const matches = makeProtectedMatcher({ value: operand }, collation);
        array = array.filter(value => !matches({ value }));
      } else if (operator === '$pullAll') {
        if (!Array.isArray(operand)) throw new Error('$pullAll requires an array.');
        array = array.filter(value => !operand.some(item => equal(item, value)));
      } else if (operator === '$pop') {
        if (operand !== -1 && operand !== 1) throw new Error('$pop requires -1 or 1.');
        if (current === undefined) continue;
        if (operand === -1) array.shift(); else array.pop();
      }
      assign(result, field, array);
    }
  }
  return result;
}

export function seedUpsertDocument(filter) {
  const document = {};
  function walk(query) {
    for (const [field, value] of Object.entries(query)) {
      if (field === '$and') { for (const child of value) walk(child); }
      else if (!field.startsWith('$')) {
        if (object(value) && Object.keys(value).some(key => key.startsWith('$'))) {
          if (Object.keys(value).length === 1 && Object.hasOwn(value, '$eq')) assign(document, field, value.$eq);
        } else assign(document, field, value);
      }
    }
  }
  walk(filter);
  return document;
}
