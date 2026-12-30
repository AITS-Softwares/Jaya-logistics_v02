import { buildSchemaEncryptionPolicy } from './schemaPolicy.mjs';
import { createQueryGuard } from './queryGuard.mjs';
import { BSON } from 'mongodb';

// These are workflow/security controls, not business values. The same fields
// remain queryable so tenancy, branch checks, permissions and worker leases
// are never implemented by decrypting an unrestricted collection in memory.
const controls = [
  'status', 'state', 'type', 'role', 'roles', 'modules', 'isActive', 'active',
  'isDraft', 'isDeleted', 'read', 'version', 'revision', 'accessAllBranches',
  'accessAllOperatingCompanies', 'defaultOperatingCompanyId', 'portalAccess',
  'pushState', 'pushAttempts', 'pushNextAttemptAt', 'pushLeaseUntil', 'pushLease',
  'eventId', 'reminderKey', 'billingGroupKey', 'moduleName', 'requiredAction',
  'sourceModel', 'sourceRecordId', 'accountType', 'endpointHash', 'generatedAt',
  'attempts', 'nextAttemptAt', 'workerLock', 'lockedAt', 'idempotencyKey', 'sourceHash',
  'localDoctype', 'localRecordId', 'erpNextDoctype', 'eventType',
  'kind', 'severity', 'resolvedAt', 'firstDetectedAt', 'lastDetectedAt',
  'startedAt', 'endedAt', 'lastPointAt', 'lastHeartbeatAt', 'confirmedByDriver', 'linkedStopIndex',
  // Stable linking/document identifiers remain metadata. Names, descriptions,
  // vehicle/owner details, amounts, rates, contacts and bank references do not.
  'code', 'customerCode', 'customerCodeValue', 'supplierCode', 'itemCode', 'accountCode',
  'accountHeadCode', 'warehouseCode', 'reportId', 'paymentNumber', 'lrNo', 'vnnNo', 'loadingInfoNo',
  'orderInfoNo', 'pricingInfoNo', 'purchaseNo', 'invoiceNumber', 'sessionVersion', 'expiresAt',
  'approvalStatus', 'approvalVersion', 'revisionId', 'submittedAt', 'approvedAt', 'rejectedAt',
  'pendingChange.revisionId', 'pendingChange.baseVersion', 'pendingChange.requestedAt',
  'frappeSync.status', 'frappeSync.attemptedAt', 'paymentStatus', 'paymentDetails.paymentStatus',
  'paymentEmail.requested', 'paymentEmail.sentAt', 'paymentEmail.attemptId', 'paymentEmail.sendingUntil', 'paymentEmail.count',
  'bankIntegration.provider', 'bankIntegration.bankStatus', 'ewaybill.apiState', 'ewaybill.processingStartedAt',
  'owningBranchIds', 'sequence', 'recordedAt', 'receivedAt',
  'hash', 'installationIdHash', 'refreshTokenHash', 'tokenHash', 'pinHash',
];

const areas = [
  ['customer-supplier-masters', new Set(['Customer', 'Supplier'])],
  ['users', new Set(['User', 'Account', 'Company', 'CompanyUser', 'CustomerUser', 'DriverProfile', 'Employee', 'AgentProfile'])],
  ['reports-history', new Set(['SavedReport', 'ReapprovalAudit', 'ActivityLog', 'RateHistory', 'TicketReassignmentLog'])],
  ['notifications-integrations', new Set(['ERPNotification', 'Notification', 'EmailLog', 'EmailMaster', 'EmailTemplate',
    'PushSubscription', 'MobileOperationalAlert', 'ErpNextIntegrationOutbox', 'ErpNextSyncLog', 'ErpNextInboundEvent', 'ErpNextIntegrationMapping'])],
  ['payments-accounting', new Set(['Payment', 'AdvancePayment', 'BalancePayment', 'AccountHead', 'BankHead',
    'GeneralLedger', 'Ledger', 'SalesInvoice', 'PurchaseInvoice', 'CreditNote', 'DebitNote'])],
  ['other-masters', new Set(['Item', 'ItemGroup', 'Group', 'RateMaster', 'Vehicle', 'Owner', 'Warehouse',
    'Location', 'Branch', 'Plant', 'SubCompany', 'UOM', 'SKUSize', 'PkgType', 'PurchaseType', 'DetentionRule', 'PriceList', 'PriceListItem'])],
];

