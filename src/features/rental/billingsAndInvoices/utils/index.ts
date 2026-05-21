import { clients, invoiceItems, projects } from "../config";
import {
  Expense,
  ExpenseCategory,
  Invoice,
  InvoiceStatus,
  Payment,
  PaymentMethod,
} from "../types";

export function generateInvoices(): Invoice[] {
  const invoices: Invoice[] = [];
  const statuses: InvoiceStatus[] = [
    "Paid",
    "Pending",
    "Overdue",
    "Partial",
    "Draft",
    "Paid",
    "Paid",
    "Pending",
    "Overdue",
    "Partial",
  ];
  const dates = [
    "2026-03-01",
    "2026-03-03",
    "2026-03-05",
    "2026-03-07",
    "2026-02-28",
    "2026-02-25",
    "2026-02-20",
    "2026-02-15",
    "2026-02-10",
    "2026-02-05",
    "2026-01-28",
    "2026-01-20",
    "2026-01-15",
    "2026-01-10",
    "2026-01-05",
    "2025-12-20",
    "2025-12-15",
    "2025-12-10",
    "2025-12-05",
    "2025-11-28",
  ];

  for (let i = 0; i < 20; i++) {
    const client = clients[i % clients.length];
    const status = statuses[i % statuses.length];
    const numItems = 1 + (i % 3);
    const items = [];
    let subtotal = 0;
    for (let j = 0; j < numItems; j++) {
      const item = invoiceItems[(i + j) % invoiceItems.length];
      items.push(item);
      subtotal += item.total;
    }
    const taxAmount = Math.round(subtotal * 0.18);
    const total = subtotal + taxAmount;
    const paidAmount =
      status === "Paid"
        ? total
        : status === "Partial"
          ? Math.round(total * 0.5)
          : 0;

    const issueDate = dates[i];
    const dueMs = new Date(issueDate).getTime() + 15 * 24 * 60 * 60 * 1000;
    const dueDate = new Date(dueMs).toISOString().split("T")[0];

    // Generate instalment data for "Partial" invoices
    const isInstalment = status === "Partial";
    const instalmentCount = isInstalment ? (i % 2 === 0 ? 2 : 3) : 0;
    let instalments:
      | {
          label: string;
          amount: number;
          dueDate: string;
          status: "Unpaid" | "Paid";
        }[]
      | undefined;
    if (isInstalment && instalmentCount > 0) {
      const labels = ["1st Instalment", "2nd Instalment", "3rd Instalment"];
      instalments = [];
      for (let k = 0; k < instalmentCount; k++) {
        const instAmt =
          k < instalmentCount - 1
            ? Math.floor(total / instalmentCount)
            : total -
              Math.floor(total / instalmentCount) * (instalmentCount - 1);
        const instDueMs =
          new Date(issueDate).getTime() + 15 * (k + 1) * 24 * 60 * 60 * 1000;
        const instDueDate = new Date(instDueMs).toISOString().split("T")[0];
        // First instalment is paid for Partial invoices
        instalments.push({
          label: labels[k],
          amount: instAmt,
          dueDate: instDueDate,
          status: k === 0 ? "Paid" : "Unpaid",
        });
      }
    }

    invoices.push({
      id: `inv-${i}`,
      invoiceNo: `INV-${2026}${String(i + 1).padStart(4, "0")}`,
      clientName: client.name,
      clientCompany: client.company,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientGstin: client.gstin,
      clientAddress: client.address,
      projectName: projects[i % projects.length],
      issueDate,
      dueDate,
      amount: total,
      paidAmount,
      taxAmount,
      status,
      items,
      notes:
        i % 3 === 0
          ? "Payment due within 15 days of issue date. Late fee of 2% per month applicable."
          : "",
      paymentMode: isInstalment ? "instalment" : "full",
      instalments,
      linkedBookingId:
        i % 4 !== 3
          ? `ORD-${String(((i * 2 + 1) % 42) + 1).padStart(4, "0")}`
          : null,
    });
  }
  return invoices;
}

export function generatePayments(): Payment[] {
  const payments: Payment[] = [];
  const methods: PaymentMethod[] = [
    "Bank Transfer",
    "UPI",
    "Credit Card",
    "Cheque",
    "Cash",
    "Razorpay",
    "PayTM",
  ];
  const statuses: ("Success" | "Processing" | "Failed" | "Refunded")[] = [
    "Success",
    "Success",
    "Success",
    "Processing",
    "Success",
    "Failed",
    "Success",
    "Success",
    "Refunded",
    "Success",
  ];
  const dates = [
    "2026-03-13",
    "2026-03-12",
    "2026-03-11",
    "2026-03-10",
    "2026-03-09",
    "2026-03-08",
    "2026-03-07",
    "2026-03-05",
    "2026-03-03",
    "2026-03-01",
    "2026-02-28",
    "2026-02-25",
    "2026-02-20",
    "2026-02-15",
    "2026-02-10",
  ];

  for (let i = 0; i < 15; i++) {
    const client = clients[i % clients.length];
    payments.push({
      id: `pay-${i}`,
      transactionId: `TXN${String(900100 + i)}`,
      invoiceId: `INV-2026${String(i + 1).padStart(4, "0")}`,
      clientName: client.name,
      clientCompany: client.company,
      amount: [
        53100, 62540, 88560, 29500, 141600, 56640, 21240, 45000, 75000, 120000,
        36000, 18000, 15000, 8500, 65000,
      ][i],
      method: methods[i % methods.length],
      date: dates[i],
      status: statuses[i % statuses.length],
      reference: `REF${String(Math.floor(Math.random() * 900000 + 100000))}`,
    });
  }
  return payments;
}

export const formatFullCurrency = (n: number) =>
  `₹${n.toLocaleString("en-IN")}`;
