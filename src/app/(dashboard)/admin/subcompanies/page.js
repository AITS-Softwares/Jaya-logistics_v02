// src/app/(dashboard)/admin/subcompanies/page.js
'use client';

import MasterWorkbook from "@/components/MasterWorkbook";
import { useState, useEffect, useRef } from 'react';
import { usePermission } from '../hooks/usePermission';

const companySyncUrl = '/api/erpnext/companies/sync';

function ErpNextCompanyPicker({ subCompany, onClose, onSaved, onBillingDetails }) {
  const dialogRef = useRef(null);
  const [directory, setDirectory] = useState(null);
  const [selection, setSelection] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const selected = directory?.registrations[selection];
  const canSave = Boolean(selected && selected.gstin === directory.localGstin);

  useEffect(() => {
    const controller = new AbortController();
    const dialog = dialogRef.current;
    dialog.showModal();
    async function loadRegistrations() {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${companySyncUrl}?subCompanyId=${encodeURIComponent(subCompany._id)}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
          cache: 'no-store',
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.message || 'Could not load ERPNext registrations.');
        if (controller.signal.aborted) return;
        setDirectory(data);
        const current = data.registrations.findIndex(row =>
          row.companyId === data.mapping?.companyId && row.gstin === data.mapping?.gstin);
        if (current >= 0) setSelection(String(current));
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message || 'Could not load ERPNext registrations.');
      }
    }
    loadRegistrations();
    return () => {
      controller.abort();
      dialog.close();
    };
  }, [subCompany._id]);

  async function save(event) {
    event.preventDefault();
    if (!canSave || saving) return;
    setSaving(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(companySyncUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          subCompanyId: subCompany._id,
          erpNextCompanyId: selected.companyId,
          gstin: selected.gstin,
          updatedAt: directory.updatedAt,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || 'Could not save the ERPNext mapping.');
      onSaved(result.mapping);
    } catch (err) {
      setError(err.message || 'Could not save the ERPNext mapping.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="erpnext-picker-title"
      className="w-[calc(100%-2rem)] max-w-xl rounded-lg border border-gray-200 p-0 shadow-lg backdrop:bg-black/40"
      onCancel={event => { event.preventDefault(); if (!saving) onClose(); }}
    >
      <form onSubmit={save} className="space-y-4 p-5">
        <div>
          <h2 id="erpnext-picker-title" className="text-lg font-bold">Sync ERPNext Company</h2>
          <p className="mt-1 text-sm text-slate-600">Select the ERPNext GST registration for this operating company.</p>
        </div>
        <dl className="grid gap-2 rounded border bg-slate-50 p-3 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-600">Sub-company</dt><dd className="font-semibold">{subCompany.name} ({subCompany.code})</dd></div>
          <div><dt className="text-slate-600">Billing GSTIN</dt><dd className="font-mono">{(directory?.localGstin ?? subCompany.legalProfile?.gstNumber) || 'Missing'}</dd></div>
        </dl>
        {!directory && !error && <p role="status" className="text-sm text-slate-600">Fetching registrations from ERPNext GST Settings…</p>}
        {directory && <>
          <label className="block text-sm font-semibold">
            ERPNext company and GSTIN
            <select
              className="mt-1 w-full rounded border bg-white px-3 py-2 text-sm font-normal disabled:bg-slate-50"
              value={selection}
              disabled={saving || !directory.registrations.length}
              onChange={event => { setSelection(event.target.value); setError(''); }}
            >
              <option value="">Select a registration</option>
              {directory.registrations.map((row, index) => (
                <option key={`${row.companyId}:${row.gstin}`} value={index}>
                  {row.companyName}{row.companyId !== row.companyName ? ` (${row.companyId})` : ''} · {row.gstin}{row.gstin === directory.localGstin ? ' · GSTIN matches' : ''}
                </option>
              ))}
            </select>
          </label>
          {!directory.registrations.length && <p className="text-sm text-amber-800">No e-way bill registrations are available in ERPNext GST Settings.</p>}
          {!directory.hasValidLocalGstin && <p className="text-sm text-amber-800">
            <button type="button" disabled={saving} onClick={onBillingDetails} className="font-semibold underline">Open Billing details</button> and save a valid GSTIN first.
          </p>}
          {directory.localGstin && selected && !canSave && <p className="text-sm text-amber-800">This GSTIN differs from the one in Billing details. Select the matching registration.</p>}
        </>}
        {error && <p role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <p className="text-xs text-slate-600">This saves the admin mapping. LR generation continues to use its current configuration.</p>
        <div className="flex justify-end gap-2">
          <button type="button" disabled={saving} onClick={onClose} className="rounded border px-3 py-2 text-sm">Cancel</button>
          <button type="submit" disabled={!canSave || saving} className="rounded bg-emerald-600 px-3 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-50">
            {saving ? 'Verifying…' : 'Verify & Save'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default function SubCompanyPage() {
  const { isAdmin } = usePermission();
  const [subCompanies, setSubCompanies] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingProfileId, setEditingProfileId] = useState('');
  const [legalProfile, setLegalProfile] = useState({ legalName: '', gstNumber: '', pan: '', address: '', country: '', state: '', pinCode: '', phone: '', email: '', currency: '', bankName: '', bankAccountName: '', bankAccountNumber: '', bankIfsc: '' });
  const [mappingCompany, setMappingCompany] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  // ✅ Fetch Sub-Companies
  const fetchSubCompanies = async (page = 1, search = '') => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const url = `/api/subcompanies?page=${page}&limit=10&includeEwaybillMapping=1${search ? `&search=${search}` : ''}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      
      if (data.success && Array.isArray(data.data)) {
        setSubCompanies(data.data);
        if (data.pagination) {
          setPagination(data.pagination);
        }
      } else {
        setSubCompanies([]);
        setError(data.message || 'Failed to load sub-companies');
      }
    } catch (error) {
      console.error('Error fetching sub-companies:', error.message);
      setError('Failed to load sub-companies. Please check if the API endpoint exists.');
      setSubCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Add Sub-Company
  const addSubCompany = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setError('Sub-company name is required');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/subcompanies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim() }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.message || 'Failed to add sub-company');
        return;
      }

      setName('');
      setSuccessMessage(data.message || 'Sub-company added successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchSubCompanies(pagination.page, searchTerm);
    } catch (error) {
      console.error('Error adding sub-company:', error.message);
      setError('Failed to add sub-company.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete Sub-Company
  const deleteSubCompany = async (id) => {
    if (!confirm('Are you sure you want to delete this sub-company?')) return;

    setDeletingId(id);
    setError(null);
    setSuccessMessage('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/subcompanies?id=${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        setError(data.message || 'Failed to delete sub-company');
        return;
      }

      setSuccessMessage(data.message || 'Sub-company deleted successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchSubCompanies(pagination.page, searchTerm);
    } catch (error) {
      console.error('Error deleting sub-company:', error.message);
      setError('Failed to delete sub-company.');
    } finally {
      setDeletingId(null);
    }
  };

  const editBillingDetails = (subCompany) => {
    setEditingProfileId(subCompany._id);
    setLegalProfile({
      legalName: subCompany.legalProfile?.legalName || subCompany.name || '',
      gstNumber: subCompany.legalProfile?.gstNumber || '',
      pan: subCompany.legalProfile?.pan || '',
      address: subCompany.legalProfile?.address || '',
      country: subCompany.legalProfile?.country || '',
      state: subCompany.legalProfile?.state || '',
      pinCode: subCompany.legalProfile?.pinCode || '',
      phone: subCompany.legalProfile?.phone || '',
      email: subCompany.legalProfile?.email || '',
      currency: subCompany.legalProfile?.currency || '',
      bankName: subCompany.legalProfile?.bankName || '',
      bankAccountName: subCompany.legalProfile?.bankAccountName || '',
      bankAccountNumber: subCompany.legalProfile?.bankAccountNumber || '',
      bankIfsc: subCompany.legalProfile?.bankIfsc || '',
    });
  };

  const saveBillingDetails = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/subcompanies', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ id: editingProfileId, legalProfile }),
      });
      const result = await res.json();
      if (!res.ok || !result.success) throw new Error(result.message || 'Failed to save billing details');
      setEditingProfileId('');
      setSuccessMessage(result.message || 'Billing details updated');
      fetchSubCompanies(pagination.page, searchTerm);
    } catch (saveError) {
      setError(saveError.message || 'Failed to save billing details');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Search Handler
  const handleSearch = (e) => {
    e.preventDefault();
    fetchSubCompanies(1, searchTerm);
  };

  // ✅ Page Change Handler
  const handlePageChange = (newPage) => {
    fetchSubCompanies(newPage, searchTerm);
  };

  useEffect(() => {
    fetchSubCompanies();
  }, []);

  return (
    <div className="container mx-auto p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Sub-Company Master</h1>
        <MasterWorkbook masterKey="Sub Companies" />
      </div>
      {isAdmin && mappingCompany && <ErpNextCompanyPicker
        subCompany={mappingCompany}
        onClose={() => setMappingCompany(null)}
        onSaved={mapping => {
          setSubCompanies(rows => rows.map(row => row._id === mappingCompany._id
            ? { ...row, ewaybillErpNextMapping: mapping } : row));
          setMappingCompany(null);
          setSuccessMessage(`ERPNext e-way bill mapping saved for ${mappingCompany.name}.`);
        }}
        onBillingDetails={() => {
          editBillingDetails(mappingCompany);
          setMappingCompany(null);
        }}
      />}

      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Add Sub-Company Form */}
      <form onSubmit={addSubCompany} className="mb-6 flex gap-2">
        <input
          type="text"
          placeholder="Enter Sub-Company Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border px-4 py-2 rounded flex-1"
          required
          disabled={loading}
        />
        <button 
          type="submit" 
          className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Adding...' : 'Add Sub-Company'}
        </button>
      </form>

      {/* Search Bar */}
      <div className="mb-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="Search by name or code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border px-4 py-2 rounded flex-1"
          />
          <button 
            type="submit" 
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
          >
            Search
          </button>
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                fetchSubCompanies(1, '');
              }}
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* Sub-Companies List */}
      {loading && !deletingId ? (
        <div className="text-center py-4">Loading sub-companies...</div>
      ) : (
        <>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {subCompanies.length > 0 ? (
                subCompanies.map((subCompany) => (
                  <li key={subCompany._id} className="px-6 py-4 hover:bg-gray-50">
                    <div className="flex justify-between items-center gap-4">
                      <div>
                        <div className="font-medium text-gray-900">{subCompany.name}</div>
                        <div className="text-sm">Code: <span className="font-mono font-bold text-blue-600">{subCompany.code}</span></div>
                        {subCompany.isOperatingCompany && <div className="mt-1 text-xs text-slate-500">ERPNext company: <span className="font-medium text-slate-700">{subCompany.erpNextMapping?.companyName || subCompany.name}</span> · {subCompany.erpNextMapping?.status === 'ready_for_erpnext_setup' ? 'Ready for ERPNext setup' : 'Legal details pending'}</div>}
                        {isAdmin && subCompany.isOperatingCompany && subCompany.ewaybillErpNextMapping && <div className="mt-1 text-xs text-slate-600">
                          E-way bill mapping: <span className="font-medium">{subCompany.ewaybillErpNextMapping.companyName}</span>
                          {' · '}{subCompany.ewaybillErpNextMapping.gstin}
                          {' · '}{subCompany.legalProfile?.gstNumber?.trim().toUpperCase() === subCompany.ewaybillErpNextMapping.gstin ? 'Verified when saved' : 'GSTIN changed. Verify again.'}
                        </div>}
                        <div className="text-xs text-gray-400">Created: {new Date(subCompany.createdAt).toLocaleString()}</div>
                      </div>
                      <div className="flex gap-2">
                        {isAdmin && subCompany.isOperatingCompany && subCompany.isActive && <button type="button" onClick={() => { setSuccessMessage(''); setMappingCompany(subCompany); }} className="rounded bg-emerald-600 px-3 py-1 text-sm text-white hover:bg-emerald-700">Sync ERPNext Company</button>}
                        <button type="button" onClick={() => editBillingDetails(subCompany)} className="rounded bg-indigo-600 px-3 py-1 text-sm text-white hover:bg-indigo-700">Billing details</button>
                        <button onClick={() => deleteSubCompany(subCompany._id)} className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-50 text-sm" disabled={deletingId === subCompany._id}>
                          {deletingId === subCompany._id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                    {editingProfileId === subCompany._id && (
                      <form onSubmit={saveBillingDetails} className="mt-4 grid grid-cols-1 gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2">
                        <label className="text-xs font-semibold">Legal name<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.legalName} onChange={(e) => setLegalProfile(p => ({ ...p, legalName: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">GSTIN<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.gstNumber} onChange={(e) => setLegalProfile(p => ({ ...p, gstNumber: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">PAN<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.pan} onChange={(e) => setLegalProfile(p => ({ ...p, pan: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">Country<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.country} onChange={(e) => setLegalProfile(p => ({ ...p, country: e.target.value }))} placeholder="India" /></label>
                        <label className="text-xs font-semibold">Currency<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.currency} onChange={(e) => setLegalProfile(p => ({ ...p, currency: e.target.value }))} placeholder="INR" /></label>
                        <label className="text-xs font-semibold">State<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.state} onChange={(e) => setLegalProfile(p => ({ ...p, state: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">PIN code<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.pinCode} onChange={(e) => setLegalProfile(p => ({ ...p, pinCode: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">Phone<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.phone} onChange={(e) => setLegalProfile(p => ({ ...p, phone: e.target.value }))} /></label>
                        <label className="text-xs font-semibold sm:col-span-2">Address<textarea rows={2} className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.address} onChange={(e) => setLegalProfile(p => ({ ...p, address: e.target.value }))} /></label>
                        <label className="text-xs font-semibold sm:col-span-2">Email<input type="email" className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.email} onChange={(e) => setLegalProfile(p => ({ ...p, email: e.target.value }))} /></label>
                        <div className="sm:col-span-2 mt-2 border-t pt-3 text-xs font-semibold text-slate-600">Bank details (recommended before payment integration)</div>
                        <label className="text-xs font-semibold">Bank name<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.bankName} onChange={(e) => setLegalProfile(p => ({ ...p, bankName: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">Account name<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.bankAccountName} onChange={(e) => setLegalProfile(p => ({ ...p, bankAccountName: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">Account number<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.bankAccountNumber} onChange={(e) => setLegalProfile(p => ({ ...p, bankAccountNumber: e.target.value }))} /></label>
                        <label className="text-xs font-semibold">IFSC<input className="mt-1 w-full rounded border px-3 py-2 text-sm" value={legalProfile.bankIfsc} onChange={(e) => setLegalProfile(p => ({ ...p, bankIfsc: e.target.value }))} /></label>
                        <div className="flex gap-2 sm:col-span-2">
                          <button disabled={loading} className="rounded bg-emerald-600 px-4 py-2 text-sm text-white disabled:opacity-50">{loading ? 'Saving…' : 'Save billing details'}</button>
                          <button type="button" onClick={() => setEditingProfileId('')} className="rounded border px-4 py-2 text-sm">Cancel</button>
                        </div>
                      </form>
                    )}
                  </li>
                ))
              ) : (
                <li className="px-6 py-4 text-center text-gray-500">
                  No sub-companies found
                </li>
              )}
            </ul>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="mt-4 flex justify-center gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
              >
                Previous
              </button>
              <span className="px-3 py-1">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.pages}
                className="px-3 py-1 border rounded disabled:opacity-50 hover:bg-gray-100"
              >
                Next
              </button>
            </div>
          )}

          {/* Total Count */}
          {pagination.total > 0 && (
            <div className="mt-2 text-center text-sm text-gray-500">
              Total: {pagination.total} sub-company{pagination.total !== 1 ? 'ies' : 'y'}
            </div>
          )}
        </>
      )}
    </div>
  );
}
