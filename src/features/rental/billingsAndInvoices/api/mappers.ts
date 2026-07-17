import type { Invoice, InvoiceStatus, PaymentMethod } from "../types";
import type { ApiInvoice, ApiInvoiceStats } from "./types";

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const STATUS_MAP: Record<string, InvoiceStatus> = {
  draft: "Draft",
  pending: "Pending",
  partial: "Partial",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
};

export const mapInvoiceStatus = (s?: string): InvoiceStatus =>
  STATUS_MAP[(s || "").toLowerCase()] || "Pending";

const METHOD_MAP: Record<string, PaymentMethod> = {
  bank_transfer: "Bank Transfer",
  "bank transfer": "Bank Transfer",
  upi: "UPI",
  card: "Credit Card",
  "credit card": "Credit Card",
  cheque: "Cheque",
  cash: "Cash",
  paytm: "PayTM",
  razorpay: "Razorpay",
};

export const mapPaymentMethod = (m?: string | null): PaymentMethod | null =>
  m ? METHOD_MAP[m.toLowerCase()] ?? null : null;

// Display label for any method string, including ones outside the strict
// PaymentMethod enum (e.g. "online" / "offline").
export const paymentMethodLabel = (m?: string | null): string | null => {
  if (!m) return null;
  return (
    mapPaymentMethod(m) ??
    m
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
  );
};

// Map a BE invoice into the flat `Invoice` shape the existing components use.
export function mapApiInvoice(api: ApiInvoice): Invoice {
  const to = api.invoice_to;
  const reg = to?.registered_details;
  const addressParts = [
    reg?.address,
    reg?.city ?? to?.company?.city,
    reg?.state,
    reg?.pincode ?? to?.company?.pincode,
  ].filter(Boolean);

  return {
    id: api.id,
    invoiceNo: api.invoice_number,
    clientName: to?.basic?.full_name || "-",
    clientCompany: to?.company?.name || reg?.registered_name || "",
    clientEmail: to?.basic?.email || "",
    clientPhone: to?.basic?.phone || "",
    clientGstin: to?.company?.gst || "",
    clientAddress: addressParts.join(", "),
    projectName: api.project || api.order?.movie_name || "-",
    issueDate: api.issue_date || "",
    dueDate: api.due_date || "",
    amount: num(api.summary?.total),
    paidAmount: num(api.summary?.paid),
    taxAmount: num(api.summary?.tax),
    status: mapInvoiceStatus(api.status),
    items: (api.items || []).map((it) => ({
      description: it.description || "",
      qty: num(it.quantity) || 1,
      rate: num(it.rate),
      total: num(it.total),
    })),
    notes: api.note || "",
    paymentMode: api.payment?.mode === "instalment" ? "instalment" : "full",
    instalments: (api.instalments || []).map((i) => ({
      id: i.id,
      label: i.label || `Instalment ${i.sequence}`,
      amount: num(i.amount),
      dueDate: i.due_date || "",
      status: i.status === "paid" ? "Paid" : "Unpaid",
    })),
    linkedBookingId: api.order?.order_number || null,
    orderNo: api.order?.order_number || api.order_number || null,
    orderId: api.order?.id || null,
    toUserId: api.invoice_to?.basic?.user_id || null,
    fromUserId: api.invoice_from?.basic?.user_id || null,
    fromName: api.invoice_from?.basic?.full_name || null,
    payMethod: mapPaymentMethod(api.payment?.method),
    payMethodLabel: paymentMethodLabel(
      api.payment?.method || api.order?.payment_method,
    ),
    paidOn:
      (api.payments || [])
        .map((p) => p.paid_on)
        .filter(Boolean)
        .pop() || null,
  };
}

export function mapStats(api: ApiInvoiceStats) {
  return {
    totalRevenue: num(api.total_revenue),
    outstanding: num(api.outstanding),
    overdue: num(api.overdue),
    totalInvoices: num(api.total_invoices),
  };
}

export type InvoiceStats = ReturnType<typeof mapStats>;
