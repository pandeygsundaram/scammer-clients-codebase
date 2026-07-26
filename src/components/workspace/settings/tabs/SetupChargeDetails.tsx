"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import { Loader2, RefreshCw, RotateCcw, CheckCircle2, Clock, Download } from "lucide-react";
import { paymentMethodsAPI, type SetupChargeStatus } from "@/lib/api/paymentMethods";
import { downloadTransactionInvoice } from "@/lib/api/services/accountService";

/**
 * Expanded detail panel for a card-setup (Rs 2) validation charge. Shows the
 * live lifecycle from Razorpay, a manual refresh, and - only when the charge is
 * captured but not yet refunded - a "Refund" action. Reports status changes up
 * so the parent row's badge stays in sync.
 */
export function SetupChargeDetails({
  transactionId,
  onStatusChange,
}: {
  transactionId: string;
  onStatusChange?: (status: string) => void;
}) {
  const [data, setData] = useState<SetupChargeStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [refunding, setRefunding] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Keep the latest onStatusChange without making it a dependency - the parent
  // passes a fresh inline function every render, so depending on it would cause
  // an infinite fetch loop.
  const onStatusChangeRef = useRef(onStatusChange);
  useEffect(() => { onStatusChangeRef.current = onStatusChange; }, [onStatusChange]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await paymentMethodsAPI.setupChargeStatus(transactionId);
      setData(res);
      onStatusChangeRef.current?.(res.status);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [transactionId]);

  // Fetch once when the panel opens (or the transaction changes).
  useEffect(() => { load(); }, [load]);

  const handleRefund = async () => {
    setRefunding(true);
    setError(null);
    try {
      const res = await paymentMethodsAPI.refundSetupCharge(transactionId);
      setData(res);
      onStatusChangeRef.current?.(res.status);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRefunding(false);
    }
  };

  const handleDownload = async () => {
    setDownloading(true);
    setError(null);
    try {
      await downloadTransactionInvoice(transactionId);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setDownloading(false);
    }
  };

  const fmt = (iso: string | null) =>
    iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h4 className="text-[13px] font-semibold text-zinc-900">Card setup charge</h4>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            A Rs 2 validation charge used to securely save your card - refunded automatically.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleDownload}
            disabled={downloading || loading}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#007FFF] hover:text-[#0066CC] border border-zinc-200 rounded-lg px-2.5 py-1.5 hover:bg-zinc-50 disabled:opacity-50 transition-colors"
          >
            {downloading
              ? <><Loader2 className="h-3 w-3 animate-spin" /> Preparing…</>
              : <><Download className="h-3 w-3" /> Download receipt</>}
          </button>
          <button
            onClick={load}
            disabled={loading || refunding}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 border border-zinc-200 rounded-lg px-2.5 py-1.5 hover:bg-zinc-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Refresh status
          </button>
        </div>
      </div>

      {loading && !data ? (
        <div className="flex items-center gap-2 py-6 justify-center text-[12px] text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin" /> Checking with Razorpay...
        </div>
      ) : (
        <>
          {data && (
            <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Summary */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-zinc-400">Amount</span>
                  <span className="font-semibold text-zinc-800">
                    {data.currency === "INR" ? "₹" : data.currency + " "}{data.amount.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-zinc-400">Refunded</span>
                  <span className="font-semibold text-zinc-800">
                    {data.currency === "INR" ? "₹" : data.currency + " "}{data.amount_refunded.toFixed(2)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-zinc-400">Status</span>
                  <span className="font-semibold text-zinc-800 capitalize">{data.status.replace(/_/g, " ")}</span>
                </div>
              </div>

              {/* Lifecycle timeline */}
              <div className="lg:col-span-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400 mb-3">Lifecycle</p>
                <div className="relative ml-1 space-y-3 border-l border-zinc-200 pl-5">
                  {data.lifecycle.map((ev) => (
                    <div key={ev.key} className="relative">
                      <span
                        className={`absolute -left-[27px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white ${ev.state === "done" ? "bg-emerald-500" : "bg-amber-400"}`}
                      >
                        {ev.state === "done"
                          ? <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                          : <Clock className="h-2.5 w-2.5 text-white" />}
                      </span>
                      <div className="flex items-center gap-2">
                        <p className="text-[12px] font-medium text-zinc-800">{ev.label}</p>
                        {ev.at && <span className="text-[10px] text-zinc-400">{fmt(ev.at)}</span>}
                      </div>
                      {ev.detail && <p className="text-[11px] text-zinc-500 mt-0.5">{ev.detail}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {error && <p className="text-[11px] text-red-600 mt-3">{error}</p>}

          {/* Refund CTA: only when captured but not yet refunded. */}
          {data?.can_refund && (
            <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
              <p className="text-[11px] text-amber-600">
                This charge has not been refunded yet. You can refund it now.
              </p>
              <button
                onClick={handleRefund}
                disabled={refunding}
                className="shrink-0 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#007FFF] text-white text-xs font-semibold hover:bg-[#0066CC] transition-colors disabled:opacity-60"
              >
                {refunding
                  ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Refunding...</>
                  : <><RotateCcw className="h-3.5 w-3.5" /> Refund {data.currency === "INR" ? "₹" : data.currency + " "}{data.amount.toFixed(2)} now</>}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
