import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import dbConnect from '@/lib/db';
import { validateMasterDataRequest } from '@/lib/masterDataPermission';
import { savesMasterDirectly } from '@/lib/masterApprovalPolicy.mjs';
import { activeOperatingCompanyId } from '@/lib/companyScope';
import { masterWorkbookRoutes } from '@/lib/masterWorkbookRoutes';
import { runMasterWorkbookWrite } from '@/lib/masterWorkbookContext.mjs';
import { createMasterTemplate } from '@/lib/masterWorkbookTemplate.mjs';
import {
  inspectWorkbook, masterByKey, optionalWorkbookLookups, referenceKey, rowKey, workbookMasters,
} from '@/lib/masterWorkbook.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
const maxBodyBytes = 2 * 1024 * 1024;
const leaseDuration = 30 * 60 * 1000;
const missingLinkPrefix = '[Missing link] ';
const normal = value => String(value ?? '').trim().toLowerCase();
const isId = value => /^[\da-f]{24}$/i.test(String(value));
const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

async function authorize(req) {
  const access = await validateMasterDataRequest(req, 'view', 'Master Data');
  if (access.error) return { response: json({ error: access.error }, access.status) };
  if (!access.user?.companyId || !savesMasterDirectly(access.user)) return { response: json({ error: 'Company Administrator access is required.' }, 403) };
  return { user: access.user };
}

async function callMaster(req, master, method, body, page) {
  const url = new URL(`/api/${master.api}`, 'http://localhost');
  if (page) {
    url.searchParams.set('page', page);
    url.searchParams.set('limit', '100');
  }
  const headers = { authorization: req.headers.get('authorization'), 'content-type': 'application/json' };
  const handler = masterWorkbookRoutes[master.api.split('?')[0]][method];
  const response = await handler(new NextRequest(url, {
    method, headers, ...(body ? { body: JSON.stringify(body) } : {}),
  }));
  const result = await response.json();
  if (!response.ok || result.success === false) {
    const message = response.status < 500 ? (result.message || result.error) : null;
    throw new Error(typeof message === 'string' ? message.slice(0, 250) : `The ${master.sheet} operation failed.`);
  }
  return result;
}

async function listMaster(req, master, user) {
  const first = await callMaster(req, master, 'GET', null, master.key === 'Sub Companies' ? 1 : undefined);
  if (!Array.isArray(first.data)) throw new Error(`Could not read ${master.sheet}.`);
  const rows = [...first.data];
  const pages = Number(first.pagination?.pages || 1);
  if (pages > 100) throw new Error(`Too many pages to read ${master.sheet} in one workbook.`);
  for (let page = 2; page <= pages; page++) {
    const next = await callMaster(req, master, 'GET', null, page);
    rows.push(...next.data);
  }
  if (master.key === 'Warehouse Details') {
    // The normal create endpoint uses the operating company in the signed session.
    const operatingId = String(user.activeOperatingCompanyId || '');
    return rows.filter(row => String(row.subCompanyId?._id || row.subCompanyId || '') === operatingId);
  }
  return rows;
}

function exportReference(value, [target, fields], lists) {
  if (value == null || value === '') return '';
  const id = value?._id || value;
  const match = lists.get(target)?.find(row => String(row._id) === String(id));
  const key = match && referenceKey(fields, match);
  if (key) return key;
  if (typeof value === 'string' && !isId(value)) return value;
  const label = typeof id === 'string' ? id : 'record unavailable';
  return `${missingLinkPrefix}${target}: ${label}`;
}

function exportRow(master, row, lists) {
  const data = {};
  for (const field of master.fields) {
    let value = row[field];
    if (Object.hasOwn(master.refs, field)) {
      if (master.key === 'Warehouse Details' && typeof value === 'string' && !isId(value)) {
        // These warehouse fields already store the displayed names.
        value = value.trim();
      } else {
        value = exportReference(value, master.refs[field], lists);
      }
    }
    if (field === 'locationRates' && Array.isArray(value)) {
      value = value.filter(rate => rate.isActive !== false).map(rate => ({
        locationName: exportReference(rate.locationId, ['Locations', 'name'], lists),
        fromQty: rate.fromQty, toQty: rate.toQty, rate: rate.rate,
      }));
    }
    data[field] = typeof value === 'object' && value !== null
      ? JSON.stringify(value, (fieldName, fieldValue) => fieldName === '_id' ? undefined : fieldValue)
      : value ?? '';
  }
  return data;
}

function referenceTargets(masters) {
  const needed = new Set();
  function add(master) {
    if (needed.has(master.key)) return;
    needed.add(master.key);
    Object.values(master.refs).forEach(([key]) => add(masterByKey.get(key)));
    if (master.key === 'Rate Master') add(masterByKey.get('Locations'));
  }
  masters.forEach(add);
  return workbookMasters.filter(master => needed.has(master.key));
}

