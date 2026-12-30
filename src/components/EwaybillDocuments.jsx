"use client";
import { useEffect, useState } from "react";
import { SummaryBar, RowCard } from "@/components/LoadingInfoLRViewer";
import EwaybillRequestPreview from "@/components/EwaybillRequestPreview";
async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Bearer ${localStorage.getItem("token")}`, ...options.headers }, cache: "no-store" });
  if (!response.ok) { const error = await response.json().catch(() => ({})); throw new Error(error.message || "Request failed."); }
  return response;
}
async function openPdf(url, print = false) {
  const win = window.open("", "_blank");
  try {
    const response = await request(url);
    const objectUrl = URL.createObjectURL(await response.blob());
    if (win) { win.location.replace(objectUrl); if (print) { win.onload = () => { try { win.print(); } catch {} }; } }
    else throw new Error("Allow popups to open the PDF.");
    setTimeout(() => URL.revokeObjectURL(objectUrl), 300000);
  } catch (error) { win?.close(); throw error; }
}
const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-sm transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 disabled:shadow-none";
const primaryButton = `${button} border border-transparent bg-purple-600 text-white enabled:hover:bg-purple-700 focus-visible:ring-purple-500`;
const pdfButton = `${button} border border-indigo-200 bg-white text-indigo-700 enabled:hover:bg-indigo-50 focus-visible:ring-indigo-500`;
function ActionIcon({kind}) {
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">{kind==='generate'?<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>:kind==='fetch'?<><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 7a7 7 0 0 1 11.6-2L20 8M4 16l2.3 3A7 7 0 0 0 17.9 17"/></>:<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>}</svg>;
}
const normalizeNumber = value => String(value ?? "").replace(/\s/g, "");

export default function EwaybillDocuments({ noteId, readOnly = false, onUpdated, formStatus, formNumber }) {
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const url = `/api/consignment-note/${noteId}/ewaybill`;
  useEffect(() => {
    if (!noteId) return;
    const controller = new AbortController();
    request(url, { signal: controller.signal }).then(r => r.json()).then(r => {
      if (!controller.signal.aborted) setData(r.data || {});
    }).catch(() => {
      if (!controller.signal.aborted) setMessage("E-way bill details are unavailable.");
    });
    return () => controller.abort();
  }, [url, noteId]);
  async function run(action, confirmed = false) {
    setBusy(true); setMessage("");
    let attemptedUrl;
    try {
      const savedId = confirmed ? preview?.noteId : noteId;
      if (!savedId) throw new Error("Open a saved LR before managing its e-way bill.");
      const actionUrl = `/api/consignment-note/${savedId}/ewaybill`;
      attemptedUrl = actionUrl;
      const isPreview = action === "generate" && !confirmed;
      const body = JSON.stringify({ action: isPreview ? "preview" : action, ...(confirmed && { previewToken: preview.previewToken }) });
      const headers = { "Content-Type": "application/json" };
      const result = await (await request(actionUrl, { method: "POST", body, headers })).json();
      if (isPreview) { setPreview({ ...result.data, noteId: savedId }); return; }
      setPreview(null);
      setData(result.data || {});
      onUpdated?.(result.data || {});
      // The saved result is shown in the action row. Keep recovery guidance when still needed.
      if (action === "status" && result.data?.apiState !== "complete") setMessage(result.message || "");
    } catch (e) {
      setMessage(e.message);
      if (confirmed) setPreview(null);
      if (attemptedUrl) {
        try {
          const latest = await (await request(attemptedUrl)).json();
          setData(latest.data || {});
          if (confirmed && latest.data?.apiState === "complete") {
            onUpdated?.(latest.data);
            setMessage("Recovered the issued e-way bill from ERPNext.");
          }
        }
        catch { /* Keep the original failure visible if refreshing also fails. */ }
      }
    } finally { setBusy(false); }
  }
  const status = formStatus ?? data?.status;
  const savedNumber = normalizeNumber(data?.ewaybillNo);
  const number = normalizeNumber(formNumber ?? savedNumber);
  const hasSavedNumber = /^\d{12}$/.test(savedNumber) && number === savedNumber;
  const unsaved = Boolean(data && ((status || "") !== (data.status || "") || number !== savedNumber));
  const hasPdf = Boolean(data?.file?.storageName);
  const needsRecovery = ["uncertain", "processing"].includes(data?.apiState);
  const verified = data?.apiState === "complete";
  const customerBill = status === "Provided by Customer";
  const canManage = Boolean(noteId && data && !readOnly);

  let billAction;
  if (canManage && needsRecovery) {
    billAction = { label: "Check ERPNext status", action: "status", kind: "fetch" };
  } else if (canManage && customerBill && !verified) {
    billAction = { label: "Fetch & Verify", action: "fetch", kind: "fetch", disabled: !hasSavedNumber || unsaved };
  } else if (canManage && !hasPdf && (verified || savedNumber)) {
    billAction = { label: "Retrieve PDF", action: "fetch", kind: "fetch", disabled: !hasSavedNumber || unsaved };
  } else if (canManage && !hasPdf && !savedNumber && status === "To Be Generated") {
    billAction = { label: "Generate E-way Bill", action: "generate", kind: "generate", disabled: unsaved };
  }

  return <div className="mt-3 space-y-2">
    {!noteId && <p className="text-xs text-slate-500">Save the LR to manage its e-way bill.</p>}
    {noteId && !data && !message && <p role="status" className="text-xs text-slate-500">Loading e-way bill details…</p>}
    {data?.requestName && <p className="break-all text-xs text-slate-600">ERPNext request: {data.requestName}</p>}
    {verified && !hasPdf && <p className="text-xs text-slate-600">E-way bill {data.source === "generated" ? "generated" : "verified"} · PDF pending</p>}
    <div className="flex flex-wrap gap-2">
      {billAction && <button type="button" disabled={busy || billAction.disabled} className={primaryButton} onClick={() => run(billAction.action)}>
        <ActionIcon kind={billAction.kind}/>{billAction.label}
      </button>}
      {canManage && needsRecovery && hasSavedNumber && !unsaved && <button type="button" disabled={busy} className={pdfButton} onClick={() => run("fetch")}>
        <ActionIcon kind="fetch"/>Reconcile existing bill
      </button>}
      {hasPdf && <button type="button" disabled={busy} className={pdfButton} onClick={() => openPdf(`${url}?file=1`).catch(e => setMessage(e.message))}>
        <ActionIcon kind="pdf"/>View PDF
      </button>}
    </div>
    {canManage && unsaved && <p className="text-xs text-slate-600">Save the LR before using the updated e-way bill details.</p>}
    {canManage && customerBill && !verified && !unsaved && !number && <p className="text-xs text-slate-600">Enter and save the customer’s bill number before verification.</p>}
    {canManage && needsRecovery && <p className="text-xs text-amber-800">Check the result in ERPNext. If you know the issued bill number, save it on the LR and reconcile the existing bill.</p>}
    {message && <p role="status" className="text-xs text-amber-800">{message}</p>}
    <EwaybillRequestPreview preview={preview} busy={busy} message={message} onClose={() => setPreview(null)} onConfirm={() => run("generate", true)} />
  </div>;
}
export function LoadingEwaybillDocuments({ panelId, printDisabled = false }) {
  const [data, setData] = useState(null), [message, setMessage] = useState("");
  const url = `/api/loading-panel/${panelId}/ewaybill`;
  const load = () => { if (panelId) request(url).then(r => r.json()).then(r => { setData(r.data); setMessage(""); }).catch(e => setMessage(e.message)); };
  useEffect(load, [url, panelId]);
  return <div className="space-y-2 text-xs">
    {!panelId ? <p>Save Loading Info first. E-way bills are managed on each LR.</p> : <>
      {data && <SummaryBar data={data} onRefresh={load} printDisabled={printDisabled} />}
      {data?.rows?.map((row, i) => <div key={row.rowId || row.id || i}>
        <RowCard row={row} index={i} mode="ewaybill" locked={!data.allowed} approvalsBlocked={!data.approvals?.allApproved}>
          {[false, true].map(print => <button key={String(print)} type="button"
            className={!data.allowed || !row.hasFile || (print && printDisabled)
              ? "cursor-not-allowed rounded-lg bg-gray-200 px-3 py-1.5 text-xs font-bold text-gray-500"
              : "rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"}
            disabled={!data.allowed || !row.hasFile || (print && printDisabled)}
            onClick={() => openPdf(`${url}?lrId=${row.id}${print ? "&print=1" : ""}`, print).catch(e => setMessage(e.message))}>{print ? "Print" : "View"}</button>)}
        </RowCard>
        {data.allowed && <p className="mt-1 text-[11px] text-slate-500">{row.number ? `E-way bill ${row.number}` : "E-way bill pending"}{row.expiry ? ` · Valid until ${row.expiry}` : ""}{row.container ? ` · ${row.container}` : ""}{!row.hasFile && " · PDF pending"}</p>}
      </div>)}
      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">View-only. E-way bills are managed on each LR. Documents open once every LR is created, approved and has its invoice, and linked Pricing, VBP, VFT, VOT and VL approvals are complete.</p>
      {!data && !message && <p>Checking e-way bills…</p>}
    </>}
    {message && <p role="status" className="text-red-700">{message}</p>}
  </div>;
}
