"use client";

import {
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Hash,
  Layers,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Printer,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import { invoiceStatusConfig } from "../config";
import { Invoice } from "../types";
import { cn } from "@/lib/utils";
import { formatFullCurrency } from "../utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function InvoiceRow({
  invoice,
  isExpanded,
  onToggle,
  onViewInvoice,
  onDuplicate,
  onMarkAsPaid,
  onToggleInstalmentPaid,
  onViewBooking,
  linkedBookingId,
  paymentMethod,
  paymentStatus,
  transactionId,
}: {
  invoice: Invoice;
  isExpanded: boolean;
  onToggle: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onDuplicate: (invoice: Invoice) => void;
  onMarkAsPaid: (invoice: Invoice) => void;
  onToggleInstalmentPaid?: (invoiceId: string, instalmentIndex: number) => void;
  onViewBooking?: (bookingId: string) => void;
  linkedBookingId?: string | null;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  transactionId?: string | null;
}) {
  const conf = invoiceStatusConfig[invoice.status];
  const StatusIcon = conf.icon;
  const overdue = invoice.status === "Overdue";
  const isPast = invoice.status === "Paid" || invoice.status === "Cancelled";

  const formatShortDate = (d: string) =>
    new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  return (
    <>
      <tr
        className={cn(
          "group transition-colors cursor-pointer",
          isExpanded ? "bg-[#007FFF]/[0.04]" : "hover:bg-zinc-50/80",
          isPast && !isExpanded && "opacity-70",
        )}
        onClick={onToggle}
      >
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="flex items-center gap-1.5">
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-zinc-400 transition-transform",
                isExpanded && "rotate-180",
              )}
            />
            <div className="min-w-0">
              <span className="text-[11px] font-mono text-zinc-900 whitespace-nowrap">
                {invoice.invoiceNo}
              </span>
              {linkedBookingId ? (
                <span
                  className="flex items-center gap-0.5 text-[9px] text-zinc-500 mt-0.5 whitespace-nowrap"
                  style={{ fontWeight: 500 }}
                >
                  <Globe className="h-2.5 w-2.5" />
                  Online Booking
                </span>
              ) : (
                <span
                  className="flex items-center gap-0.5 text-[9px] text-[#007FFF] mt-0.5 whitespace-nowrap"
                  style={{ fontWeight: 500 }}
                >
                  <Pencil className="h-2.5 w-2.5" />
                  Manual
                </span>
              )}
            </div>
          </div>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          {linkedBookingId ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onViewBooking?.(linkedBookingId);
              }}
              className="flex items-center gap-1 text-[11px] font-mono hover:text-[#005FCC] transition-colors whitespace-nowrap"
              style={{ fontWeight: 500 }}
            >
              <ExternalLink className="h-3 w-3 text-[#007FFF]" />
              <span className="text-zinc-900">{linkedBookingId}</span>
            </button>
          ) : (
            <span className="text-[11px] text-zinc-300">—</span>
          )}
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="min-w-0">
            <p
              className="text-[12px] text-zinc-900 truncate"
              style={{ fontWeight: 500 }}
            >
              {invoice.clientCompany}
            </p>
            <p className="text-[10px] text-zinc-500 truncate">
              {invoice.clientName}
            </p>
          </div>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <p
            className="text-[12px] text-zinc-700 truncate"
            style={{ fontWeight: 500 }}
          >
            {invoice.projectName}
          </p>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <p className="text-[12px] text-zinc-700 whitespace-nowrap">
            {formatShortDate(invoice.issueDate)}
          </p>
          <p
            className={cn(
              "text-[10px] whitespace-nowrap",
              overdue ? "text-red-500" : "text-zinc-500",
            )}
          >
            Due: {formatShortDate(invoice.dueDate)}
          </p>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100 text-right">
          <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>
            {formatFullCurrency(invoice.amount)}
          </p>
          {invoice.status === "Partial" && (
            <p className="text-[10px] text-emerald-600">
              Paid: {formatFullCurrency(invoice.paidAmount)}
            </p>
          )}
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          {paymentMethod ? (
            <div className="min-w-0">
              <p
                className="text-[11px] text-zinc-800 truncate"
                style={{ fontWeight: 500 }}
              >
                {paymentMethod}
              </p>
              {transactionId && (
                <p
                  className={`text-[9px] truncate ${paymentStatus === "Success" ? "text-emerald-500" : paymentStatus === "Failed" ? "text-red-500" : paymentStatus === "Refunded" ? "text-amber-500" : "text-zinc-400"}`}
                  style={{ fontWeight: 500 }}
                >
                  {paymentStatus || "—"}
                </p>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-zinc-300">—</span>
          )}
        </td>

        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="flex flex-col items-start gap-1">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full gap-1",
                conf.className,
              )}
            >
              <span className={cn("h-1.5 w-1.5 rounded-full", conf.dot)} />
              {invoice.status}
            </Badge>
            {invoice.paymentMode === "instalment" &&
              invoice.instalments &&
              invoice.instalments.length > 0 && (
                <span
                  className="text-[9px] text-[#007FFF] flex items-center gap-1"
                  style={{ fontWeight: 500 }}
                >
                  <Layers className="h-2.5 w-2.5" />
                  {
                    invoice.instalments.filter((inst) => inst.status === "Paid")
                      .length
                  }
                  /{invoice.instalments.length} Paid
                </span>
              )}
          </div>
        </td>
      </tr>

      {/* Expanded Details */}
      {isExpanded && (
        <tr>
          <td
            colSpan={8}
            className="bg-[#007FFF]/[0.02] border-b border-zinc-100 px-0"
          >
            <div className="px-6 py-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Client Details */}
                <div className="space-y-3">
                  <p
                    className="text-[11px] text-zinc-500 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Client Details
                  </p>
                  <div className="space-y-2 bg-white rounded-xl p-3 border border-zinc-200">
                    <div className="flex items-center gap-2 text-[12px]">
                      <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-900">
                        {invoice.clientCompany}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <User className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">
                        {invoice.clientName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Mail className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">
                        {invoice.clientEmail}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Phone className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">
                        {invoice.clientPhone}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Hash className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700 font-mono text-[11px]">
                        {invoice.clientGstin}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-[12px]">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                      <span className="text-zinc-700">
                        {invoice.clientAddress}
                      </span>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="mt-4 pt-4 border-t border-zinc-100 space-y-3">
                    <p
                      className="text-[11px] text-zinc-500 uppercase tracking-wider"
                      style={{ fontWeight: 600 }}
                    >
                      Payment Details
                    </p>
                    <div className="space-y-2 bg-white rounded-xl p-3 border border-zinc-200">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                          Method
                        </span>
                        <span
                          className="text-zinc-900"
                          style={{ fontWeight: 500 }}
                        >
                          {paymentMethod || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Hash className="h-3.5 w-3.5 text-zinc-400" />
                          Transaction ID
                        </span>
                        <span
                          className="text-zinc-700 font-mono text-[11px] max-w-[120px] truncate"
                          title={transactionId || ""}
                        >
                          {transactionId || "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                          Paid On
                        </span>
                        <span className="text-zinc-700">
                          {invoice.status === "Paid"
                            ? formatShortDate(invoice.dueDate)
                            : "—"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-zinc-400" />
                          Reference
                        </span>
                        <span className="text-zinc-700">
                          {invoice.invoiceNo}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
                          Status
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "px-1.5 py-0 rounded-full text-[10px]",
                            paymentStatus === "Success"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : paymentStatus === "Failed"
                                ? "bg-red-50 text-red-600 border-red-200"
                                : paymentStatus === "Refunded"
                                  ? "bg-amber-50 text-amber-700 border-amber-200"
                                  : "bg-zinc-50 text-zinc-500 border-zinc-200",
                          )}
                        >
                          {paymentStatus || "Pending"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div className="lg:col-span-2 space-y-3">
                  <p
                    className="text-[11px] text-zinc-500 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Line Items
                  </p>
                  <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-zinc-50/80">
                          <th
                            className="text-left text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider"
                            style={{ fontWeight: 600 }}
                          >
                            Item
                          </th>
                          <th
                            className="text-center text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider"
                            style={{ fontWeight: 600 }}
                          >
                            Qty
                          </th>
                          <th
                            className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider"
                            style={{ fontWeight: 600 }}
                          >
                            Rate
                          </th>
                          <th
                            className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider"
                            style={{ fontWeight: 600 }}
                          >
                            Total
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.items.map((item, idx) => (
                          <tr key={idx} className="border-t border-zinc-100">
                            <td className="text-[12px] text-zinc-800 py-2 px-3">
                              {item.description}
                            </td>
                            <td className="text-[12px] text-zinc-600 py-2 px-3 text-center">
                              {item.qty}
                            </td>
                            <td className="text-[12px] text-zinc-600 py-2 px-3 text-right">
                              {formatFullCurrency(item.rate)}
                            </td>
                            <td
                              className="text-[12px] text-zinc-900 py-2 px-3 text-right"
                              style={{ fontWeight: 500 }}
                            >
                              {formatFullCurrency(item.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-zinc-200 bg-zinc-50/50">
                          <td
                            colSpan={3}
                            className="text-[11px] text-zinc-600 py-2 px-3 text-right"
                            style={{ fontWeight: 500 }}
                          >
                            Subtotal
                          </td>
                          <td
                            className="text-[12px] text-zinc-900 py-2 px-3 text-right"
                            style={{ fontWeight: 500 }}
                          >
                            {formatFullCurrency(
                              invoice.amount - invoice.taxAmount,
                            )}
                          </td>
                        </tr>
                        <tr className="bg-zinc-50/50">
                          <td
                            colSpan={3}
                            className="text-[11px] text-zinc-600 py-1.5 px-3 text-right"
                            style={{ fontWeight: 500 }}
                          >
                            GST (18%)
                          </td>
                          <td className="text-[12px] text-zinc-700 py-1.5 px-3 text-right">
                            {formatFullCurrency(invoice.taxAmount)}
                          </td>
                        </tr>
                        <tr className="border-t border-zinc-300 bg-zinc-50">
                          <td
                            colSpan={3}
                            className="text-[12px] text-zinc-900 py-2 px-3 text-right"
                            style={{ fontWeight: 700 }}
                          >
                            Total
                          </td>
                          <td
                            className="text-[13px] text-zinc-900 py-2 px-3 text-right"
                            style={{ fontWeight: 700 }}
                          >
                            {formatFullCurrency(invoice.amount)}
                          </td>
                        </tr>
                        {invoice.status === "Partial" && (
                          <>
                            <tr className="bg-emerald-50/50">
                              <td
                                colSpan={3}
                                className="text-[11px] text-emerald-700 py-1.5 px-3 text-right"
                                style={{ fontWeight: 500 }}
                              >
                                Paid
                              </td>
                              <td
                                className="text-[12px] text-emerald-700 py-1.5 px-3 text-right"
                                style={{ fontWeight: 500 }}
                              >
                                {formatFullCurrency(invoice.paidAmount)}
                              </td>
                            </tr>
                            <tr className="bg-amber-50/50">
                              <td
                                colSpan={3}
                                className="text-[11px] text-amber-700 py-1.5 px-3 text-right"
                                style={{ fontWeight: 600 }}
                              >
                                Balance Due
                              </td>
                              <td
                                className="text-[12px] text-amber-700 py-1.5 px-3 text-right"
                                style={{ fontWeight: 600 }}
                              >
                                {formatFullCurrency(
                                  invoice.amount - invoice.paidAmount,
                                )}
                              </td>
                            </tr>
                          </>
                        )}
                      </tfoot>
                    </table>
                  </div>
                  {invoice.notes && (
                    <p className="text-[11px] text-zinc-500 italic mt-2">
                      Note: {invoice.notes}
                    </p>
                  )}

                  {/* Instalment schedule in expanded row */}
                  {invoice.paymentMode === "instalment" &&
                    invoice.instalments &&
                    invoice.instalments.length > 0 && (
                      <div className="mt-4">
                        <div className="flex items-center gap-1.5 mb-2">
                          <Layers className="h-3 w-3 text-[#007FFF]" />
                          <p
                            className="text-[10px] text-[#007FFF] uppercase tracking-wider"
                            style={{ fontWeight: 600 }}
                          >
                            Instalments
                          </p>
                          <span className="text-[9px] text-zinc-400 ml-1">
                            (
                            {
                              invoice.instalments.filter(
                                (inst) => inst.status === "Paid",
                              ).length
                            }
                            /{invoice.instalments.length} paid)
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {invoice.instalments.map((inst, idx) => {
                            const isPaid = inst.status === "Paid";
                            const isOverdue =
                              !isPaid && new Date(inst.dueDate) < new Date();
                            return (
                              <div
                                key={idx}
                                className={cn(
                                  "flex-1 rounded-lg border px-3 py-2",
                                  isPaid
                                    ? "border-emerald-200 bg-emerald-50/50"
                                    : isOverdue
                                      ? "border-red-200 bg-red-50/30"
                                      : "border-zinc-200 bg-white",
                                )}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span
                                    className="text-[10px] text-zinc-500"
                                    style={{ fontWeight: 500 }}
                                  >
                                    {inst.label}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-[8px] px-1.5 py-0 rounded-full",
                                      isPaid
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : isOverdue
                                          ? "bg-red-50 text-red-600 border-red-200"
                                          : "bg-amber-50 text-amber-700 border-amber-200",
                                    )}
                                  >
                                    {isPaid
                                      ? "Paid"
                                      : isOverdue
                                        ? "Overdue"
                                        : "Unpaid"}
                                  </Badge>
                                </div>
                                <p
                                  className="text-[12px] text-zinc-900"
                                  style={{ fontWeight: 600 }}
                                >
                                  {formatFullCurrency(inst.amount)}
                                </p>
                                <p className="text-[9px] text-zinc-400 mt-0.5">
                                  Due {formatShortDate(inst.dueDate)}
                                </p>
                                {onToggleInstalmentPaid && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleInstalmentPaid(invoice.id, idx);
                                    }}
                                    className={cn(
                                      "mt-1.5 h-6 w-full rounded-md border text-[9px] transition-all flex items-center justify-center gap-1",
                                      isPaid
                                        ? "border-emerald-200 text-emerald-600 hover:bg-emerald-100"
                                        : "border-zinc-200 text-zinc-500 hover:border-[#007FFF]/40 hover:text-[#007FFF]",
                                    )}
                                    style={{ fontWeight: 500 }}
                                  >
                                    {isPaid ? (
                                      <>
                                        <CheckCircle2 className="h-2.5 w-2.5" />{" "}
                                        Paid
                                      </>
                                    ) : (
                                      "Mark Paid"
                                    )}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-zinc-200/60">
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                  onClick={() => onViewInvoice(invoice)}
                >
                  <Eye className="h-3.5 w-3.5" /> View Invoice
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                >
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                >
                  <Send className="h-3.5 w-3.5" /> Send to Client
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                >
                  <Printer className="h-3.5 w-3.5" /> Print
                </Button>
                {invoice.status !== "Paid" &&
                  invoice.status !== "Cancelled" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50 ml-auto"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Record Payment
                    </Button>
                  )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
