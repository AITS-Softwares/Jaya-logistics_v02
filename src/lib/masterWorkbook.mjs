// Column order also defines the downloadable template. Sheets are in import order.
const master = (key, sheet, api, identity, required, fields, refs = {}) => ({
  key, sheet, api, identity: identity.split(' '), required: required.split(' '),
  fields: [...new Set([...identity.split(' '), ...required.split(' '), ...fields.split(' ').filter(Boolean)])],
  refs,
});

export const workbookMasters = [
  master('Groups', 'Groups', 'groupscreate', 'name category', 'name', 'description'),
  master('Item Groups', 'Item Groups', 'itemGroups', 'code', 'name code', 'category subgroups'),
  master('Account Head', 'Account Heads', 'account-head', 'accountHeadCode', 'accountHeadCode accountHeadDescription status', ''),
  master('General Ledger', 'Ledger Accounts', 'bank-head', 'accountCode', 'accountCode accountName accountHead status', 'isActualBank', {
    accountHead: ['Account Head', 'accountHeadCode', 'code'],
  }),
  master('Sub Companies', 'Sub Companies', 'subcompanies', 'name', 'name', ''),
  master('Branches', 'Branches', 'branches', 'code', 'code name', ''),
  master('Locations', 'Locations', 'locations', 'name', 'name', 'state'),
  master('Countries', 'Countries', 'countries', 'code', 'code name', ''),
  master('States', 'States', 'states', 'country code', 'country code name', '', { country: ['Countries', 'code', 'code'] }),
  master('Warehouse Details', 'Warehouses', 'warehouse', 'warehouseCode', 'warehouseCode warehouseName account company addressLine1 city pin country state', 'addressLine2 phoneNo mobileNo warehouseType defaultInTransit binLocations', {
    country: ['Countries', 'code', 'name'], state: ['States', 'code', 'name'],
  }),
  master('Package Types', 'Package Types', 'pkg-types', 'name', 'name', ''),
  master('Plants', 'Plants', 'plants', 'code', 'code name', ''),
  master('UOM', 'UOM', 'uoms', 'name', 'name', ''),
  master('SKU Sizes', 'SKU Sizes', 'sku-sizes', 'value unit', 'value unit', ''),
  master('Purchase Types', 'Purchase Types', 'purchase-type', 'name', 'name', ''),
  master('Customers', 'Customers', 'customers', 'customerName', 'customerName customerType gstCategory', 'customerGroup emailId mobileNumber gstNumber pan contactPersonName billingAddresses shippingAddresses glAccount paymentTerms dueDays status', {
    glAccount: ['General Ledger', 'accountCode'], customerGroup: ['Groups', 'name', 'name'],
  }),
  master('Suppliers', 'Suppliers', 'suppliers?management=true', 'supplierCode', 'supplierCode supplierName supplierType pan dueDays', 'supplierGroup gstNumber gstCategory status bankName branch bankAccountNumber ifscCode contactPersonName mobileNumber emailId paymentTerms commissionRate billingAddresses shippingAddresses glAccount', {
    glAccount: ['General Ledger', 'accountCode'], supplierGroup: ['Groups', 'name', 'name'],
  }),
  master('Items', 'Items', 'items', 'itemCode', 'itemCode itemName customerId category gstCode uom', 'description subgroup unitPrice quantity reorderLevel leadTime itemType managedBy managedValue batchNumber expiryDate manufacturer length width height weight hsnCode specifications active status posEnabled', {
    customerId: ['Customers', 'customerName'], category: ['Item Groups', 'name', 'name'], uom: ['UOM', 'name', 'name'],
  }),
  master('Vehicle Owners', 'Vehicle Owners', 'owners', 'ownerName vehicleNumber', 'ownerName vehicleNumber panCardDocuments adharCardDocuments rcDocuments', 'ownerPanCard mobileNumber1 mobileNumber2 adharCardNumber rcNumber adharCardBackDocuments rcBackDocuments isActive'),
  master('Vehicles', 'Vehicles', 'vehicles', 'vehicleNumber', 'vehicleNumber ownerId rcDocuments fitnessDocuments weightSlipDocuments chasisDocuments vehiclePhotos', 'pucNumber fitnessNumber chasisNumber insuranceNumber weightSlipNumber vehicleType vehicleWeight vehiclePhoto isActive pucDocuments insuranceDocuments', {
    ownerId: ['Vehicle Owners', ['ownerName', 'vehicleNumber']],
  }),
  master('Rate Master', 'Rate Master', 'rate-master?management=true', 'title', 'title approvalOption', 'customerId branchId locationRates weightRule customWeightRule customRuleType customRuleLimit customRuleToLimit usageMode', {
    customerId: ['Customers', 'customerName'], branchId: ['Branches', 'code'],
  }),
  master('Detention Rule Master', 'Detention Rules', 'detention-rules', 'name movementType detentionType', 'name movementType ruleType', 'detentionType active cutoffTime graceDays additionalDayMethod ratePerDay effectiveFrom priority'),
  master('Email Templates', 'Email Templates', 'email-templates', 'subject', 'subject contentHtml', 'name textPlain'),
];

