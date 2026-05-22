import { BookingSummary } from "@/store/useCrossView";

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
    label: string;
    amount: number;
    dueDate: string;
    status: "Unpaid" | "Paid";
  }[];
  linkedBookingId?: string | null;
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

export interface InvoiceItem {
  id: string;
  description: string;
  qty: number;
  unit: string;
  rate: number;
  total: number;
}

export interface NewInvoiceData {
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
  paymentMode: "full" | "instalment";
  instalments?: {
    label: string;
    amount: number;
    dueDate: string;
    status: "Unpaid" | "Paid";
  }[];
  linkedBookingId?: string | null;
}

export interface InvoicePrefillFromBooking {
  bookingId: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  projectName: string;
  inventoryName: string;
  inventoryType: string;
  date: string;
  duration: string;
  amount: number;
}

export interface NewInvoiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onInvoiceCreated: (invoice: NewInvoiceData) => void;
  existingInvoiceCount: number;
  prefillData?: InvoicePrefillFromBooking | null;
  onPrefillConsumed?: () => void;
  availableBookings?: BookingSummary[];
  existingBookingLinks?: Record<string, string>; // bookingId → invoiceNo (already linked)
}
