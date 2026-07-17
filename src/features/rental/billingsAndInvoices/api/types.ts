// BE (django apps/payments) response/request shapes for the invoice module.

export type InvoiceRole = "issuer" | "recipient";

export interface ApiParty {
  type?: string;
  basic?: {
    full_name?: string | null;
    email?: string | null;
    phone?: string | null;
    user_id?: string | null;
  };
  company?: {
    name?: string | null;
    city?: string | null;
    country?: string | null;
    gst?: string | null;
    pincode?: string | null;
  };
  registered_details?: {
    registered_name?: string | null;
    city?: string | null;
    location?: string | null;
    address?: string | null;
    pincode?: string | null;
    state?: string | null;
  } | null;
}

export interface ApiInvoiceItem {
  id: string;
  description?: string | null;
  quantity?: number | null;
  unit?: string | null;
  rate?: number | string | null;
  subtotal?: number | string | null;
  tax?: number | string | null;
  total?: number | string | null;
  type?: string | null;
}

export interface ApiInstalment {
  id: string;
  sequence: number;
  label?: string | null;
  amount: number | string;
  due_date?: string | null;
  status: "pending" | "paid" | "overdue";
  paid_on?: string | null;
}

export interface ApiInvoicePayment {
  id: string;
  amount: number | string;
  method?: string | null;
  transaction_id?: string | null;
  reference?: string | null;
  paid_on?: string | null;
  note?: string | null;
  instalment?: string | null;
  created_at?: string;
}

export type ApiInvoiceStatus =
  | "draft"
  | "pending"
  | "partial"
  | "paid"
  | "overdue"
  | "cancelled";

export interface ApiInvoiceSummary {
  subtotal: number | string;
  discount: number | string;
  tax: number | string;
  total: number | string;
  paid: number | string;
  balance: number | string;
}

export interface ApiInvoice {
  id: string;
  invoice_number: string;
  issue_date?: string | null;
  due_date?: string | null;
  status: ApiInvoiceStatus;
  note?: string | null;
  invoice_type?: string;
  order?: {
    id?: string | null;
    order_number?: string | null;
    movie_name?: string | null;
    subtotal?: number | string | null;
    gst_amount?: number | string | null;
    total_amount?: number | string | null;
    payment_method?: string | null;
    payment_status?: string | null;
  } | null;
  invoice_to?: ApiParty;
  invoice_from?: ApiParty;
  items?: ApiInvoiceItem[];
  summary?: ApiInvoiceSummary;
  payment?: { method?: string | null; mode?: string | null };
  project?: string | null;
  order_number?: string | null;
  created_at?: string;
  sub_invoices?: ApiInvoice[];
  instalments?: ApiInstalment[];
  payments?: ApiInvoicePayment[];
}

export interface ApiInvoiceStats {
  total_revenue: number | string;
  outstanding: number | string;
  overdue: number | string;
  total_invoices: number;
}

export interface ApiDisputeType {
  id: string;
  name: string;
}

export interface RecordPaymentPayload {
  amount: number;
  method?: string;
  transaction_id?: string;
  reference?: string;
  paid_on?: string;
  note?: string;
  instalment?: string;
}

export interface RaiseDisputePayload {
  invoice: string;
  dispute_type: string;
  description: string;
}

export interface CreateInvoiceItemPayload {
  description?: string;
  quantity?: number;
  unit?: string;
  rate?: number | string;
  duration?: number;
}

export interface CreateInvoicePayload {
  order?: string;
  invoice_to_user?: string;
  project?: string;
  issue_date?: string;
  next_due?: string;
  due_date?: string;
  tax?: number | string;
  discount?: number | string;
  booking_link?: string;
  note?: string;
  payment_mode?: "full_payment" | "instalment";
  payment_method?: string;
  invoice_item: CreateInvoiceItemPayload[];
}