// Scope requested in the navigation: Masters, Masters View, Transactions View.
// Supporting snapshots/audits and delivery payloads are included so copies of
// the selected business data do not remain plaintext in another collection.
const scopedModels = new Set([
  'Group', 'ItemGroup', 'AccountHead', 'BankHead', 'Customer', 'Supplier', 'Item', 'Warehouse', 'SubCompany',
  'EmailTemplate', 'EmailMaster', 'Branch', 'Location', 'PkgType', 'Vehicle', 'Owner', 'Plant', 'RateMaster',
  'RateHistory', 'DetentionRule', 'UOM', 'SKUSize', 'PurchaseType', 'PaymentTerms',
  'OrderPanel', 'PdiPanel', 'VehicleNegotiation', 'PricingPanel', 'LoadingPanel', 'PurchasePanel',
  'ConsignmentNote', 'AdvancePayment', 'POD', 'BalancePayment', 'SavedReport',
  'PurchaseQuotation', 'PurchaseOrder', 'GRN', 'PurchaseInvoice', 'DebitNote',
  'TrackingGeocodeCache', 'DriverProfile', 'DriverDevice', 'DriverMobileSession',
  'DriverTrip', 'TripEvent', 'TrackingSession', 'LocationPoint', 'StopEpisode',
  'ReapprovalAudit', 'ERPNotification', 'PushSubscription', 'MobileOperationalAlert',
  'ErpNextIntegrationOutbox', 'ErpNextSyncLog', 'ErpNextInboundEvent', 'ErpNextIntegrationMapping',
]);
export const selectedEncryptionModelNames = Object.freeze([...scopedModels]);
const outsideScopeCollections = new Set(['companies', 'companyusers', 'customerusers', 'users', 'accounts']);

// Worker processes use the native driver, without Next's Mongoose models. Only
// these reviewed fields can be written via the raw-driver policy. App models
// additionally protect every other business field discovered in their schema.
const rawFields = {
  notifications: ['message', 'url', 'reference'],
  pushsubscriptions: ['endpoint', 'keys', 'userAgent'],
  customers: ['customerName', 'emailId', 'mobileNumber', 'pan', 'gstNumber', 'contactPersonName', 'paymentTerms', 'billingAddresses', 'shippingAddresses'],
  savedreports: ['issuer', 'clientSnapshot', 'filters', 'data', 'summary', 'totalRecords', 'selectedRecords', 'generatedBy', 'billNumber'],
  subcompanies: ['name'],
  branches: ['name'],
  consignmentnotes: ['header', 'consignor', 'consignee', 'consignmentBreakdown', 'totalWeight'],
  orderpanels: ['header', 'orderRows', 'billing', 'vendorDetails', 'purchaseTerms', 'remarks'],
  vehiclenegotiations: ['header', 'orderRows', 'vendorDetails', 'pricing', 'remarks'],
  loadingpanels: ['header', 'orderRows', 'loading', 'driverDetails', 'remarks'],
  drivertrips: ['loadingReference', 'lrNumbers', 'vehicle', 'routeSnapshot', 'actualPickup', 'cancelReason'],
  trackingsessions: ['lastLocation', 'lastError'],
  stopepisodes: ['centroid', 'reason', 'driverNote'],
  mobileoperationalalerts: ['message', 'resolutionNote'],
  locationpoints: ['latitude', 'longitude', 'accuracyM', 'speedMps', 'bearingDeg', 'altitudeM', 'batteryPct', 'networkType', 'provider'],
};

const technicalCollections = new Set([
  'counters', 'documentsequences', 'advancepaymentcounters', 'balancepaymentcounters',
  'consignmentcounters', 'orderpanelcounters', 'loadingpanelcounters', 'vehiclenegotiationcounters',
  'master_workbook_locks', 'pushdeliveries', 'notificationreads', 'notificationpreferences', 'drivermobileconfigs', 'portalloginattempts',
]);

const workerWriteControls = {
  notifications: new Set(['_id', '__v', 'user', 'company', 'project', 'assignedTo', 'type', 'role', 'read',
    'eventId', 'reminderKey', 'billingGroupKey', 'billingLrIds', 'resolvedAt', 'moduleName', 'requiredAction',
    'branchIds', 'pushState', 'pushAttempts', 'pushNextAttemptAt', 'pushLeaseUntil', 'pushLease',
    'subCompanyId', 'sourceModel', 'sourceRecordId', 'createdAt', 'updatedAt']),
  pushsubscriptions: new Set(['_id', '__v', 'userId', 'companyId', 'accountType', 'endpointHash', 'createdAt', 'updatedAt']),
  mobileoperationalalerts: new Set(['_id', '__v', 'companyId', 'tripId', 'kind', 'severity', 'state', 'firstDetectedAt',
    'lastDetectedAt', 'acknowledgedAt', 'acknowledgedBy', 'resolvedAt', 'resolvedBy', 'createdAt', 'updatedAt']),
};

