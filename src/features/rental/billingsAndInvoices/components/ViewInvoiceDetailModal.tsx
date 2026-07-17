import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Invoice } from "../types";
import { invoiceStatusConfig } from "../config";
import { useCrossViewStore } from "@/store/useCrossView";
import {
  Building2,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Download,
  ExternalLink,
  Hash,
  Layers,
  Mail,
  Phone,
  Printer,
  Send,
  User,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { formatFullCurrency } from "../utils";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import type { InvoiceRole } from "../api/types";
import { RaiseDisputeForm } from "./RaiseDisputeForm";

type DetailTab = "details" | "dispute";

type ViewDetailInvoiceModalProps = {
  viewingInvoice: Invoice | null;
  setViewingInvoice: (viewingInvoice: Invoice | null) => void;
  handleToggleInstalmentPaid: (
    invoiceId: string,
    instalmentIndex: number,
  ) => void;
  handleMarkAsPaid: (invoice: Invoice) => void;
  role?: InvoiceRole;
  initialTab?: DetailTab;
};

export const ViewDetailInvoiceModal = ({
  viewingInvoice,
  setViewingInvoice,
  handleToggleInstalmentPaid,
  handleMarkAsPaid,
  role = "issuer",
  initialTab = "details",
}: ViewDetailInvoiceModalProps) => {
  const crossView = useCrossViewStore();
  const [activeTab, setActiveTab] = useState<DetailTab>("details");

  // Reset to the requested tab each time an invoice opens.
  useEffect(() => {
    if (viewingInvoice) setActiveTab(initialTab);
  }, [viewingInvoice, initialTab]);

  const formatDate = (d: string) => {
    if (!d) return "-";
    const dt = new Date(d);
    return isNaN(dt.getTime())
      ? "-"
      : dt.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
  };

  return (
    <Dialog
      open={!!viewingInvoice}
      onOpenChange={(open) => {
        if (!open) setViewingInvoice(null);
      }}
    >
      <DialogContent className="w-full sm:max-w-[675px] rounded-xl p-0 gap-0 overflow-hidden">
        {viewingInvoice &&
          (() => {
            const inv = viewingInvoice;
            const conf = invoiceStatusConfig[inv.status];
            const StatusIcon = conf.icon;
            return (
              <>
                {/* Header */}
                <div className="bg-[#007FFF]/[0.04] px-6 pt-6 pb-4 border-b border-zinc-100">
                  <DialogHeader className="space-y-1">
                    <div className="flex items-center justify-between">
                      <DialogTitle
                        className="text-[16px] text-zinc-900"
                        style={{ fontWeight: 700 }}
                      >
                        {inv.invoiceNo}
                      </DialogTitle>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] px-2.5 py-0.5 rounded-full gap-1",
                          conf.className,
                        )}
                      >
                        <StatusIcon className="h-3 w-3" />
                        {inv.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <DialogDescription className="text-[12px] text-zinc-500">
                        {inv.projectName}
                      </DialogDescription>
                      {(inv.linkedBookingId ||
                        crossView.invoiceBookingLinks[inv.invoiceNo]) && (
                        <button
                          type="button"
                          onClick={() => {
                            const bookingId =
                              inv.linkedBookingId ||
                              crossView.invoiceBookingLinks[inv.invoiceNo];
                            if (bookingId) {
                              setViewingInvoice(null);
                              crossView.viewBookingById(bookingId);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[10px] text-violet-600 hover:text-violet-800 bg-violet-50 border border-violet-200 rounded-full px-2 py-0.5 transition-colors shrink-0"
                          style={{ fontWeight: 500 }}
                        >
                          <ExternalLink className="h-2.5 w-2.5" />
                          {inv.linkedBookingId ||
                            crossView.invoiceBookingLinks[inv.invoiceNo]}
                        </button>
                      )}
                    </div>
                  </DialogHeader>
                </div>

                {/* Recipient tabs: Invoice Details | Raise Dispute */}
                {role === "recipient" && (
                  <div className="flex items-center gap-1 px-6 pt-3 border-b border-zinc-100">
                    {(["details", "dispute"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setActiveTab(t)}
                        className={cn(
                          "px-3 py-2 text-[12px] border-b-2 -mb-px transition-colors",
                          activeTab === t
                            ? "border-[#007FFF] text-[#007FFF]"
                            : "border-transparent text-zinc-500 hover:text-zinc-700",
                        )}
                        style={{ fontWeight: 600 }}
                      >
                        {t === "details" ? "Invoice Details" : "Raise Dispute"}
                      </button>
                    ))}
                  </div>
                )}

                {/* Body - Invoice Details */}
                {activeTab === "details" && (
                <div className="px-6 py-5 space-y-5 max-h-[65vh] overflow-y-auto">
                  {/* Client & Dates Row */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <p
                        className="text-[10px] text-zinc-400 uppercase tracking-wider"
                        style={{ fontWeight: 600 }}
                      >
                        Bill To
                      </p>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[12px]">
                          <User className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span
                            className="text-zinc-900"
                            style={{ fontWeight: 500 }}
                          >
                            {inv.clientName}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Building2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">
                            {inv.clientCompany}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">
                            {inv.clientEmail}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Phone className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">
                            {inv.clientPhone}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <p
                        className="text-[10px] text-zinc-400 uppercase tracking-wider"
                        style={{ fontWeight: 600 }}
                      >
                        Invoice Details
                      </p>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[12px]">
                          <Hash className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Invoice No:</span>
                          <span
                            className="text-zinc-900 font-mono"
                            style={{ fontWeight: 500 }}
                          >
                            {inv.invoiceNo}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Issue Date:</span>
                          <span className="text-zinc-900">
                            {formatDate(inv.issueDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <CalendarDays className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Due Date:</span>
                          <span
                            className={cn(
                              "",
                              inv.status === "Overdue"
                                ? "text-red-600"
                                : "text-zinc-900",
                            )}
                            style={{
                              fontWeight: inv.status === "Overdue" ? 500 : 400,
                            }}
                          >
                            {formatDate(inv.dueDate)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Line Items Table */}
                  <div>
                    <p
                      className="text-[10px] text-zinc-400 uppercase tracking-wider mb-2.5"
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
                              Description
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
                          {inv.items.map((item, idx) => (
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
                              {formatFullCurrency(inv.amount - inv.taxAmount)}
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
                              {formatFullCurrency(inv.taxAmount)}
                            </td>
                          </tr>
                          <tr className="border-t border-zinc-300 bg-[#007FFF]/[0.04]">
                            <td
                              colSpan={3}
                              className="text-[12px] text-zinc-900 py-2 px-3 text-right"
                              style={{ fontWeight: 700 }}
                            >
                              Grand Total
                            </td>
                            <td
                              className="text-[14px] text-[#007FFF] py-2 px-3 text-right"
                              style={{ fontWeight: 700 }}
                            >
                              {formatFullCurrency(inv.amount)}
                            </td>
                          </tr>
                          {inv.status === "Partial" && (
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
                                  {formatFullCurrency(inv.paidAmount)}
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
                                    inv.amount - inv.paidAmount,
                                  )}
                                </td>
                              </tr>
                            </>
                          )}
                        </tfoot>
                      </table>
                    </div>
                  </div>

                  {/* Instalment Schedule */}
                  {inv.paymentMode === "instalment" &&
                    inv.instalments &&
                    inv.instalments.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <div className="flex items-center justify-between mb-2.5">
                            <div className="flex items-center gap-1.5">
                              <Layers className="h-3.5 w-3.5 text-[#007FFF]" />
                              <p
                                className="text-[10px] text-[#007FFF] uppercase tracking-wider"
                                style={{ fontWeight: 600 }}
                              >
                                Instalment Schedule
                              </p>
                            </div>
                            <span className="text-[10px] text-zinc-500">
                              {
                                inv.instalments.filter(
                                  (inst) => inst.status === "Paid",
                                ).length
                              }{" "}
                              of {inv.instalments.length} paid
                            </span>
                          </div>
                          <div className="bg-white rounded-lg border border-[#007FFF]/20 overflow-hidden divide-y divide-zinc-100">
                            {inv.instalments.map((inst, idx) => {
                              const isPaid = inst.status === "Paid";
                              const isOverdue =
                                !isPaid && new Date(inst.dueDate) < new Date();
                              return (
                                <div
                                  key={idx}
                                  className={cn(
                                    "flex items-center gap-3 px-3.5 py-3 transition-colors",
                                    isPaid && "bg-emerald-50/30",
                                  )}
                                >
                                  {/* Badge number */}
                                  <div
                                    className={cn(
                                      "h-6 w-6 rounded-md flex items-center justify-center text-[10px] shrink-0",
                                      isPaid
                                        ? "bg-emerald-100 text-emerald-700"
                                        : isOverdue
                                          ? "bg-red-100 text-red-700"
                                          : "bg-[#007FFF]/10 text-[#007FFF]",
                                    )}
                                    style={{ fontWeight: 700 }}
                                  >
                                    {idx + 1}
                                  </div>
                                  {/* Info */}
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className={cn(
                                        "text-[12px]",
                                        isPaid
                                          ? "text-emerald-800"
                                          : "text-zinc-900",
                                      )}
                                      style={{ fontWeight: 500 }}
                                    >
                                      {inst.label}
                                    </p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span
                                        className="text-[11px] text-zinc-700"
                                        style={{ fontWeight: 600 }}
                                      >
                                        {formatFullCurrency(inst.amount)}
                                      </span>
                                      <span className="text-[10px] text-zinc-400">
                                        •
                                      </span>
                                      <span
                                        className={cn(
                                          "text-[10px]",
                                          isOverdue
                                            ? "text-red-500"
                                            : "text-zinc-500",
                                        )}
                                      >
                                        Due {formatDate(inst.dueDate)}
                                      </span>
                                    </div>
                                  </div>
                                  {/* Status badge */}
                                  <Badge
                                    variant="outline"
                                    className={cn(
                                      "text-[9px] px-2 py-0.5 rounded-full shrink-0",
                                      isPaid
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : isOverdue
                                          ? "bg-red-50 text-red-700 border-red-200"
                                          : "bg-amber-50 text-amber-700 border-amber-200",
                                    )}
                                  >
                                    {isPaid
                                      ? "Paid"
                                      : isOverdue
                                        ? "Overdue"
                                        : "Unpaid"}
                                  </Badge>
                                  {/* Toggle button */}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleInstalmentPaid(inv.id, idx)
                                    }
                                    className={cn(
                                      "h-7 px-2.5 rounded-lg border text-[10px] transition-all flex items-center gap-1",
                                      isPaid
                                        ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                        : "border-zinc-200 text-zinc-500 hover:border-[#007FFF]/40 hover:text-[#007FFF]",
                                    )}
                                    style={{ fontWeight: 500 }}
                                  >
                                    {isPaid ? (
                                      <>
                                        <CheckCircle2 className="h-3 w-3" />{" "}
                                        Paid
                                      </>
                                    ) : (
                                      <>
                                        <span className="h-3 w-3 rounded-full border border-zinc-300 shrink-0" />
                                        Mark Paid
                                      </>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          {/* Progress bar */}
                          <div className="mt-2">
                            <Progress
                              value={
                                (inv.instalments.filter(
                                  (inst) => inst.status === "Paid",
                                ).length /
                                  inv.instalments.length) *
                                100
                              }
                              className="h-1.5 bg-zinc-100"
                            />
                            <p className="text-[10px] text-zinc-500 mt-1">
                              {formatFullCurrency(
                                inv.instalments
                                  .filter((inst) => inst.status === "Paid")
                                  .reduce((s, inst) => s + inst.amount, 0),
                              )}{" "}
                              received of {formatFullCurrency(inv.amount)}
                            </p>
                          </div>
                        </div>
                      </>
                    )}

                  {/* Notes */}
                  {inv.notes && (
                    <div className="bg-amber-50/50 border border-amber-200/60 rounded-lg px-3.5 py-2.5">
                      <p
                        className="text-[10px] text-amber-600 uppercase tracking-wider mb-1"
                        style={{ fontWeight: 600 }}
                      >
                        Note
                      </p>
                      <p className="text-[12px] text-amber-800">{inv.notes}</p>
                    </div>
                  )}
                </div>
                )}

                {/* Raise Dispute tab (recipient only) */}
                {activeTab === "dispute" && (
                  <div className="px-6 py-5 max-h-[65vh] overflow-y-auto">
                    <RaiseDisputeForm
                      invoiceId={inv.id}
                      invoiceNo={inv.invoiceNo}
                      onDone={() => setViewingInvoice(null)}
                    />
                  </div>
                )}

                {/* Footer Actions (hidden on the dispute tab) */}
                {activeTab === "details" && (
                <div className="flex items-center gap-2 px-6 py-4 border-t border-zinc-100 bg-zinc-50/50">
                  <Button
                    size="sm"
                    className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#006FEF]"
                    onClick={() => {
                      toast.success(`Downloading ${inv.invoiceNo}.pdf`, {
                        description: "Your PDF will be ready in a moment.",
                      });
                    }}
                  >
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg text-[12px] gap-1.5 border-zinc-200"
                    onClick={() => {
                      toast.success(`Invoice sent to ${inv.clientName}`, {
                        description: `Email sent to ${inv.clientEmail}`,
                      });
                    }}
                  >
                    <Send className="h-3.5 w-3.5" /> Send to Client
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 rounded-lg text-[12px] gap-1.5 border-zinc-200"
                    onClick={() => window.print()}
                  >
                    <Printer className="h-3.5 w-3.5" /> Print
                  </Button>
                  {(inv.linkedBookingId ||
                    crossView.invoiceBookingLinks[inv.invoiceNo]) && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 border-violet-200 text-violet-700 hover:bg-violet-50"
                      onClick={() => {
                        const bookingId =
                          inv.linkedBookingId ||
                          crossView.invoiceBookingLinks[inv.invoiceNo];
                        if (bookingId) {
                          setViewingInvoice(null);
                          crossView.viewBookingById(bookingId);
                        }
                      }}
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> View Booking
                    </Button>
                  )}
                  {role !== "recipient" &&
                    inv.status !== "Paid" &&
                    inv.status !== "Cancelled" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-lg text-[12px] gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 ml-auto"
                        onClick={() => {
                          handleMarkAsPaid(inv);
                          setViewingInvoice(null);
                        }}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Paid
                      </Button>
                    )}
                </div>
                )}
              </>
            );
          })()}
      </DialogContent>
    </Dialog>
  );
};
