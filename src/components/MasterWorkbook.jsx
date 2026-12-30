'use client';

import { createContext, useContext, useEffect, useId, useImperativeHandle, useRef, useState } from 'react';
import { FaDownload, FaFileUpload } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import { masterByKey, masterBySheet, workbookInstructions, workbookMasters, maxWorkbookRows, workbookLookupSheet, rateSlabsSheet } from '@/lib/masterWorkbook.mjs';

export const MasterWorkbookAccess = createContext(false);
const button = 'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50';

export function isJayaMasterWorkbook(workbook) {
  if (workbook.Custprops?.JayaMasterWorkbook === '1' ||
      workbook.Sheets.Instructions?.A1?.v === workbookInstructions[0][0]) return true;

  // A workbook edited or resaved outside JAYA may lose its custom property.
  return Object.entries(workbook.Sheets).some(([name, sheet]) => {
    const master = masterBySheet.get(name);
    if (!master) return false;
    const headers = new Set(Object.entries(sheet)
      .filter(([address]) => /^[A-Z]+1$/.test(address))
      .map(([, cell]) => cell?.v));
    return master.fields.slice(0, 2).every(field => headers.has(field));
  });
}

async function workbookRequest(key, payload) {
  const query = key ? `?master=${encodeURIComponent(key)}` : '';
  const token = localStorage.getItem('token');
  const response = await fetch(`/api/master-workbook${query}`, {
    headers: { Authorization: `Bearer ${token}`, ...(payload ? { 'Content-Type': 'application/json' } : {}) },
    ...(payload ? { method: 'POST', body: JSON.stringify({ ...payload, master: key }) } : {}),
  });
  const result = await response.json();
  if (!response.ok && !result.issues) throw new Error(result.error || 'The workbook request failed.');
  return result;
}

async function downloadTemplate(key) {
  const query = new URLSearchParams({ format: 'template' });
  if (key) query.set('master', key);
  const token = localStorage.getItem('token');
  const response = await fetch(`/api/master-workbook?${query}`, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error || 'Could not download the Excel template.');
  }
  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = `${key ? masterByKey.get(key).sheet.replaceAll(' ', '-') : 'JAYA-Master-Data'}-Template.xlsx`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function createMasterWorkbook(XLSX, masters, data) {
  const book = XLSX.utils.book_new();
  book.Custprops = { JayaMasterWorkbook: '1' };
  if (data === undefined) {
    const instructions = XLSX.utils.aoa_to_sheet(workbookInstructions.map(row => [...row]));
    instructions['!cols'] = [{ wch: 23 }, { wch: 112 }];
    XLSX.utils.book_append_sheet(book, instructions, 'Instructions');
  }
  for (const master of masters) {
    const values = (data?.[master.sheet] || []).map(row => master.fields.map(field => row[field] ?? ''));
    const sheet = XLSX.utils.aoa_to_sheet([master.fields, ...values]);
    sheet['!cols'] = master.fields.map(field => ({ wch: Math.max(field.length + 3, 20) }));
    XLSX.utils.book_append_sheet(book, sheet, master.sheet);
  }
  return book;
}

async function downloadWorkbook(masters, data) {
  const XLSX = await import('xlsx');
  const book = createMasterWorkbook(XLSX, masters, data);
  const filename = masters.length === 1 ? masters[0].sheet.replaceAll(' ', '-') : 'JAYA-Master-Data';
  XLSX.writeFile(book, `${filename}-${data === undefined ? 'Template' : 'Export'}.xlsx`);
}