function rawWritePolicy(name, fields) {
  const allowed = workerWriteControls[name];
  if (!allowed) return { readOnly: true };
  const protectedRoots = new Set(fields.map(field => field.split('.')[0]));
  function checkValues(values) {
    if (!values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Invalid raw encrypted write.');
    for (const field of Object.keys(values)) {
      const root = field.split('.')[0];
      if (!allowed.has(root) && !protectedRoots.has(root)) throw new Error(`Unreviewed raw write field in ${name}: ${field}`);
    }
  }
  return { validateWrite(operation, args) {
    if (operation === 'insertOne') checkValues(args[0]);
    else if (operation === 'insertMany') args[0].forEach(checkValues);
    else if (operation === 'replaceOne' || operation === 'findOneAndReplace') checkValues(args[1]);
    else if (operation === 'updateOne' || operation === 'updateMany' || operation === 'findOneAndUpdate') {
      for (const values of Object.values(args[1] || {})) checkValues(values);
    } else if (operation === 'bulkWrite') {
      for (const row of args[0]) {
        for (const [method, value] of Object.entries(row)) {
          if (method === 'insertOne') checkValues(value.document);
          else if (method === 'replaceOne') checkValues(value.replacement);
          else if (method === 'updateOne' || method === 'updateMany') {
            for (const values of Object.values(value.update || {})) checkValues(values);
          }
        }
      }
    }
  } };
}

function isParent(parent, child) { return child === parent || child.startsWith(`${parent}.`); }

function schemaWriteValidator(fields, plaintext) {
  const protectedPaths = fields.map(field => field.split('.'));
  const publicPaths = [...plaintext.map(item => item.path), 'id'].map(field => field.split('.'));
  const matches = (pattern, location, count) => pattern.slice(0, count).every((part, index) => part === location[index] || (part === '*' && /^(0|[1-9]\d*)$/.test(location[index])));
  function check(field, value) {
    const location = field ? field.split('.') : [];
    if (location.some(part => !part || part.startsWith('$') || ['__proto__', 'constructor', 'prototype'].includes(part))) throw new Error('Unsafe encrypted write path.');
    if ([...protectedPaths, ...publicPaths].some(pattern => pattern.length <= location.length && matches(pattern, location, pattern.length))) return;
    if (value == null && [...protectedPaths, ...publicPaths].some(pattern => matches(pattern, location, location.length))) return;
    if (Array.isArray(value)) { value.forEach((item, index) => check(field ? `${field}.${index}` : String(index), item)); return; }
    if (value && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) {
      for (const [key, item] of Object.entries(value)) check(field ? `${field}.${key}` : key, item);
      return;
    }
    throw new Error(`A schema/encryption policy is required before writing field: ${field}`);
  }
  function update(values) {
    for (const [operator, entries] of Object.entries(values || {})) {
      if (operator === '$unset' || operator === '$pull' || operator === '$pullAll' || operator === '$pop') continue;
      for (const [field, value] of Object.entries(entries || {})) {
        if (operator === '$push' || operator === '$addToSet') {
          const additions = value && Object.hasOwn(value, '$each') ? value.$each : [value];
          if (!Array.isArray(additions)) throw new Error('Invalid encrypted array update.');
          additions.forEach((item, index) => check(`${field}.${index}`, item));
        } else check(field, value);
      }
    }
  }
  return (operation, args) => {
    if (operation === 'insertOne') check('', args[0]);
    else if (operation === 'insertMany') args[0].forEach(document => check('', document));
    else if (operation === 'replaceOne' || operation === 'findOneAndReplace') check('', args[1]);
    else if (operation === 'updateOne' || operation === 'updateMany' || operation === 'findOneAndUpdate') update(args[1]);
    else if (operation === 'bulkWrite') for (const row of args[0]) for (const [method, value] of Object.entries(row)) {
      if (method === 'insertOne') check('', value.document);
      else if (method === 'replaceOne') check('', value.replacement);
      else if (method === 'updateOne' || method === 'updateMany') update(value.update);
    }
  };
}

export function resolveApplicationCollectionPolicy(name, models = {}) {
  if (technicalCollections.has(name)) return { technicalOnly: true };
  if (outsideScopeCollections.has(name)) return { passthrough: true };
  const model = Object.values(models).find(item => item.collection?.name === name || item.collection?.collectionName === name);
  if (model && !scopedModels.has(model.modelName)) return { passthrough: true };
  const shared = rawFields[name];
  if (!model) return shared ? { area: 'notifications-integrations', fields: [...shared], ...rawWritePolicy(name, shared) } : null;
  const area = areas.find(([, names]) => names.has(model.modelName))?.[0] || 'transactions';
  const plaintextPaths = controls.filter(field => model.schema.path(field));
  const derived = buildSchemaEncryptionPolicy({ schema: model.schema, modelName: model.modelName, area, plaintextPaths });
  const fields = [...(shared || [])];
  for (const field of derived.fields) {
    if (!fields.some(parent => isParent(parent, field))) fields.push(field);
  }
  const guard = createQueryGuard(fields);
  const indexes = model.schema.indexes().map(([key, options]) => ({ key, options: {
    ...(model.schema.options.collation ? { collation: model.schema.options.collation } : {}), ...options,
  } }));
  const uniqueIndexes = indexes.filter(index => index.options.unique && Object.keys(index.key).some(field => {
    try { guard.assertFilter({ [field]: null }); return false; } catch { return true; }
  }));
  for (const index of indexes) if (index.options.unique && index.options.partialFilterExpression && !uniqueIndexes.includes(index)) {
    try { guard.assertFilter(index.options.partialFilterExpression); } catch { uniqueIndexes.push(index); }
  }
  return { area, fields, modelName: model.modelName, indexes, uniqueIndexes,
    validateWrite: schemaWriteValidator(fields, derived.plaintext) };
}

export async function prepareApplicationEncryptionIndexes(database, models) {
  const prepared = new Set();
  const existingCollections = new Set((await database.listCollections({}, { nameOnly: true }).toArray()).map(item => item.name));
  const equal = (left, right) => BSON.serialize({ value: left }).equals(BSON.serialize({ value: right }));
  async function prepareModel(model) {
    const name = model.collection?.name || model.collection?.collectionName;
    if (!name || prepared.has(name)) return;
    prepared.add(name);
    const indexes = model.schema.indexes();
    if (!indexes.length) return;
    if (!existingCollections.has(name)) try {
      await database.createCollection(name, model.schema.options.collation ? { collation: model.schema.options.collation } : {});
    } catch (error) { if (error.code !== 48) throw error; }
    const native = database.collection(name);
    let storedIndexes = await native.listIndexes().toArray();
    const policy = resolveApplicationCollectionPolicy(name, models);
    const protectedUnique = policy?.uniqueIndexes || [];
    const protectedKeys = protectedUnique.map(index => BSON.serialize(index.key).toString('base64'));
    // A unique index below an atomically encrypted parent would index null for
    // every row. Such indexes are replaced by transactional plaintext checks;
    // never leave a misleading/broken ciphertext uniqueness constraint behind.
    if (protectedKeys.length) {
      for (const existing of storedIndexes) {
        if (existing.name !== '_id_' && existing.unique && protectedKeys.includes(BSON.serialize(existing.key).toString('base64'))) {
          await native.dropIndex(existing.name);
          storedIndexes = storedIndexes.filter(index => index.name !== existing.name);
        }
      }
    }
    const ordinary = indexes.filter(([key]) => !protectedKeys.includes(BSON.serialize(key).toString('base64')));
    for (const [key, options] of ordinary) {
      const matching = storedIndexes.find(index => equal(index.key, key) && (!options.name || options.name === index.name));
      const semanticOptions = Object.entries(options).filter(([option, value]) => value !== undefined && !['background', 'name'].includes(option));
      if (matching && Boolean(matching.unique) === Boolean(options.unique) && Boolean(matching.sparse) === Boolean(options.sparse) &&
          semanticOptions.every(([option, value]) => equal(matching[option], value))) continue;
      try {
        await native.createIndex(key, options);
      } catch (error) {
        if (error.code !== 85 && error.codeName !== 'IndexOptionsConflict') throw error;
        const expectedName = options.name || Object.entries(key).map(([field, direction]) => `${field}_${direction}`).join('_');
        const existing = (await native.listIndexes().toArray()).find(index => index.name === expectedName);
        if (!existing || BSON.serialize(existing.key).toString('base64') !== BSON.serialize(key).toString('base64')) {
          throw new Error(`Cannot safely reconcile conflicting index ${expectedName} on ${name}.`);
        }
        // This runs only after the isolated development-encryption database
        // has been selected. Replace the same-key index to match the reviewed
        // schema options (for example, add its TTL setting).
        await native.dropIndex(expectedName);
        await native.createIndex(key, options);
      }
    }
  }
  // Bound concurrent index reads so startup avoids a long serial Atlas queue.
  const modelList = Object.values(models);
  for (let index = 0; index < modelList.length; index += 4) {
    await Promise.all(modelList.slice(index, index + 4).map(prepareModel));
  }
}

export function applicationPolicyResolver(models) {
  const modelPolicies = new WeakMap();
  const rawPolicies = new Map();
  return name => {
    const current = (typeof models === 'function' ? models() : models) || {};
    const model = Object.values(current).find(item => item.collection?.name === name || item.collection?.collectionName === name);
    if (model) {
      if (!modelPolicies.has(model)) modelPolicies.set(model, resolveApplicationCollectionPolicy(name, current));
      return modelPolicies.get(model);
    }
    if (!rawPolicies.has(name)) rawPolicies.set(name, resolveApplicationCollectionPolicy(name));
    return rawPolicies.get(name);
  };
}
