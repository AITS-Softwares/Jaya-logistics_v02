// READ ONLY. No delete/update/insert/drop/index operations, no .env changes.
import nextEnv from '@next/env';
import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { ClientEncryption, MongoClient, UUID } from 'mongodb';
import { resolveEncryptionSettings } from '../src/lib/encryption/runtimeSettings.mjs';
import { loadSelectedEncryptionModels } from '../src/lib/encryption/scopedModels.js';
import { resolveApplicationCollectionPolicy } from '../src/lib/encryption/applicationPolicies.mjs';
import { createFieldCodec, isEncryptedValue } from '../src/lib/encryption/fieldCodec.mjs';

nextEnv.loadEnvConfig(process.cwd(), false);
const cutoff = new Date('2026-12-01T00:00:00+05:30');
const rules = {
  OrderPanel: ['date', 'orderPanelNo'], VehicleNegotiation: ['date', 'vnnNo'],
  PricingPanel: ['date', 'pricingSerialNo'], LoadingPanel: ['date', 'vehicleArrivalNo'],
  PurchasePanel: ['header.date', 'purchaseNo'], ConsignmentNote: ['header.lrDate', 'lrNo'],
  AdvancePayment: ['header.date', 'paymentNo'], POD: ['header.date', 'podNo'],
  BalancePayment: ['date', 'balancePaymentNo'], PdiPanel: ['inspectedAt', ''],
  PurchaseQuotation: ['documentDate', ''], PurchaseOrder: ['documentDate', ''],
  GRN: ['documentDate', ''], PurchaseInvoice: ['documentDate', ''],
  DebitNote: ['documentDate', ''], SavedReport: ['generatedAt', 'reportId'],
};
const valueAt = (doc, field) => field.split('.').reduce((value, part) => value?.[part], doc);
function dateValue(value) {
  if (value instanceof Date && Number.isFinite(value.getTime())) return value;
  if (typeof value !== 'string') return null;
  value = value.trim();
  // LR creation stores DD.MM.YYYY; the UI also accepts day-first slash and
  // hyphen dates. Normalize explicitly instead of using locale-dependent
  // Date.parse, and use the round-trip check below to reject rollover dates.
  const dayFirst = value.match(/^(\d{1,2})([.\/-])(\d{1,2})\2(\d{4})$/);
  if (dayFirst) value = `${dayFirst[4]}-${dayFirst[3].padStart(2, '0')}-${dayFirst[1].padStart(2, '0')}`;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(value + 'T00:00:00+05:30');
    if (Number.isFinite(date.getTime()) && new Date(date.getTime() + 19800000).toISOString().slice(0, 10) === value) return date;
  }
  if (/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value)) {
    const date = new Date(value); if (Number.isFinite(date.getTime())) return date;
  }
  return null;
}
let client, key;
try {
  if (process.argv.slice(2).length) throw new Error('This script takes no flags and cannot delete records.');
  const settings = resolveEncryptionSettings();
  if (settings?.database !== 'jaya_encrypted') throw new Error('MONGODB_URI must select jaya_encrypted. The original jaya is never a cleanup target.');
  const keyPath = await realpath(settings.masterKeyFile);
  const relative = path.relative(await realpath(process.cwd()), keyPath);
  if (!relative || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))) throw new Error('Keep the master key outside the checkout.');
  key = await readFile(keyPath);
  if (key.length !== 96) throw new Error('Invalid master-key length.');
  await loadSelectedEncryptionModels();
  client = new MongoClient(settings.uri, { serverSelectionTimeoutMS: 15000, readPreference: 'primary' });
  await client.connect();
  const db = client.db(settings.database);
  const encryption = new ClientEncryption(client, { keyVaultNamespace: settings.keyVaultNamespace, kmsProviders: { local: { key } } });
  const codecs = new Map();
  function codecFor(name) {
    if (!codecs.has(name)) {
      const policy = resolveApplicationCollectionPolicy(name, mongoose.models);
      codecs.set(name, policy?.fields?.length ? createFieldCodec({ clientEncryption: encryption, keyId: new UUID(settings.keyId), fields: policy.fields }) : null);
    }
    return codecs.get(name);
  }
  async function decode(name, row) {
    const codec = codecFor(name);
    if (codec) return codec.decryptForApplication(row);
    async function walk(value) {
      if (isEncryptedValue(value)) return walk(await encryption.decrypt(value));
      if (Array.isArray(value)) return Promise.all(value.map(walk));
      if (value && Object.getPrototypeOf(value) === Object.prototype) {
        const out = {}; for (const [field, item] of Object.entries(value)) out[field] = await walk(item); return out;
      }
      return value;
    }
    return walk(row);
  }
  const metadata = new Map(), candidateIndex = new Map(), stats = new Map();
  const sourceCollections = (await db.listCollections({}, { nameOnly: true }).toArray()).map(item => item.name).filter(name => !name.startsWith('system.') && name !== '__keyVault');
  console.log('READ-ONLY PREVIEW: jaya_encrypted, before 1 December 2026 00:00 India time.');
  for (const [modelName, [dateField, numberField]] of Object.entries(rules)) {
    const model = mongoose.models[modelName];
    if (!model) throw new Error(`Missing schema for ${modelName}.`);
    const name = model.collection.name;
    const stat = { collection: name, dateField, total: 0, older: 0, missingDate: 0, held: 0 };
    stats.set(name, stat);
    if (!sourceCollections.includes(name)) continue;
    for await (const raw of db.collection(name).find({}).batchSize(50)) {
      const row = await decode(name, raw), tag = name + ':' + String(row._id);
      const date = dateValue(valueAt(row, dateField));
      const candidate = Boolean(date && date < cutoff);
      stat.total++; if (candidate) stat.older++; if (!date) stat.missingDate++;
      metadata.set(tag, { collection: name, candidate, refs: new Set() });
      if (candidate) for (const identifier of [String(row._id), numberField && String(valueAt(row, numberField) || '')].filter(Boolean)) {
        if (!candidateIndex.has(identifier)) candidateIndex.set(identifier, new Set());
        candidateIndex.get(identifier).add(tag);
      }
    }
  }
  // Conservatively inspect references in every ordinary collection, including
  // retained reports, notifications, masters and history. Never print values.
  let scanned = 0;
  for (const name of sourceCollections) for await (const raw of db.collection(name).find({}).batchSize(50)) {
    if (++scanned > 100000) throw new Error('Preview exceeded its 100,000-document limit. No records were deleted.');
    const row = await decode(name, raw), tag = name + ':' + String(row._id);
    const meta = metadata.get(tag) || { collection: name, candidate: false, refs: new Set() };
    function inspect(value, depth = 0) {
      if (depth > 80) throw new Error('Reference nesting limit exceeded.');
      if (typeof value === 'string' || value?._bsontype === 'ObjectId') {
        for (const target of candidateIndex.get(String(value)) || []) if (target !== tag) meta.refs.add(target);
      } else if (Array.isArray(value)) value.forEach(item => inspect(item, depth + 1));
      else if (value && Object.getPrototypeOf(value) === Object.prototype) Object.values(value).forEach(item => inspect(item, depth + 1));
    }
    inspect(row); metadata.set(tag, meta);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const meta of metadata.values()) if (!meta.candidate) for (const target of meta.refs) {
      const parent = metadata.get(target);
      if (parent?.candidate) { parent.candidate = false; stats.get(parent.collection).held++; changed = true; }
    }
  }
  console.table([...stats.values()].map(stat => ({ ...stat, previewCandidates: stat.older - stat.held })));
  console.log('No records deleted. Missing/invalid dates are retained. Older records referenced by retained data are held.');
  console.log('Preview only: scalar ID/number matching is conservative and cannot prove every application-specific dependency. Review date fields, report scope and backups before implementing deletion.');
} catch (error) {
  console.error(`Preview failed (${error.name}${error.code ? `, code ${error.code}` : ''}). No records were deleted.`);
  if (error.name === 'Error') console.error(error.message.replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[URI redacted]'));
  process.exitCode = 1;
} finally {
  key?.fill(0); await client?.close(); await mongoose.disconnect();
}
