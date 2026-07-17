"use client";

/**
 * Full-page invoice detail. Reached from the "View Invoice" action on each
 * invoice row (which now routes here instead of opening a modal). Two-column
 * layout: the invoice document on the left, party / payment-method / quick
 * actions on the right, with a Raise Dispute tab for the recipient.
 *
 * Fields the invoice API does not yet provide (TDS, conveyance, payee bank
 * details, PAN, producer designation) are derived where a formula exists
 * (TDS = 10% of subtotal, net payable) or shown as placeholders, so the page
 * matches the approved design until the backend supplies them.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Printer,
  Download,
  MessageSquare,
  FileText,
  AlertTriangle,
  Link2,
  Loader2,
  Building2,
  Phone,
  Mail,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCrossViewStore } from "@/store/useCrossView";
import { useBookingChatStore } from "@/store/useBookingChatStore";
import { useInvoice } from "../api/hooks";
import type { InvoiceRole } from "../api/types";
import type { Invoice, InvoiceStatus } from "../types";
import { formatFullCurrency } from "../utils";
import { RaiseDisputeForm } from "./RaiseDisputeForm";

type DetailTab = "details" | "dispute";

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  Paid: "bg-emerald-50 text-emerald-600 border-emerald-200",
  Pending: "bg-amber-50 text-amber-600 border-amber-200",
  Overdue: "bg-red-50 text-red-600 border-red-200",
  Partial: "bg-blue-50 text-blue-600 border-blue-200",
  Draft: "bg-zinc-100 text-zinc-500 border-zinc-200",
  Cancelled: "bg-zinc-100 text-zinc-400 border-zinc-200",
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "--";

export function InvoiceDetailView({
  invoiceId,
  role,
  initialTab = "details",
}: {
  invoiceId: string;
  role: InvoiceRole;
  initialTab?: DetailTab;
}) {
  // Defer to after mount so the Radix Select inside RaiseDisputeForm doesn't
  // produce SSR/client `useId` mismatches (same guard as the booking detail).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const router = useRouter();
  const viewBookingById = useCrossViewStore((s) => s.viewBookingById);
  const openChat = useBookingChatStore((s) => s.open);
  const [tab, setTab] = useState<DetailTab>(initialTab);
  const { data: invoice, isLoading, isError } = useInvoice(invoiceId, role);

  const isRecipient = role === "recipient";

  if (!mounted) return null;

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 text-center">
        <FileText className="h-10 w-10 text-zinc-300" />
        <div>
          <p className="text-base font-semibold text-zinc-800">Invoice not found</p>
          <p className="mt-1 text-sm text-zinc-500">
            It may have been removed, or the link is no longer valid.
          </p>
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Payments
        </Button>
      </div>
    );
  }

  return (
    <InvoiceDetailContent
      invoice={invoice}
      isRecipient={isRecipient}
      tab={tab}
      setTab={setTab}
      onBack={() => router.back()}
      onViewBooking={() => {
        // Deep-link to the real order detail page. Issuer (producer) opens the
        // producer order view; recipient opens it as a job. Falls back to the
        // cross-view highlight when the order UUID isn't available.
        if (invoice.orderId) {
          router.push(
            `/booking/order/${invoice.orderId}?role=${isRecipient ? "jobs" : "producer"}`,
          );
        } else if (invoice.linkedBookingId) {
          viewBookingById(invoice.linkedBookingId);
        }
      }}
      onMessage={() => {
        // Open the same docked chat panel used by orders/booking "Message
        // Vendor". Issuer messages the billed-to party; recipient messages the
        // issuer. The party ids are already auth user ids -> preResolved.
        const userId = isRecipient ? invoice.fromUserId : invoice.toUserId;
        const name =
          (isRecipient ? invoice.fromName : invoice.clientName) || "Contact";
        if (userId) {
          openChat({ userId, name, preResolved: true });
        } else {
          toast.error("This contact isn't available for messaging yet.");
        }
      }}
    />
  );
}

function InvoiceDetailContent({
  invoice: inv,
  isRecipient,
  tab,
  setTab,
  onBack,
  onViewBooking,
  onMessage,
}: {
  invoice: Invoice;
  isRecipient: boolean;
  tab: DetailTab;
  setTab: (t: DetailTab) => void;
  onBack: () => void;
  onViewBooking: () => void;
  onMessage: () => void;
}) {
  const subtotal = inv.amount - inv.taxAmount;
  const gst = inv.taxAmount;
  const grandTotal = inv.amount;
  // TDS (u/s 194J) is a 10% withholding the payer deducts; derived until the
  // backend returns an explicit figure.
  const tds = Math.round(subtotal * 0.1);
  // Conveyance surfaced as its own line only when the invoice itemises it.
  const conveyance = inv.items
    .filter((it) => /conveyance/i.test(it.description))
    .reduce((sum, it) => sum + it.total, 0);
  const netPayable = grandTotal - tds;
  const amountDue = Math.max(0, grandTotal - inv.paidAmount);

  return (
    <div className="min-h-screen bg-[#F8F9FB] p-4 font-sans lg:p-6">
      {/* Back */}
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Payments
      </button>

      {/* Header card */}
      <div className="mb-4 flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
              {inv.invoiceNo}
            </h1>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                STATUS_BADGE[inv.status],
              )}
            >
              {inv.status}
            </span>
          </div>
          <p className="mt-1 text-sm text-zinc-500">
            To <span className="font-semibold text-zinc-700">{inv.clientName}</span>
            {inv.linkedBookingId ? (
              <>
                {" "}
                &middot; Linked to Booking{" "}
                <button
                  onClick={onViewBooking}
                  className="font-semibold text-[#007FFF] hover:underline"
                >
                  {inv.orderNo ?? inv.linkedBookingId}
                </button>
              </>
            ) : null}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" className="gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print
          </Button>
          <Button
            className="gap-2 bg-[#007FFF] text-white hover:bg-[#007FFF]/90"
            onClick={() => window.print()}
          >
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Tabs (recipient only - the dispute is raised against the issuer) */}
      {isRecipient && (
        <div className="mb-4 rounded-2xl border border-zinc-100 bg-white p-1.5 shadow-sm">
          <div className="flex gap-1">
            {(
              [
                { key: "details", label: "Invoice Details" },
                { key: "dispute", label: "Raise Dispute" },
              ] as { key: DetailTab; label: string }[]
            ).map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "relative rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
                  tab === t.key
                    ? "bg-[#007FFF]/[0.06] text-[#007FFF]"
                    : "text-zinc-500 hover:text-zinc-800",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {isRecipient && tab === "dispute" ? (
        <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
          <RaiseDisputeForm
            invoiceId={inv.id}
            invoiceNo={inv.invoiceNo}
            onDone={() => setTab("details")}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-6">
          {/* -------- Left: the invoice document -------- */}
          <div className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm lg:p-8">
            {/* Invoice + amount due */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-100 pb-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Invoice
                </p>
                <p className="text-2xl font-bold text-zinc-900">{inv.invoiceNo}</p>
                <p className="mt-2 text-xs text-zinc-500">
                  Issue Date: {inv.issueDate}
                </p>
                <p className="text-xs text-zinc-500">Due Date: {inv.dueDate}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Amount Due
                </p>
                <p className="text-3xl font-bold text-zinc-900">
                  {formatFullCurrency(amountDue)}
                </p>
                {inv.paidAmount > 0 && (
                  <p className="mt-1 text-xs font-semibold text-emerald-600">
                    Paid: {formatFullCurrency(inv.paidAmount)}
                  </p>
                )}
              </div>
            </div>

            {/* Billed To / From */}
            <div className="grid grid-cols-1 gap-6 border-b border-zinc-100 py-5 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Billed To
                </p>
                <p className="text-sm font-bold text-zinc-900">{inv.clientName}</p>
                {inv.clientAddress && (
                  <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                    {inv.clientAddress}
                  </p>
                )}
                {inv.clientGstin && (
                  <p className="mt-0.5 text-xs text-zinc-500">
                    GSTIN: {inv.clientGstin}
                  </p>
                )}
              </div>
              <div>
                <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  From
                </p>
                <p className="text-sm font-bold text-zinc-900">
                  {inv.clientCompany || inv.clientName}
                </p>
                {inv.projectName && (
                  <p className="mt-0.5 text-xs text-zinc-500">
                    Project: {inv.projectName}
                  </p>
                )}
                {inv.clientEmail && (
                  <p className="mt-0.5 text-xs text-zinc-500">{inv.clientEmail}</p>
                )}
              </div>
            </div>

            {/* Line items */}
            <div className="py-5">
              <div className="overflow-hidden rounded-xl border border-zinc-200">
                <table className="w-full">
                  <thead>
                    <tr className="bg-zinc-50/80 text-[10px] uppercase tracking-wider text-zinc-500">
                      <th className="w-8 px-3 py-2.5 text-left font-semibold">#</th>
                      <th className="px-3 py-2.5 text-left font-semibold">
                        Description
                      </th>
                      <th className="px-3 py-2.5 text-center font-semibold">
                        Qty/Days
                      </th>
                      <th className="px-3 py-2.5 text-right font-semibold">Rate</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inv.items.map((item, idx) => (
                      <tr key={idx} className="border-t border-zinc-100">
                        <td className="px-3 py-3 text-xs text-zinc-400">{idx + 1}</td>
                        <td className="px-3 py-3 text-[13px] font-medium text-zinc-800">
                          {item.description}
                        </td>
                        <td className="px-3 py-3 text-center text-xs text-zinc-600">
                          {item.qty}
                        </td>
                        <td className="px-3 py-3 text-right text-xs text-zinc-600">
                          {item.rate ? formatFullCurrency(item.rate) : "Flat"}
                        </td>
                        <td className="px-3 py-3 text-right text-[13px] font-semibold text-zinc-900">
                          {formatFullCurrency(item.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="mt-5 flex justify-end">
                <div className="w-full max-w-xs space-y-2 text-sm">
                  <Row label="Subtotal" value={formatFullCurrency(subtotal)} />
                  <Row label="GST (18%)" value={formatFullCurrency(gst)} />
                  <Row
                    label="TDS Deducted (10%)"
                    value={`-${formatFullCurrency(tds)}`}
                    valueClass="text-red-500"
                  />
                  {conveyance > 0 && (
                    <Row
                      label="Conveyance"
                      value={formatFullCurrency(conveyance)}
                    />
                  )}
                  <div className="mt-1 flex items-center justify-between border-t border-zinc-200 pt-2.5">
                    <span className="text-sm font-bold text-zinc-900">
                      Net Payable
                    </span>
                    <span className="text-base font-bold text-[#007FFF]">
                      {formatFullCurrency(netPayable)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment terms / notes */}
            {inv.notes && (
              <div className="rounded-xl bg-zinc-50 p-4">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Payment Terms
                </p>
                <p className="text-xs leading-relaxed text-zinc-600">{inv.notes}</p>
              </div>
            )}
          </div>

          {/* -------- Right: party / payment / actions -------- */}
          <div className="flex flex-col gap-4">
            {/* Producer / Client card */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold text-zinc-900">
                {isRecipient ? "Producer / Client" : "Client"}
              </p>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-sm font-bold text-white">
                  {initials(inv.clientName)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-900">
                    {inv.clientName}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    {inv.clientCompany || "-"}
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-2 text-xs text-zinc-600">
                {inv.clientCompany && (
                  <p className="flex items-center gap-2">
                    <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                    {inv.clientCompany}
                  </p>
                )}
                {inv.clientPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-zinc-400" />
                    {inv.clientPhone}
                  </p>
                )}
                {inv.clientEmail && (
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-zinc-400" />
                    {inv.clientEmail}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                className="mt-4 w-full gap-2"
                onClick={onMessage}
              >
                <MessageSquare className="h-4 w-4" /> Message about Payment
              </Button>
            </div>

            {/* Payment method - real invoice/payment data only */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold text-zinc-900">Payment Method</p>
              <div className="space-y-2.5">
                <Field label="Method" value={inv.payMethodLabel || "-"} />
                <Field label="Status" value={inv.status} />
                {inv.paidAmount > 0 && (
                  <Field
                    label="Amount Paid"
                    value={formatFullCurrency(inv.paidAmount)}
                  />
                )}
                {inv.paidOn && <Field label="Paid On" value={inv.paidOn} />}
                {amountDue > 0 && (
                  <Field label="Balance Due" value={formatFullCurrency(amountDue)} />
                )}
              </div>
            </div>

            {/* Quick actions - only actions that actually do something */}
            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="mb-3 text-sm font-bold text-zinc-900">Quick Actions</p>
              <div className="space-y-2">
                {isRecipient && (
                  <Button
                    variant="outline"
                    className="w-full justify-center gap-2"
                    onClick={() => setTab("dispute")}
                  >
                    <AlertTriangle className="h-4 w-4" /> Raise Dispute
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="w-full justify-center gap-2"
                  disabled={!inv.orderId && !inv.linkedBookingId}
                  onClick={onViewBooking}
                >
                  <Link2 className="h-4 w-4" /> View Linked Booking
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Row({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-zinc-500">{label}</span>
      <span className={cn("font-medium text-zinc-800", valueClass)}>{value}</span>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-zinc-50 px-3 py-2">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium text-zinc-800">{value}</p>
    </div>
  );
}
