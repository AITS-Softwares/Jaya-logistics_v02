"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function RefreshPendingBankStatuses({ endpoint, onComplete, disabled }) {
  const active = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => () => active.current?.abort(), []);

  async function refresh() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setMessage("");
    const counts = { checked: 0, completed: 0, pending: 0, resolved: 0, failed: 0 };
    const summary = () => `${counts.checked} checked · ${counts.completed} completed · ${counts.pending} pending · ${counts.resolved} other bank outcomes · ${counts.failed} check errors`;
    try {
      const token = localStorage.getItem("token");
      let cursor = null;
      do {
        const query = new URLSearchParams({ action: "check-pending-status" });
        if (cursor) query.set("cursor", cursor);
        const response = await fetch(`${endpoint}?${query}`, {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error(result.message || "Could not refresh bank statuses.");
        for (const key of Object.keys(counts)) counts[key] += result.data.counts[key];
        cursor = result.data.nextCursor;
        setMessage(summary());
      } while (cursor && !controller.signal.aborted);
      if (!counts.checked && !counts.failed) setMessage("No pending ICICI payments to check.");
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessage(counts.checked || counts.failed ? `Refresh stopped. ${summary()}. ${error.message}` : error.message);
      }
    } finally {
      active.current = null;
      if (!controller.signal.aborted) {
        setBusy(false);
        if (counts.checked) onComplete?.();
      }
    }
  }

  const label = busy ? "Refreshing bank statuses…" : "Refresh pending bank statuses";
  return <>
    <button type="button" onClick={refresh} disabled={busy || disabled} aria-label={label} title={label}
      className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-900 hover:bg-yellow-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900 disabled:opacity-50">
      <svg aria-hidden="true" className={`h-4 w-4 ${busy ? "motion-safe:animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 7v5h-5M4 17v-5h5M6 8a7 7 0 0 1 11.5-2l2.5 2.5M4 15.5 6.5 18A7 7 0 0 0 18 16" />
      </svg>
    </button>
    {message && createPortal(
      <div className="fixed bottom-4 right-4 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-lg sm:max-w-sm">
        <p role="status">{message}</p>
        <button type="button" aria-label="Dismiss bank status message" onClick={() => setMessage("")}
          className="shrink-0 rounded px-1 text-slate-500 hover:bg-slate-100 focus-visible:outline">×</button>
      </div>,
      document.body,
    )}
  </>;
}