export const masterBySheet = new Map(workbookMasters.map(master => [master.sheet, master]));
export const masterByKey = new Map(workbookMasters.map(master => [master.key, master]));
export const maxWorkbookRows = 1000;
export const workbookLookupSheet = 'JAYA Lookup Values';
export const rateSlabsSheet = 'Rate Location Slabs';
export const rateSlabColumns = ['rateTitle', 'locationName', 'fromQty', 'toQty', 'rate'];

// These lists help with fields that are stored as editable text instead of IDs.
export const optionalWorkbookLookups = {
  Locations: { state: ['States', 'name'] },
  Items: { subgroup: ['Item Groups', 'subgroups'] },
};

const compoundKey = (fields, row) => fields.map(field => String(row[field] ?? '').trim().toLowerCase()).join('\u001f');
export const rowKey = (master, row) => compoundKey(master.identity, row);
export const referenceKey = (fields, row) => Array.isArray(fields)
  ? fields.map(field => row[field] ?? '').join(' | ')
  : String(row[fields] ?? '');

export const workbookInstructions = [
  ['JAYA master data', 'Instructions'],
  ['Start here', 'Use one row per master record. Keep the worksheet and header names.'],
  ['Linked records', 'Choose a value from the server dropdown or type a name or code for a new record included in this workbook. Vehicle owners use Owner Name | Vehicle Number.'],
  ['Missing links', 'If an export shows [Missing link], replace it with the name or code from that master before importing.'],
  ['Multiple values', 'Enter lists and structured values as JSON. Refer to an export for examples.'],
  ['Rate Master', 'Use Rate Location Slabs to select each location and enter quantities and rate. Leave locationRates blank when using that sheet. Existing exports may contain JSON in locationRates.'],
  ['Documents', 'Vehicle and owner document columns contain lists of approved document links. Transfer or upload the actual files separately.'],
  ['Excel values', 'Use text for identifiers and ISO dates such as 2026-12-23. Enter true or false for boolean fields.'],
  ['Fresh database', 'Create the company and admin first. Select the correct operating company before importing its warehouses.'],
  ['Duplicate rows', 'Imports create records. Existing records are skipped. Review and correct failed rows before retrying.'],
  ['Import order', 'The importer uses worksheet dependency order. The order of rows within a sheet is preserved.'],
];

const boolFields = new Set(['isActualBank', 'isActive', 'active', 'defaultInTransit', 'posEnabled']);
const numberFields = new Set(['value', 'dueDays', 'commissionRate', 'unitPrice', 'quantity', 'reorderLevel', 'leadTime', 'length', 'width', 'height', 'weight', 'vehicleWeight', 'customRuleLimit', 'customRuleToLimit', 'graceDays', 'ratePerDay', 'priority', 'fromQty', 'toQty', 'rate']);
const listFields = new Set(['subgroups', 'billingAddresses', 'shippingAddresses', 'specifications', 'binLocations', 'locationRates', 'rcDocuments', 'panCardDocuments', 'adharCardDocuments', 'adharCardBackDocuments', 'rcBackDocuments', 'fitnessDocuments', 'weightSlipDocuments', 'chasisDocuments', 'vehiclePhotos', 'pucDocuments', 'insuranceDocuments']);

export function parseCell(field, value) {
  if (typeof value === 'string') value = value.trim();
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean') throw new Error('Use a text or numeric value.');
  if (listFields.has(field)) {
    const parsed = JSON.parse(value, (key, entry) => {
      if (['__proto__', 'prototype', 'constructor', '_id', 'companyId', 'createdBy'].includes(key)) {
        throw new Error('Remove internal fields from the JSON list.');
      }
      return entry;
    });
    if (!Array.isArray(parsed)) throw new Error('Enter a JSON list.');
    return parsed;
  }
  if (boolFields.has(field)) {
    if (/^(true|false)$/i.test(String(value))) return String(value).toLowerCase() === 'true';
    throw new Error('Enter true or false.');
  }
  if (numberFields.has(field)) {
    const number = typeof value === 'boolean' ? NaN : Number(value);
    if (!Number.isFinite(number)) throw new Error('Enter a finite number.');
    return number;
  }
  return String(value);
}

