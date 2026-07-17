export type InvoiceStatus =
  | "Paid"
  | "Pending"
  | "Overdue"
  | "Partial"
  | "Draft"
  | "Cancelled";

export type PaymentMethod =
  | "Bank Transfer"
  | "UPI"
  | "Credit Card"
  | "Cheque"
  | "Cash"
  | "PayTM"
  | "Razorpay";

export type ExpenseCategory =
  | "Maintenance"
  | "Utilities"
  | "Insurance"
  | "Salaries"
  | "Marketing"
  | "Equipment"
  | "Rent"
  | "Miscellaneous";

export interface Invoice {
  id: string;
  invoiceNo: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientGstin: string;
  clientAddress: string;
  projectName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  taxAmount: number;
  status: InvoiceStatus;
  items: { description: string; qty: number; rate: number; total: number }[];
  notes: string;
  paymentMode?: "full" | "instalment";
  instalments?: {
    id?: string;
    label: string;
    amount: number;
    dueDate: string;
    status: "Unpaid" | "Paid";
  }[];
  linkedBookingId?: string | null;
  // Populated from the API mapper (BE-backed lists).
  orderNo?: string | null;
  /** Linked order UUID - used to deep-link to the order detail page. */
  orderId?: string | null;
  /** Auth user ids of the two parties - used to open the chat panel with the
   *  counterparty (issuer messages `toUserId`; recipient messages `fromUserId`). */
  toUserId?: string | null;
  fromUserId?: string | null;
  /** Display name of the issuing party (the "from" side), for the chat target. */
  fromName?: string | null;
  payMethod?: PaymentMethod | null;
  /** Human-readable payment method (e.g. "Online") - covers values outside the
   *  PaymentMethod enum like "online"/"offline". */
  payMethodLabel?: string | null;
  /** Date the most recent payment was recorded (from the payments log). */
  paidOn?: string | null;
}

export interface Payment {
  id: string;
  transactionId: string;
  invoiceId: string;
  clientName: string;
  clientCompany: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  status: "Success" | "Processing" | "Failed" | "Refunded";
  reference: string;
}

export interface Expense {
  id: string;
  description: string;
  category: ExpenseCategory;
  vendor: string;
  amount: number;
  date: string;
  status: "Approved" | "Pending" | "Rejected";
  receipt: boolean;
}
