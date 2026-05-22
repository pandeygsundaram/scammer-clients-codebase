"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  IndianRupee,
  Filter,
  Download,
  CreditCard,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  AlertTriangle,
  HandCoins,
  CalendarDays,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
// import { NewInvoiceDialog } from "./NewInvoiceDialog";
// import type { InvoicePrefillFromBooking } from "./NewInvoiceDialog";
import { Invoice, InvoiceStatus } from "../types";
import {
  formatFullCurrency,
  generateInvoices,
  generatePayments,
} from "../utils";
import { useCrossViewStore } from "@/store/useCrossView";
import { KpiCard } from "../../ordersAndBookings/components/KpiCard";
import { invoiceStatusConfig } from "../config";
import { InvoiceRow } from "./InvoiceRow";
import { ViewDetailInvoiceModal } from "./ViewInvoiceDetailModal";
import { NewInvoiceDialog } from "./NewInvoiceDialog";

const allInvoices = generateInvoices();
const allPayments = generatePayments();

const formatCurrency = (n: number) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

export function FinancialsView() {
  const crossView = useCrossViewStore();
  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      return sessionStorage.getItem("financials_tab") || "invoices";
    } catch {
      return "invoices";
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [invoicePage, setInvoicePage] = useState(1);
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>(allInvoices);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const [invoicePrefill, setInvoicePrefill] = useState<any | null>(null);
  const pageSize = 8;

  // ── Handle pending prefill from Orders view ──��───────────
  React.useEffect(() => {
    if (crossView.pendingInvoicePrefill) {
      setInvoicePrefill(crossView.pendingInvoicePrefill);
      setActiveTab("invoices");
      setNewInvoiceOpen(true);
      crossView.clearPrefill();
    }
  }, [crossView.pendingInvoicePrefill]);

  // Persist tab
  React.useEffect(() => {
    try {
      sessionStorage.setItem("financials_tab", activeTab);
    } catch {}
  }, [activeTab]);

  // ── Auto-invoice for Online payment bookings ────────────
  React.useEffect(() => {
    if (!crossView.pendingAutoInvoice) return;
    const req = crossView.pendingAutoInvoice;
    crossView.clearAutoInvoice();

    // Don't duplicate — if this booking already has an invoice, skip
    if (crossView.bookingInvoiceLinks[req.bookingId]) return;

    const count = invoices.length + 1;
    const invoiceNo = `INV-2026${String(count).padStart(4, "0")}`;
    const today = new Date().toISOString().split("T")[0];
    const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0];
    const taxAmount = Math.round(req.amount * 0.18);

    const autoInvoice: Invoice = {
      id: `inv-auto-${Date.now()}`,
      invoiceNo,
      clientName: req.clientName,
      clientCompany: req.clientCompany,
      clientEmail: req.clientEmail,
      clientPhone: req.clientPhone,
      clientGstin: "",
      clientAddress: "",
      projectName: req.projectName,
      issueDate: today,
      dueDate,
      amount: req.amount + taxAmount,
      paidAmount: 0,
      taxAmount,
      status: "Pending",
      items: [
        {
          description: `${req.inventoryName} — ${req.inventoryType} Booking (${req.duration})`,
          qty: 1,
          rate: req.amount,
          total: req.amount,
        },
      ],
      notes: `Auto-generated from booking ${req.bookingId}. Online payment pending.`,
      paymentMode: "full",
      linkedBookingId: req.bookingId,
    };

    setInvoices((prev) => [autoInvoice, ...prev]);
    crossView.addBookingInvoiceLink(req.bookingId, invoiceNo);

    toast.success(`Invoice ${invoiceNo} auto-generated`, {
      description: `Linked to booking ${req.bookingId} • ₹${(req.amount + taxAmount).toLocaleString("en-IN")} (incl. 18% GST) • Payment link ready to send`,
      duration: 6000,
    });
  }, [crossView.pendingAutoInvoice]);

  // ── Invoice Action Handlers ────────���────────────────────

  const handleNewInvoiceCreated = (newInvoice: Invoice) => {
    setInvoices((prev) => [newInvoice, ...prev]);
    setActiveTab("invoices");
    setInvoiceFilter("All");
    setMethodFilter("All");
    setDateFilter("All");
    setSearchQuery("");
    setInvoicePage(1);
    setExpandedInvoice(newInvoice.id);
    // Register booking ↔ invoice link
    if (newInvoice.linkedBookingId) {
      crossView.addBookingInvoiceLink(
        newInvoice.linkedBookingId,
        newInvoice.invoiceNo,
      );
    }
    setInvoicePrefill(null);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setViewingInvoice(invoice);
  };

  const handleDuplicate = (invoice: Invoice) => {
    const newId = `inv-dup-${Date.now()}`;
    const count = invoices.length + 1;
    const newInvoice: Invoice = {
      ...invoice,
      id: newId,
      invoiceNo: `INV-2026${String(count).padStart(4, "0")}`,
      status: "Draft",
      paidAmount: 0,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
    };
    setInvoices((prev) => [newInvoice, ...prev]);
    toast.success(`Invoice duplicated as ${newInvoice.invoiceNo}`, {
      description: "New draft invoice created at the top of the list.",
    });
    setInvoicePage(1);
  };

  const handleToggleInstalmentPaid = (
    invoiceId: string,
    instalmentIndex: number,
  ) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== invoiceId || !inv.instalments) return inv;
        const updatedInstalments = inv.instalments.map((inst, idx) =>
          idx === instalmentIndex
            ? {
                ...inst,
                status: (inst.status === "Paid" ? "Unpaid" : "Paid") as
                  | "Paid"
                  | "Unpaid",
              }
            : inst,
        );
        const paidCount = updatedInstalments.filter(
          (inst) => inst.status === "Paid",
        ).length;
        const totalCount = updatedInstalments.length;
        const paidAmount = updatedInstalments
          .filter((inst) => inst.status === "Paid")
          .reduce((sum, inst) => sum + inst.amount, 0);

        let newStatus: InvoiceStatus = inv.status;
        if (paidCount === totalCount) {
          newStatus = "Paid";
        } else if (paidCount > 0) {
          newStatus = "Partial";
        } else {
          // Check if overdue
          const now = new Date();
          const due = new Date(inv.dueDate);
          newStatus = now > due ? "Overdue" : "Pending";
        }

        return {
          ...inv,
          instalments: updatedInstalments,
          paidAmount,
          status: newStatus,
        };
      }),
    );
    // Also update viewing invoice if it's the same one
    setViewingInvoice((prev) => {
      if (!prev || prev.id !== invoiceId || !prev.instalments) return prev;
      const updatedInstalments = prev.instalments.map((inst, idx) =>
        idx === instalmentIndex
          ? {
              ...inst,
              status: (inst.status === "Paid" ? "Unpaid" : "Paid") as
                | "Paid"
                | "Unpaid",
            }
          : inst,
      );
      const paidCount = updatedInstalments.filter(
        (inst) => inst.status === "Paid",
      ).length;
      const totalCount = updatedInstalments.length;
      const paidAmount = updatedInstalments
        .filter((inst) => inst.status === "Paid")
        .reduce((sum, inst) => sum + inst.amount, 0);

      let newStatus: InvoiceStatus = prev.status;
      if (paidCount === totalCount) {
        newStatus = "Paid";
      } else if (paidCount > 0) {
        newStatus = "Partial";
      } else {
        const now = new Date();
        const due = new Date(prev.dueDate);
        newStatus = now > due ? "Overdue" : "Pending";
      }

      return {
        ...prev,
        instalments: updatedInstalments,
        paidAmount,
        status: newStatus,
      };
    });
  };

  const handleMarkAsPaid = (invoice: Invoice) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoice.id
          ? {
              ...inv,
              status: "Paid" as InvoiceStatus,
              paidAmount: inv.amount,
              instalments: inv.instalments?.map((inst) => ({
                ...inst,
                status: "Paid" as const,
              })),
            }
          : inv,
      ),
    );
    toast.success(`${invoice.invoiceNo} marked as Paid`, {
      description: `Payment of ${formatFullCurrency(invoice.amount)} recorded for ${invoice.clientName}.`,
    });
  };

  // ── Filtered Data ────────────────────────────────────────

  const filteredInvoices = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const startOf3Months = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    return invoices.filter((inv) => {
      const matchSearch =
        !searchQuery ||
        inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.projectName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter =
        invoiceFilter === "All" || inv.status === invoiceFilter;

      // Pay Method filter
      let matchMethod = true;
      if (methodFilter !== "All") {
        const linkedPayment = allPayments.find(
          (p) => p.invoiceId === inv.invoiceNo,
        );
        matchMethod = linkedPayment?.method === methodFilter;
      }

      // Date filter
      let matchDate = true;
      if (dateFilter !== "All") {
        const invDate = new Date(inv.issueDate);
        switch (dateFilter) {
          case "This Week":
            matchDate = invDate >= startOfWeek;
            break;
          case "This Month":
            matchDate = invDate >= startOfMonth;
            break;
          case "Last Month":
            matchDate =
              invDate >= startOfLastMonth && invDate <= endOfLastMonth;
            break;
          case "Last 3 Months":
            matchDate = invDate >= startOf3Months;
            break;
          case "This Year":
            matchDate = invDate >= startOfYear;
            break;
        }
      }

      return matchSearch && matchFilter && matchMethod && matchDate;
    });
  }, [searchQuery, invoiceFilter, methodFilter, dateFilter, invoices]);

  // ── Pagination ───────────────────────────────────────────

  const invoiceTotalPages = Math.ceil(filteredInvoices.length / pageSize);
  const paginatedInvoices = filteredInvoices.slice(
    (invoicePage - 1) * pageSize,
    invoicePage * pageSize,
  );

  // ── KPI Calculations ────────────────────────────────────

  const totalRevenue =
    invoices
      .filter((i) => i.status === "Paid")
      .reduce((s, i) => s + i.amount, 0) +
    invoices
      .filter((i) => i.status === "Partial")
      .reduce((s, i) => s + i.paidAmount, 0);
  const outstanding = invoices
    .filter(
      (i) =>
        i.status === "Pending" ||
        i.status === "Partial" ||
        i.status === "Overdue",
    )
    .reduce((s, i) => s + (i.amount - i.paidAmount), 0);
  const overdueAmount = invoices
    .filter((i) => i.status === "Overdue")
    .reduce((s, i) => s + i.amount, 0);
  const totalInvoices = invoices.length;

  const kpiData = [
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      change: "+14.2%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: IndianRupee,
      accent: "#007FFF",
    },
    {
      title: "Outstanding",
      value: formatCurrency(outstanding),
      change: "-8%",
      changeLabel: "from last month",
      trend: "down" as const,
      icon: HandCoins,
      accent: "#F59E0B",
    },
    {
      title: "Overdue",
      value: formatCurrency(overdueAmount),
      change: "+5%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: AlertTriangle,
      accent: "#EF4444",
    },
    {
      title: "Total Invoices",
      value: totalInvoices.toString(),
      change: "+12%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: FileText,
      accent: "#8B5CF6",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-zinc-200 rounded-xl shadow-sm p-4 bg-white">
        <div>
          <h1 className="text-[20px] text-zinc-900" style={{ fontWeight: 700 }}>
            Billing & Invoices
          </h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Create, manage, and track all your billing and invoices
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-9 text-[12px] gap-1.5 rounded-xl border-zinc-200"
            onClick={() =>
              toast.info("Export", {
                description: "Exporting financial data as CSV...",
              })
            }
          >
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button
            className="h-9 text-[12px] gap-1.5 rounded-xl bg-[#007FFF] hover:bg-[#006FEF]"
            onClick={() => setNewInvoiceOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" /> New Invoice
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ───────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, idx) => (
          <KpiCard key={idx} {...kpi} />
        ))}
      </div>

      {/* ── Tabs & Data Tables ──────────────────────────── */}
      <Card className="rounded-xl border-zinc-200/80">
        <div className="px-5 pt-4 pb-0 space-y-2.5">
          {/* Search + Filters Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setInvoicePage(1);
                }}
                className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200 max-w-[260px]"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* Status Filter */}
              <Select
                value={invoiceFilter}
                onValueChange={(v) => {
                  setInvoiceFilter(v);
                  setInvoicePage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[120px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <Filter className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">
                    All Status
                  </SelectItem>
                  <SelectItem value="Paid" className="text-[11px]">
                    Paid
                  </SelectItem>
                  <SelectItem value="Pending" className="text-[11px]">
                    Pending
                  </SelectItem>
                  <SelectItem value="Overdue" className="text-[11px]">
                    Overdue
                  </SelectItem>
                  <SelectItem value="Partial" className="text-[11px]">
                    Partial
                  </SelectItem>
                  <SelectItem value="Draft" className="text-[11px]">
                    Draft
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* Pay Method Filter */}
              <Select
                value={methodFilter}
                onValueChange={(v) => {
                  setMethodFilter(v);
                  setInvoicePage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[130px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <CreditCard className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">
                    All Methods
                  </SelectItem>
                  <SelectItem value="Bank Transfer" className="text-[11px]">
                    Bank Transfer
                  </SelectItem>
                  <SelectItem value="UPI" className="text-[11px]">
                    UPI
                  </SelectItem>
                  <SelectItem value="Credit Card" className="text-[11px]">
                    Credit Card
                  </SelectItem>
                  <SelectItem value="Cheque" className="text-[11px]">
                    Cheque
                  </SelectItem>
                  <SelectItem value="Cash" className="text-[11px]">
                    Cash
                  </SelectItem>
                  <SelectItem value="Razorpay" className="text-[11px]">
                    Razorpay
                  </SelectItem>
                  <SelectItem value="PayTM" className="text-[11px]">
                    PayTM
                  </SelectItem>
                </SelectContent>
              </Select>

              {/* Date Filter */}
              <Select
                value={dateFilter}
                onValueChange={(v) => {
                  setDateFilter(v);
                  setInvoicePage(1);
                }}
              >
                <SelectTrigger className="h-8 w-[130px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <CalendarDays className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">
                    All Dates
                  </SelectItem>
                  <SelectItem value="This Week" className="text-[11px]">
                    This Week
                  </SelectItem>
                  <SelectItem value="This Month" className="text-[11px]">
                    This Month
                  </SelectItem>
                  <SelectItem value="Last Month" className="text-[11px]">
                    Last Month
                  </SelectItem>
                  <SelectItem value="Last 3 Months" className="text-[11px]">
                    Last 3 Months
                  </SelectItem>
                  <SelectItem value="This Year" className="text-[11px]">
                    This Year
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Row */}
          {(invoiceFilter !== "All" ||
            methodFilter !== "All" ||
            dateFilter !== "All" ||
            searchQuery) && (
            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              <span
                className="text-[10px] text-zinc-400 uppercase tracking-wider shrink-0"
                style={{ fontWeight: 500 }}
              >
                Active:
              </span>

              {searchQuery && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-zinc-200/80">
                  Search: &quot;
                  {searchQuery.length > 20
                    ? searchQuery.slice(0, 20) + "…"
                    : searchQuery}
                  &quot;
                  <button
                    className="h-4 w-4 rounded hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setSearchQuery("");
                      setInvoicePage(1);
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {invoiceFilter !== "All" && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                    invoiceStatusConfig[invoiceFilter as InvoiceStatus]
                      ?.className ||
                      "bg-zinc-100 text-zinc-700 border-zinc-200",
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      invoiceStatusConfig[invoiceFilter as InvoiceStatus]?.dot,
                    )}
                  />
                  {invoiceFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setInvoiceFilter("All");
                      setInvoicePage(1);
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {methodFilter !== "All" && (
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-blue-200">
                  <CreditCard className="h-3 w-3" />
                  {methodFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-blue-100 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setMethodFilter("All");
                      setInvoicePage(1);
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {dateFilter !== "All" && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-zinc-200/80">
                  <CalendarDays className="h-3 w-3" />
                  {dateFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setDateFilter("All");
                      setInvoicePage(1);
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              <Separator orientation="vertical" className="h-4 mx-0.5" />

              <button
                className="inline-flex items-center gap-1 text-[10px] text-[#007FFF] hover:text-[#0066CC] cursor-pointer px-1.5 py-0.5 rounded-md hover:bg-[#007FFF]/5 transition-colors"
                onClick={() => {
                  setInvoiceFilter("All");
                  setMethodFilter("All");
                  setDateFilter("All");
                  setSearchQuery("");
                  setInvoicePage(1);
                }}
              >
                <X className="h-3 w-3" />
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* ── Invoices Table ──────────────────────────────── */}
        <div className="mt-3">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-zinc-50/80 border-y border-zinc-100">
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Invoice #
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Order #
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Client
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Project
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Date
                  </th>
                  <th
                    className="text-right text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Amount
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Pay Method
                  </th>
                  <th
                    className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedInvoices.map((inv) => {
                  const linkedPayment = allPayments.find(
                    (p) => p.invoiceId === inv.invoiceNo,
                  );
                  return (
                    <InvoiceRow
                      key={inv.id}
                      invoice={inv}
                      isExpanded={expandedInvoice === inv.id}
                      onToggle={() =>
                        setExpandedInvoice(
                          expandedInvoice === inv.id ? null : inv.id,
                        )
                      }
                      onViewInvoice={handleViewInvoice}
                      onDuplicate={handleDuplicate}
                      onMarkAsPaid={handleMarkAsPaid}
                      onToggleInstalmentPaid={handleToggleInstalmentPaid}
                      onViewBooking={(bookingId) =>
                        crossView.viewBookingById(bookingId)
                      }
                      linkedBookingId={
                        inv.linkedBookingId ||
                        crossView.invoiceBookingLinks[inv.invoiceNo] ||
                        null
                      }
                      paymentMethod={linkedPayment?.method || null}
                      paymentStatus={linkedPayment?.status || null}
                      transactionId={linkedPayment?.transactionId || null}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
            <p className="text-[11px] text-zinc-500">
              Showing {(invoicePage - 1) * pageSize + 1}–
              {Math.min(invoicePage * pageSize, filteredInvoices.length)} of{" "}
              {filteredInvoices.length}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                disabled={invoicePage <= 1}
                onClick={() => setInvoicePage((p) => p - 1)}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </Button>
              {Array.from({ length: invoiceTotalPages }, (_, i) => i + 1).map(
                (p) => (
                  <Button
                    key={p}
                    variant={p === invoicePage ? "default" : "outline"}
                    size="icon"
                    className={cn(
                      "h-7 w-7 rounded-lg text-[11px]",
                      p === invoicePage && "bg-[#007FFF] hover:bg-[#006FEF]",
                    )}
                    onClick={() => setInvoicePage(p)}
                  >
                    {p}
                  </Button>
                ),
              )}
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                disabled={invoicePage >= invoiceTotalPages}
                onClick={() => setInvoicePage((p) => p + 1)}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* ── View Invoice Detail Modal ───────────────────── */}
      <ViewDetailInvoiceModal
        viewingInvoice={viewingInvoice}
        setViewingInvoice={setViewingInvoice}
        handleToggleInstalmentPaid={handleToggleInstalmentPaid}
        handleMarkAsPaid={handleMarkAsPaid}
      />

      {/* ── New Invoice Dialog ──────────────────────────── */}
      <NewInvoiceDialog
        open={newInvoiceOpen}
        onOpenChange={(v) => {
          setNewInvoiceOpen(v);
          if (!v) setInvoicePrefill(null);
        }}
        onInvoiceCreated={handleNewInvoiceCreated}
        existingInvoiceCount={invoices.length}
        prefillData={invoicePrefill}
        onPrefillConsumed={() => setInvoicePrefill(null)}
        availableBookings={crossView.availableBookings}
        existingBookingLinks={crossView.bookingInvoiceLinks}
      />
    </div>
  );
}