export function inspectWorkbook(sheets, selectedKey) {
  const issues = [];
  const rows = [];
  const cells = new Map();
  if (!sheets || typeof sheets !== 'object' || Array.isArray(sheets)) return { issues: ['The workbook is missing.'], rows };
  for (const sheet of Object.keys(sheets)) {
    if (!['Instructions', workbookLookupSheet, rateSlabsSheet].includes(sheet) && !masterBySheet.has(sheet)) issues.push(`Unknown worksheet: ${sheet}.`);
  }
  for (const master of workbookMasters) {
    if (!Object.hasOwn(sheets, master.sheet)) continue;
    const [headers, ...entries] = Array.isArray(sheets[master.sheet]) ? sheets[master.sheet] : [];
    if (!Array.isArray(headers) || !headers.length || headers.some(field => !master.fields.includes(field)) || new Set(headers).size !== headers.length) {
      issues.push(`${master.sheet}: use the headers from the workbook template.`);
      continue;
    }
    const filled = entries.some(entry => Array.isArray(entry) && entry.some(value => value != null && String(value).trim()));
    if (selectedKey && selectedKey !== master.key && filled) {
      issues.push(`${master.sheet}: open All Master Data to import multiple masters together.`);
      continue;
    }
    for (const [index, entry] of entries.entries()) {
      if (!Array.isArray(entry) || !entry.some(value => value != null && String(value).trim())) continue;
      const label = `${master.sheet}, row ${index + 2}`;
      const data = {};
      if (entry.slice(headers.length).some(value => value != null && String(value).trim())) issues.push(`${label}: data found outside the named columns.`);
      for (const [column, field] of headers.entries()) {
        try {
          const value = parseCell(field, entry[column]);
          if (value !== undefined) data[field] = value;
        } catch (error) {
          issues.push(`${label}, ${field}: ${error.message}`);
        }
      }
      for (const field of master.required) {
        if (data[field] !== undefined && !(Array.isArray(data[field]) && !data[field].length)) continue;
        const linkedMaster = master.refs[field]?.[0];
        issues.push(linkedMaster
          ? `${label}: ${field} requires a link to the ${linkedMaster} master. This row could not be imported.`
          : `${label}: ${field} is required.`);
      }
      const key = `${master.key}:${rowKey(master, data)}`;
      if (cells.has(key)) issues.push(`${label}: duplicate of row ${cells.get(key)}.`);
      cells.set(key, index + 2);
      rows.push({ master, data, row: index + 2 });
    }
  }
  const [slabHeaders, ...slabRows] = Array.isArray(sheets[rateSlabsSheet]) ? sheets[rateSlabsSheet] : [];
  if (Object.hasOwn(sheets, rateSlabsSheet)) {
    if (!Array.isArray(slabHeaders) || slabHeaders.length !== rateSlabColumns.length ||
        rateSlabColumns.some(column => !slabHeaders.includes(column))) {
      issues.push(`${rateSlabsSheet}: use the headers from the workbook template.`);
    } else {
      const byTitle = new Map(rows.filter(row => row.master.key === 'Rate Master')
        .map(row => [String(row.data.title).trim().toLowerCase(), row]));
      const inlineTitles = new Set(Array.from(byTitle).filter(([, row]) => row.data.locationRates?.length).map(([title]) => title));
      if (slabRows.length > maxWorkbookRows) issues.push(`Split ${rateSlabsSheet} into batches of at most ${maxWorkbookRows} rows.`);
      for (const [index, entry] of slabRows.entries()) {
        if (!Array.isArray(entry) || !entry.some(value => value != null && String(value).trim())) continue;
        const label = `${rateSlabsSheet}, row ${index + 2}`;
        if (selectedKey && selectedKey !== 'Rate Master') {
          issues.push(`${label}: open Rate Master or import a combined workbook.`);
          continue;
        }
        try {
          const data = Object.fromEntries(slabHeaders.map((field, i) => [field, parseCell(field, entry[i])]));
          const title = String(data.rateTitle ?? '').toLowerCase();
          const parent = byTitle.get(title);
          if (!parent) throw new Error('Enter a matching title on the Rate Master sheet.');
          if (inlineTitles.has(title)) throw new Error('Use either this worksheet or locationRates for this title.');
          if (![data.fromQty, data.toQty, data.rate].every(Number.isFinite) || !data.locationName) {
            throw new Error('Select a location and enter the start quantity, end quantity and rate.');
          }
          const { rateTitle, ...slab } = data;
          (parent.data.locationRates ||= []).push(slab);
        } catch (error) {
          issues.push(`${label}: ${error.message}`);
        }
      }
    }
  }
  if (!rows.length) issues.push('Enter at least one master record.');
  if (rows.length > maxWorkbookRows) issues.push(`Split the workbook into batches of at most ${maxWorkbookRows} records.`);
  return { issues, rows };
}
