import * as XLSX from 'xlsx';
import { addDropdownValidations } from './excelDropdowns.mjs';
import {
  maxWorkbookRows, optionalWorkbookLookups, rateSlabColumns, rateSlabsSheet,
  referenceKey, workbookInstructions, workbookLookupSheet,
} from './masterWorkbook.mjs';

const locationOptions = ['Locations', 'name'];
const rateTitleRange = `'Rate Master'!$A$2:$A$${maxWorkbookRows + 1}`;
const maxSheetRows = 1048576;

function addSheet(book, name, rows) {
  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = rows[0].map(label => ({ wch: Math.max(String(label ?? '').length + 3, 20) }));
  XLSX.utils.book_append_sheet(book, sheet, name);
  return sheet;
}

function optionsFor(lists, [key, field]) {
  const values = (lists.get(key) || [])
    .filter(row => row.isActive !== false && (key !== 'General Ledger' || row.status !== 'Inactive'))
    .flatMap(row => Array.isArray(row[field]) ? row[field] : [referenceKey(field, row)])
    .map(value => String(value ?? '').trim())
    .filter(Boolean);
  const sorted = [...new Map(values.map(value => [value.toLowerCase(), value])).values()].sort((a, b) => a.localeCompare(b));
  if (sorted.length >= maxSheetRows) throw new Error(`Too many ${key} records for an Excel dropdown.`);
  return sorted;
}

export function createMasterTemplate(masters, lists) {
  const book = XLSX.utils.book_new();
  book.Custprops = { JayaMasterWorkbook: '1' };
  const instructions = addSheet(book, 'Instructions', workbookInstructions);
  instructions['!cols'] = [{ wch: 23 }, { wch: 112 }];
  const validations = new Map();
  const options = XLSX.utils.aoa_to_sheet([]);
  const names = [];
  const catalog = new Map();

  function optionRange(ref) {
    const key = JSON.stringify(ref);
    if (catalog.has(key)) return catalog.get(key);
    const values = optionsFor(lists, ref);
    if (!values.length) return null;
    const index = catalog.size;
    const column = XLSX.utils.encode_col(index);
    const name = `JayaLookup_${index + 1}`;
    XLSX.utils.sheet_add_aoa(options, [[ref[0]], ...values.map(value => [value])], { origin: `${column}1` });
    names.push({ Name: name, Ref: `'${workbookLookupSheet}'!$${column}$2:$${column}$${values.length + 1}` });
    catalog.set(key, name);
    return name;
  }

  function addRule(sheetNumber, field, fields, formula) {
    const index = fields.indexOf(field);
    if (!formula || index === -1) return;
    const column = XLSX.utils.encode_col(index);
    if (!validations.has(sheetNumber)) validations.set(sheetNumber, []);
    validations.get(sheetNumber).push({ target: `${column}2:${column}${maxWorkbookRows + 1}`, formula });
  }

  for (const master of masters) {
    addSheet(book, master.sheet, [master.fields]);
    for (const [field, ref] of Object.entries({ ...master.refs, ...optionalWorkbookLookups[master.key] })) {
      addRule(book.SheetNames.length, field, master.fields, optionRange(ref));
    }
  }
  if (masters.some(master => master.key === 'Rate Master')) {
    addSheet(book, rateSlabsSheet, [rateSlabColumns]);
    names.push({ Name: 'JayaRateTitles', Ref: rateTitleRange });
    addRule(book.SheetNames.length, 'rateTitle', rateSlabColumns, 'JayaRateTitles');
    addRule(book.SheetNames.length, 'locationName', rateSlabColumns, optionRange(locationOptions));
  }
  if (catalog.size) {
    XLSX.utils.book_append_sheet(book, options, workbookLookupSheet);
    XLSX.utils.book_set_sheet_visibility(book, workbookLookupSheet, 1);
  }
  book.Workbook ??= {};
  book.Workbook.Names = names;
  return addDropdownValidations(XLSX.write(book, { type: 'buffer', bookType: 'xlsx' }), validations);
}