async function loadLists(req, masters, user) {
  const lists = new Map();
  for (const master of referenceTargets(masters)) lists.set(master.key, await listMaster(req, master, user));
  return lists;
}

async function templateLists(req, masters, user) {
  const keys = new Set();
  for (const master of masters) {
    for (const [key] of Object.values({ ...master.refs, ...optionalWorkbookLookups[master.key] })) keys.add(key);
    if (master.key === 'Rate Master') keys.add('Locations');
  }
  const lists = new Map();
  for (const master of workbookMasters) {
    if (keys.has(master.key)) lists.set(master.key, await listMaster(req, master, user));
  }
  return lists;
}

function resolveReference(value, [target, fields, mode], lists, countryId, virtual = false) {
  if (value == null || value === '') return undefined;
  if (String(value).startsWith(missingLinkPrefix)) {
    throw new Error(`Linked record is missing from the ${target} master. This row could not be imported. Replace "${value}" with an existing name or code, or add the record to the ${target} sheet.`);
  }
  const candidates = (lists.get(target) || []).filter(row =>
    (target !== 'States' || String(row.country?._id || row.country) === String(countryId) || normal(row.country) === normal(countryId)) &&
    (normal(referenceKey(fields, row)) === normal(value) || (mode === 'name' && normal(row.name) === normal(value))));
  const match = candidates.filter(row => normal(referenceKey(fields, row)) === normal(value));
  if (!match.length && mode === 'name') match.push(...candidates);
  if (!match.length) throw new Error(`"${value}" is missing from the ${target} master. This row could not be imported. Correct the name or code, or add the record to the ${target} sheet.`);
  if (match.length > 1) throw new Error(`"${value}" matches several records in the ${target} master. This row could not be imported.`);
  if (mode === 'name') return match[0].name;
  return mode === 'code' ? referenceKey(fields, match[0]) : match[0]._id || (virtual ? value : undefined);
}

function resolveRow(master, data, lists, virtual = false) {
  const result = { ...data };
  for (const [field, ref] of Object.entries(master.refs)) {
    if (data[field] === undefined) continue;
    const country = master.key === 'Warehouse Details' && field === 'state'
      ? lists.get('Countries')?.find(row => normal(row.name) === normal(result.country))
      : null;
    result[field] = resolveReference(data[field], ref, lists, country?._id || country?.code, virtual);
  }
  if (master.key === 'Items' && data.subgroup) {
    const group = lists.get('Item Groups')?.find(row => normal(row.name) === normal(result.category));
    const subgroup = group?.subgroups?.find(name => normal(name) === normal(data.subgroup));
    if (!subgroup) throw new Error(`Subgroup "${data.subgroup}" is missing from "${result.category}" in the Item Groups master. This row could not be imported.`);
    result.subgroup = subgroup;
  }
  if (master.key === 'Rate Master') {
    if (!['standard', 'manual_rate_default', undefined].includes(data.usageMode)) throw new Error('Unknown rate usage mode.');
    if (data.usageMode !== 'manual_rate_default' && (!result.customerId || !result.branchId)) throw new Error('Customer and Branch are required for standard rates.');
    if (!data.locationRates?.length && data.usageMode !== 'manual_rate_default') throw new Error('At least one location rate is required.');
    if (data.locationRates) result.locationRates = data.locationRates.map((entry, index) => {
      if (typeof entry?.locationName !== 'string' || !entry.locationName.trim()) {
        throw new Error(`Rate ${index + 1} is missing a link to the Locations master. This row could not be imported.`);
      }
      if ([entry.fromQty, entry.toQty, entry.rate].some(value => typeof value !== 'number' || !Number.isFinite(value) || value < 0) ||
          entry.toQty <= entry.fromQty) throw new Error('Each rate requires a location name, nonnegative values and an end quantity above its start.');
      return {
        locationId: resolveReference(entry.locationName, ['Locations', 'name'], lists, null, virtual),
        fromQty: entry.fromQty, toQty: entry.toQty, rate: entry.rate,
      };
    });
  }
  return result;
}

function sameRow(master, data, lists) {
  return lists.get(master.key)?.some(row =>
    rowKey(master, exportRow({ ...master, fields: master.identity }, row, lists)) === rowKey(master, data));
}

function statusRows(rows, lists) {
  const planningLists = new Map(Array.from(lists, ([key, data]) => [key, [...data]]));
  return rows.map(({ master, data, row }) => {
    try {
      const resolved = resolveRow(master, data, planningLists, true);
      if (sameRow(master, data, planningLists)) return { sheet: master.sheet, row, status: 'existing' };
      planningLists.get(master.key).push({ ...data, ...(master.key === 'States' ? { country: resolved.country } : {}) });
      return { sheet: master.sheet, row, status: 'ready' };
    } catch (error) {
      return { sheet: master.sheet, row, status: 'invalid', message: error.message };
    }
  });
}

