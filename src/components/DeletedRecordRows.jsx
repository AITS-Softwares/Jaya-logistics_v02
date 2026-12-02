'use client';

import { useEffect, useRef, useState } from 'react';
import { DELETED_LIST_COLUMNS } from '@/lib/deletion/listPresentation.mjs';

const dateLabel = (input, withTime = false) => {
  if (!input) return '—';
  const date = new Date(input);
  if (!Number.isFinite(date.getTime())) return String(input);
  return withTime ? date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : date.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' });
};

// Mounted only for the Deleted filter, inside the existing list's tbody.
export default function DeletedRecordRows({ type, search = '', fromDate = '', toDate = '', onRestored }) {
  const columns = DELETED_LIST_COLUMNS[type];
  const [page, setPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [restoring, setRestoring] = useState(null);
  const restorePending = useRef(false);
  const mounted = useRef(true);
  const filterKey = JSON.stringify([type, search.trim(), fromDate, toDate]);
  const queryKey = `${filterKey}:${page}:${refresh}`;

  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { setPage(1); }, [filterKey]);
  useEffect(() => {
    const reload = () => setRefresh((value) => value + 1);
    window.addEventListener('logistics:records-changed', reload);
    window.addEventListener('logistics:deleted-refresh', reload);
    window.addEventListener('focus', reload);
    return () => {
      window.removeEventListener('logistics:records-changed', reload);
      window.removeEventListener('logistics:deleted-refresh', reload);
      window.removeEventListener('focus', reload);
    };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setBusy(true);
    setError('');
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ type, includeDeleted: 'true', search: search.trim(), fromDate, toDate, page: String(page), pageSize: '25' });
        const response = await fetch(`/api/deletion?${params}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }, cache: 'no-store', signal: controller.signal,
        });
        const body = await response.json();
        if (!response.ok || !body.success) throw new Error(body.message || 'Could not load deleted records.');
        if (!controller.signal.aborted) {
          setResult({ ...body, queryKey });
          if (body.page !== page) setPage(body.page);
        }
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message || 'Could not load deleted records.');
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [type, search, fromDate, toDate, page, refresh, queryKey]);

  async function restore(record) {
    if (restorePending.current) return;
    restorePending.current = true;
    setRestoring(record._id);
    setError('');
    try {
      const response = await fetch('/api/deletion', {
        method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token')}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id: record._id }),
      });
      const body = await response.json();
      if (!response.ok || !body.success) throw new Error(body.message || 'Could not restore record.');
      window.dispatchEvent(new CustomEvent('logistics:records-changed'));
      if (mounted.current) {
        setResult(null);
        onRestored?.();
      }
    } catch (err) { if (mounted.current) setError(err.message || 'Could not restore record.'); }
    finally { restorePending.current = false; if (mounted.current) setRestoring(null); }
  }

  const current = result?.queryKey === queryKey ? result : null;
  const records = current?.data || [];
  const loading = busy || (!current && !error);
  return <>
    {error && <tr><td colSpan={columns.length} className="px-4 py-3 text-red-700"><p role="alert">{error}</p><button type="button" onClick={() => setRefresh((value) => value + 1)} className="mt-2 underline">Retry</button></td></tr>}
    {loading ? <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500" role="status">Loading deleted records…</td></tr> : records.length ? records.map((record, index) => {
      const isRoot = record.deleteRootType === type && record.deleteRootNo === record.recordNo;
      return <tr key={record._id} className="bg-red-50/50 text-slate-600">
        {columns.map((column, columnIndex) => <td key={columnIndex} className={`px-4 py-3 align-top ${column === 'actions' ? 'text-center' : ''}`}>
          {column === 'index' ? (current.page - 1) * current.pageSize + index + 1 : column === 'record' ? <div className="min-w-56 max-w-sm whitespace-normal">
            <div className="font-semibold text-slate-900">{record.recordNo} <span className="ml-1 inline-flex rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700">Deleted</span></div>
            <p className="mt-1 break-words text-xs"><span className="font-semibold">Reason:</span> {record.deleteReason || 'Not recorded'}</p>
            <p className="mt-1 text-xs"><span className="font-semibold">Deleted:</span> {dateLabel(record.deletedAt, true)}</p>
          </div> : column === 'date' ? dateLabel(record.date) : column === 'status' ? <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-bold text-red-700">Deleted</span> : column === 'actions' ? current.canRestore ? <button
            type="button" disabled={!isRoot || restoring !== null} onClick={() => restore(record)}
            title={isRoot ? 'Restore record and its linked deletion batch' : `Restore ${record.deleteRootNo || 'the deleted parent'} first`}
            className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >{restoring === record._id ? 'Restoring…' : isRoot ? '↶ Restore' : 'Restore parent first'}</button> : '—' : column === 'blank' ? '—' : ['dueDate', 'paymentDate', 'unloading'].includes(column) ? dateLabel(record.cells[column]) : record.cells[column] === '' ? '—' : record.cells[column] ?? '—'}
        </td>)}
      </tr>;
    }) : !error && <tr><td colSpan={columns.length} className="px-4 py-12 text-center text-slate-500">No deleted records match these filters.</td></tr>}
    {current && !loading && <tr><td colSpan={columns.length} className="border-t border-slate-200 bg-slate-50 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span>{current.total} deleted record{current.total === 1 ? '' : 's'} · Showing deleted records only</span>
        <div className="flex items-center gap-3">
          <button type="button" disabled={current.page <= 1 || restoring !== null} onClick={() => setPage(current.page - 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Previous</button>
          <span>Page {current.page} of {Math.max(1, Math.ceil(current.total / current.pageSize))}</span>
          <button type="button" disabled={current.page * current.pageSize >= current.total || restoring !== null} onClick={() => setPage(current.page + 1)} className="rounded border bg-white px-3 py-1 disabled:opacity-50">Next</button>
        </div>
      </div>
    </td></tr>}
  </>;
}