async function readWorkbook(file) {
  if (file.size > 2 * 1024 * 1024 || !file.name.toLowerCase().endsWith('.xlsx')) throw new Error('Select an .xlsx workbook under 2 MB.');
  const XLSX = await import('xlsx');
  const book = XLSX.read(await file.arrayBuffer(), { sheetRows: maxWorkbookRows + 2 });
  const sheets = Object.create(null);
  for (const name of book.SheetNames) {
    if (name === 'Instructions' || name === workbookLookupSheet) continue;
    const sheet = book.Sheets[name];
    if (!sheet?.['!ref']) continue;
    if (XLSX.utils.decode_range(sheet['!ref']).e.c > 60) throw new Error(`${name} has too many columns. Use the template headers.`);
    if (Object.values(sheet).some(cell => cell?.f)) throw new Error(`${name} contains formulas. Paste values into the template before importing.`);
    const originalRange = sheet['!fullref'] || sheet['!ref'];
    if (XLSX.utils.decode_range(originalRange).e.r > maxWorkbookRows) throw new Error(`Split ${name} into batches of at most ${maxWorkbookRows} rows.`);
    sheets[name] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: null, blankrows: true });
  }
  return sheets;
}

function WorkbookPanel({ masterKey, legacyUpload, workbookRef, onImported, allMasters = false }) {
  const [busy, setBusy] = useState(false);
  const [fileData, setFileData] = useState(null);
  const [report, setReport] = useState(null);
  const migration = allMasters;
  const [showImport, setShowImport] = useState(false);
  const dialog = useRef(null);
  const fileInput = useRef(null);
  const dialogToastId = useId();
  const currentMaster = masterByKey.get(masterKey);
  const masters = allMasters ? workbookMasters : [currentMaster];
  const scope = allMasters ? undefined : masterKey;
  const ready = report?.results?.some(row => row.status === 'ready');
  const invalid = report?.issues?.length || report?.results?.some(row => row.status === 'invalid');

  useEffect(() => {
    if (showImport && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [showImport]);

  async function run(task, { insideDialog = false } = {}) {
    setBusy(true);
    try { await task(); }
    catch (err) {
      toast.error(err?.message || 'Excel operation failed.', insideDialog ? { containerId: dialogToastId } : undefined);
    }
    finally { setBusy(false); }
  }

  async function previewFile(file) {
    setFileData(null);
    setReport(null);
    await run(async () => {
      const sheets = await readWorkbook(file);
      const hasOtherMasters = Object.entries(sheets).some(([name, entries]) =>
        name !== currentMaster?.sheet && !(masterKey === 'Rate Master' && name === rateSlabsSheet) &&
        entries.slice(1).some(row => row.some(value => String(value ?? '').trim())));
      if (!allMasters && hasOtherMasters) throw new Error('Use Settings → Master Data Migration to import a workbook containing multiple masters.');
      const preview = await workbookRequest(scope, { mode: 'preview', sheets });
      setFileData(sheets);
      setReport(preview);
      setShowImport(true);
    });
  }

  useImperativeHandle(workbookRef, () => ({
    downloadTemplate() {
      return run(() => downloadTemplate(masterKey));
    },
    async open(file) {
      await previewFile(file);
    },
  }));

  function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) previewFile(file);
  }

  function commit() {
    if (!fileData || !ready || invalid || busy) return;
    const sheets = fileData;
    setFileData(null);
    setReport(null);
    run(async () => {
      const result = await workbookRequest(scope, { mode: 'import', sheets, migration });
      setReport(result);
      if (result.results?.some(row => row.status === 'created')) onImported?.();
    }, { insideDialog: true });
  }

  return (
    <div aria-label={`${allMasters ? 'Master migration' : masterKey} Excel actions`} className="flex flex-wrap items-center gap-2">
      {!legacyUpload && !allMasters && (
        <button type="button" className={`${button} bg-gray-900 hover:bg-gray-700`} disabled={busy} onClick={() => run(() => downloadTemplate(masterKey))}>
          <FaDownload aria-hidden="true" className="text-xs" /> Template
        </button>
      )}
      {!workbookRef && (
        <button type="button" className={`${button} bg-violet-600 hover:bg-violet-700`} disabled={busy} onClick={() => fileInput.current?.click()}>
          <FaFileUpload aria-hidden="true" className="text-xs" /> {allMasters ? 'Import All Masters' : 'Import Excel'}
        </button>
      )}
      <input ref={fileInput} type="file" hidden accept=".xlsx" aria-label="Choose Excel workbook" onChange={upload} disabled={busy} />
      <button type="button" className={`${button} bg-emerald-700 hover:bg-emerald-800`} disabled={busy} onClick={() => run(async () => {
          const result = await workbookRequest(scope);
          await downloadWorkbook(masters, result.data);
        })}>{allMasters ? 'Export All Masters' : 'Export Excel'}</button>
      {busy && !showImport && <span role="status" className="text-sm text-slate-600">Processing workbook…</span>}
      <dialog ref={dialog} aria-label={`Import ${masterKey} from Excel`} className="m-auto w-[min(94vw,56rem)] max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-800 shadow-xl backdrop:bg-slate-900/50" onCancel={event => {
        if (busy) event.preventDefault();
      }} onClose={() => {
        toast.dismiss({ containerId: dialogToastId });
        setShowImport(false);
        setReport(null);
        setFileData(null);
      }}>
      <ToastContainer containerId={dialogToastId} limit={2} />
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{allMasters ? 'Import all master data' : `Import ${masterKey}`}</h2>
        <button type="button" disabled={busy} onClick={() => dialog.current?.close()} className="rounded border px-3 py-1.5 disabled:opacity-50">Close</button>
      </div>
      {busy && <p className="mt-3" role="status">Processing workbook…</p>}
      {!!report?.issues?.length && <ul className="mt-3 list-disc pl-5 text-red-700">{report.issues.map((issue, i) => <li key={i}>{issue}</li>)}</ul>}
      {!!report?.results?.length && (
        <div className="mt-3 max-h-60 overflow-auto">
          <table className="w-full text-left">
            <thead><tr className="border-b"><th>Worksheet</th><th>Row</th><th>Result</th><th>Details</th></tr></thead>
            <tbody>{report.results.map(row => (
              <tr className="border-b" key={`${row.sheet}:${row.row}`}>
                <td className="py-1">{row.sheet}</td><td>{row.row}</td><td>{row.status}</td><td>{row.message}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
      {report?.remaining > 0 && <p className="mt-2 text-red-700" role="alert">Import stopped. {report.remaining} rows were not processed. Correct the failed row before retrying.</p>}
      {fileData && ready && !invalid && (
        <div className="mt-3">
          <p className="mb-2">Rows marked ready will be sent to the normal master forms’ validation. Existing records are skipped. Import stops at the first save error.</p>
          <button type="button" className="rounded bg-blue-700 px-3 py-1.5 text-white" disabled={busy} onClick={commit}>Import new records</button>
        </div>
      )}
      {!onImported && report?.results?.some(row => row.status === 'created') && <button type="button" className="mt-2 text-blue-700 underline" onClick={() => window.location.reload()}>Refresh records</button>}
      </dialog>
    </div>
  );
}

export default function MasterWorkbook({ masterKey, legacyUpload = false, workbookRef, onImported }) {
  const isAdmin = useContext(MasterWorkbookAccess);
  return isAdmin && masterByKey.has(masterKey)
    ? <WorkbookPanel key={masterKey} masterKey={masterKey} legacyUpload={legacyUpload} workbookRef={workbookRef} onImported={onImported} />
    : null;
}

export function MasterDataMigration() {
  const isAdmin = useContext(MasterWorkbookAccess);
  return isAdmin ? (
    <section className="mx-auto max-w-5xl p-6">
      <h1 className="mb-3 text-2xl font-bold text-slate-900">Master Data Migration</h1>
      <p className="mb-5 text-sm text-slate-600">Transfer supported master records between JAYA systems. Import validates linked records and skips existing records. Automatic ERPNext sync is skipped during migration.</p>
      <WorkbookPanel allMasters />
    </section>
  ) : <p role="alert" className="p-6 text-red-700">Only a JAYA administrator can access Master Data Migration.</p>;
}
