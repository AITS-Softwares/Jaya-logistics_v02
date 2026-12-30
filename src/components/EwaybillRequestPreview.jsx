"use client";

import { useEffect, useRef } from "react";

const invoiceCurrency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export default function EwaybillRequestPreview({ preview, busy, message, onClose, onConfirm }) {
  const dialog = useRef(null);
  useEffect(() => {
    if (preview && !dialog.current.open) dialog.current.showModal();
  }, [preview]);
  if (!preview) return null;

  const { payload, requestName, warnings = [] } = preview;
  const lr = payload.lr || {};
  const invoice = lr.invoice || {};
  const invoiceValue = String(invoice.invoiceValue ?? "").trim();
  const amount = Number(invoiceValue.replaceAll(",", ""));
  const fields = [
    ["ERPNext company", payload.company],
    ["Generating GSTIN", payload.gstin],
    ["Invoice", invoice.boeInvoiceNo],
    ["Vehicle", lr.header?.vehicleNo],
    ["Route", [lr.header?.from, lr.header?.to].filter(Boolean).join(" → ")],
    ["Invoice value", invoiceValue && Number.isFinite(amount) ? invoiceCurrency.format(amount) : invoiceValue],
  ];

  function close() {
    if (busy) return;
    dialog.current?.close();
    onClose();
  }

  return <dialog
    ref={dialog}
    aria-labelledby="ewaybill-preview-title"
    onCancel={event => { event.preventDefault(); close(); }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
  >
    <div className="space-y-4 p-5">
      <div>
        <h2 id="ewaybill-preview-title" className="text-lg font-bold">Confirm e-way bill generation</h2>
        <p className="mt-1 break-all text-sm text-slate-600">
          {lr.lrNo}{requestName && <> · ERPNext request {requestName}</>}
        </p>
      </div>
      <dl className="grid gap-3 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-2">
        {fields.map(([label, value]) => <div key={label}>
          <dt className="text-xs text-slate-500">{label}</dt>
          <dd className="break-words font-semibold">{value || "Not provided"}</dd>
        </div>)}
      </dl>
      {warnings.length > 0 && <ul role="alert" className="space-y-1 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
        {warnings.map(warning => <li key={warning}>{warning}</li>)}
      </ul>}
      <p className="text-xs text-slate-500">This request uses the last saved LR.</p>
      {message && <p role="status" className="text-sm text-amber-800">{message}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" disabled={busy} onClick={close} className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-50">Back to LR</button>
        <button type="button" disabled={busy || !preview.canGenerate} onClick={onConfirm} className="rounded-xl bg-purple-600 px-4 py-2 text-sm font-bold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
          {busy ? "Generating…" : "Confirm & Generate"}
        </button>
      </div>
    </div>
  </dialog>;
}