async function acquireLease(companyId) {
  await dbConnect();
  const collection = mongoose.connection.db.collection('master_workbook_locks');
  const id = String(companyId);
  const owner = randomUUID();
  const expiresAt = () => new Date(Date.now() + leaseDuration);
  try {
    await collection.updateOne(
      { _id: id, expiresAt: { $lte: new Date() } },
      { $set: { owner, expiresAt: expiresAt() } },
      { upsert: true },
    );
  } catch (error) {
    if (error.code === 11000) return null;
    throw error;
  }
  return {
    async renew() {
      const result = await collection.updateOne({ _id: id, owner }, { $set: { expiresAt: expiresAt() } });
      if (!result.matchedCount) throw new Error('The workbook import session expired. Revalidate before retrying.');
    },
    async release() { await collection.deleteOne({ _id: id, owner }); },
  };
}

export async function GET(req) {
  try {
    const { response, user } = await authorize(req);
    if (response) return response;
    const parameters = new URL(req.url).searchParams;
    const key = parameters.get('master');
    if (key && !masterByKey.has(key)) return json({ error: 'Unknown master.' }, 400);
    const masters = key ? [masterByKey.get(key)] : workbookMasters;
    if (parameters.get('format') === 'template') {
      const lists = await templateLists(req, masters, user);
      const file = createMasterTemplate(masters, lists);
      const name = key ? masters[0].sheet.replaceAll(' ', '-') : 'JAYA-Master-Data';
      return new NextResponse(new Uint8Array(file), {
        headers: {
          'Cache-Control': 'no-store',
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="${name}-Template.xlsx"`,
        },
      });
    }
    const lists = await loadLists(req, masters, user);
    const data = Object.fromEntries(masters.map(master => [master.sheet, lists.get(master.key)
      .filter(row => !['Suppliers', 'Rate Master'].includes(master.key) || (row.approvalStatus === 'Approved' && (master.key !== 'Rate Master' || row.isActive !== false)))
      .map(row => exportRow(master, row, lists))]));
    return json({ data });
  } catch (error) {
    console.error('Master workbook download failed', error.message);
    return json({ error: error.message || 'Excel download failed.' }, 500);
  }
}

export async function POST(req) {
  let lease;
  try {
    const { response, user } = await authorize(req);
    if (response) return response;
    const length = Number(req.headers.get('content-length'));
    if (length > maxBodyBytes) return json({ error: 'Workbook exceeds the import size limit.' }, 413);
    let payload;
    try {
      const reader = req.body?.getReader();
      if (!reader) return json({ error: 'The workbook is missing.' }, 400);
      const chunks = [];
      let bytes = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        bytes += value.byteLength;
        if (bytes > maxBodyBytes) {
          await reader.cancel();
          return json({ error: 'Workbook exceeds the import size limit.' }, 413);
        }
        chunks.push(value);
      }
      payload = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return json({ error: 'The workbook data is invalid.' }, 400);
    }
    const { mode, master: key, sheets, migration = false } = payload || {};
    if (!['preview', 'import'].includes(mode) || typeof migration !== 'boolean' || (key && !masterByKey.has(key))) return json({ error: 'Invalid workbook request.' }, 400);
    const { issues, rows } = inspectWorkbook(sheets, key);
    if (issues.length) return json({ issues: issues.slice(0, 100), results: [] }, 422);
    if (rows.some(row => row.master.key === 'Warehouse Details')) activeOperatingCompanyId(user);
    if (mode === 'import') {
      lease = await acquireLease(user.companyId);
      if (!lease) return json({ error: 'Another workbook import is running for this company.' }, 409);
    }
    const lists = await loadLists(req, [...new Set(rows.map(row => row.master))], user);
    const preview = statusRows(rows, lists);
    if (mode === 'preview' || preview.some(row => row.status === 'invalid')) return json({ results: preview });
    const results = [];
    for (const { master, row, data } of rows) {
      try {
        if (sameRow(master, data, lists)) {
          results.push({ sheet: master.sheet, row, status: 'existing' });
          continue;
        }
        await lease.renew();
        const body = resolveRow(master, data, lists);
        const result = await runMasterWorkbookWrite(migration, () => callMaster(req, master, 'POST', body));
        if (!result.data?._id) throw new Error('The create endpoint did not return a master ID. Check existing records before retrying.');
        const imported = { ...result.data };
        if (master.key === 'States') imported.country = result.data.country;
        lists.get(master.key).push(imported);
        console.info('Master workbook created record', { companyId: user.companyId, actor: user.id, master: master.key, id: imported._id, migration });
        results.push({ sheet: master.sheet, row, status: 'created' });
      } catch (error) {
        results.push({ sheet: master.sheet, row, status: 'failed', message: error.message });
        break;
      }
    }
    return json({ results, remaining: rows.length - results.length });
  } catch (error) {
    console.error('Master workbook import failed', error.message);
    return json({ error: error.message || 'Import failed.' }, 500);
  } finally {
    if (lease) {
      try { await lease.release(); }
      catch (error) { console.error('Could not release master workbook lock', error.message); }
    }
  }
}
