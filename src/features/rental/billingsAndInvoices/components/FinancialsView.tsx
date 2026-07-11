"use client";

import React, { useMemo, useState } from "react";
import {
  Search,
  IndianRupee,
  Download,
  Plus,
  FileText,
  AlertTriangle,
  AlertCircle,
  HandCoins,
  ArrowUpDown,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Invoice } from "../types";
import { invoiceStatusConfig } from "../config";
import { useCrossViewStore } from "@/store/useCrossView";
import { KpiCard } from "../../ordersAndBookings/components/KpiCard";
import { InvoiceRow } from "./InvoiceRow";
import { ViewDetailInvoiceModal } from "./ViewInvoiceDetailModal";
import type { InvoiceRole } from "../api/types";
import {
  useInvoices,
  useInvoiceStats,
  useMarkInstalmentPaid,
  useRecordPayment,
} from "../api/hooks";

const formatCurrency = (n: number) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

const SORT_LABEL: Record<SortKey, string> = {
  date_desc: "Date (Newest)",
  date_asc: "Date (Oldest)",
  amount_desc: "Amount (High to Low)",
  amount_asc: "Amount (Low to High)",
};

const STATUS_CHIPS = [
  "All",
  "Pending",
  "Paid",
  "Partial",
  "Overdue",
  "Cancelled",
] as const;

const HEAD =
  "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500";

export function FinancialsView({
  role = "issuer",
}: {
  role?: InvoiceRole;
}) {
  const crossView = useCrossViewStore();

  const { data: invoices = [], isLoading, isError } = useInvoices(role);
  const { data: stats } = useInvoiceStats(role);
  const recordPayment = useRecordPayment(role);
  const markInstalment = useMarkInstalmentPaid(role);

  const [searchQuery, setSearchQuery] = useState("");
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [sortBy, setSortBy] = useState<SortKey>("date_desc");
  const [invoicePage, setInvoicePage] = useState(1);
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [detailTab, setDetailTab] = useState<"details" | "dispute">("details");
  const pageSize = 8;

  // Keep the open detail modal in sync with fresh query data.
  React.useEffect(() => {
    if (!viewingInvoice) return;
    const fresh = invoices.find((i) => i.id === viewingInvoice.id);
    if (fresh && fresh !== viewingInvoice) setViewingInvoice(fresh);
  }, [invoices]); // eslint-disable-line react-hooks/exhaustive-deps

  // -- Actions (server-backed) ------------------------------

  const handleViewInvoice = (invoice: Invoice) => {
    setDetailTab("details");
    setViewingInvoice(invoice);
  };

  // Recipient action - open the detail modal directly on the dispute tab.
  const handleRaiseDispute = (invoice: Invoice) => {
    setDetailTab("dispute");
    setViewingInvoice(invoice);
  };

  // Mark a single instalment paid (server is mark-only; no un-mark).
  const handleToggleInstalmentPaid = (
    invoiceId: string,
    instalmentIndex: number,
  ) => {
    const inv = invoices.find((i) => i.id === invoiceId);
    const inst = inv?.instalments?.[instalmentIndex];
    if (!inst) return;
    if (inst.status === "Paid") {
      toast.info("This instalment is already marked paid");
      return;
    }
    if (!inst.id) {
      toast.error("Missing instalment reference");
      return;
    }
    markInstalment.mutate(inst.id);
  };

  // Record a payment for the remaining balance.
  const handleMarkAsPaid = (invoice: Invoice) => {
    const balance = invoice.amount - invoice.paidAmount;
    if (balance <= 0) {
      toast.info("Invoice is already fully paid");
      return;
    }
    recordPayment.mutate({
      id: invoice.id,
      body: { amount: balance, method: invoice.payMethod ?? undefined },
    });
  };

  // -- Filtered Data ----------------------------------------

  // Search + method + date scope (everything except the status pills). The
  // status pill counts are derived from this scope, mirroring /booking.
  const scopedInvoices = useMemo(() => {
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

      const matchMethod =
        methodFilter === "All" || inv.payMethod === methodFilter;

      let matchDate = true;
      if (dateFilter !== "All" && inv.issueDate) {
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

      return matchSearch && matchMethod && matchDate;
    });
  }, [searchQuery, methodFilter, dateFilter, invoices]);

  const statusCountFor = (key: string) =>
    key === "All"
      ? scopedInvoices.length
      : scopedInvoices.filter((i) => i.status === key).length;

  const filteredInvoices = useMemo(
    () =>
      scopedInvoices.filter(
        (inv) => invoiceFilter === "All" || inv.status === invoiceFilter,
      ),
    [scopedInvoices, invoiceFilter],
  );

  const sortedInvoices = useMemo(() => {
    const rows = [...filteredInvoices];
    rows.sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return (a.issueDate || "").localeCompare(b.issueDate || "");
        case "date_desc":
          return (b.issueDate || "").localeCompare(a.issueDate || "");
        case "amount_asc":
          return a.amount - b.amount;
        case "amount_desc":
          return b.amount - a.amount;
        default:
          return 0;
      }
    });
    return rows;
  }, [filteredInvoices, sortBy]);

  const pendingCount = scopedInvoices.filter(
    (i) => i.status === "Pending",
  ).length;

  // -- Pagination -------------------------------------------

  const invoiceTotalPages = Math.max(
    1,
    Math.ceil(sortedInvoices.length / pageSize),
  );
  const paginatedInvoices = sortedInvoices.slice(
    (invoicePage - 1) * pageSize,
    invoicePage * pageSize,
  );

  const resetPage = () => setInvoicePage(1);

  // -- KPIs (server stats, with a client fallback) ----------

  const fallback = useMemo(() => {
    const totalRevenue = invoices.reduce((s, i) => s + i.paidAmount, 0);
    const outstanding = invoices
      .filter((i) => i.status !== "Cancelled" && i.status !== "Draft")
      .reduce((s, i) => s + (i.amount - i.paidAmount), 0);
    const overdue = invoices
      .filter((i) => i.status === "Overdue")
      .reduce((s, i) => s + (i.amount - i.paidAmount), 0);
    return {
      totalRevenue,
      outstanding,
      overdue,
      totalInvoices: invoices.length,
    };
  }, [invoices]);

  const s = stats ?? fallback;

  const kpiData = [
    {
      title: "Total Revenue",
      value: formatCurrency(s.totalRevenue),
      change: "",
      changeLabel: "collected",
      trend: "up" as const,
      icon: IndianRupee,
      accent: "#007FFF",
    },
    {
      title: "Outstanding",
      value: formatCurrency(s.outstanding),
      change: "",
      changeLabel: "to collect",
      trend: "down" as const,
      icon: HandCoins,
      accent: "#F59E0B",
    },
    {
      title: "Overdue",
      value: formatCurrency(s.overdue),
      change: "",
      changeLabel: "past due",
      trend: "up" as const,
      icon: AlertTriangle,
      accent: "#EF4444",
    },
    {
      title: "Total Invoices",
      value: s.totalInvoices.toString(),
      change: "",
      changeLabel: role === "issuer" ? "issued" : "received",
      trend: "up" as const,
      icon: FileText,
      accent: "#8B5CF6",
    },
  ];

  return (
    <div className="space-y-5">
      {/* -- Header ---------------------------------------- */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div>
          <h1 className="text-2xl font-bold text-[#202224]">
            Billing &amp; Invoices
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {role === "issuer"
              ? "Create, manage, and track all your billing and invoices"
              : "View and track invoices billed to you"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() =>
              toast.info("Export", {
                description: "Exporting financial data as CSV...",
              })
            }
          >
            <Download className="h-4 w-4" /> Export
          </Button>
          {role === "issuer" && (
            <Button
              variant="brand"
              className="gap-2"
              onClick={() =>
                toast.info("New Invoice", {
                  description: "Create-invoice form is coming next.",
                })
              }
            >
              <Plus className="h-4 w-4" /> New Invoice
            </Button>
          )}
        </div>
      </div>

      {/* -- KPI Cards ------------------------------------- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, idx) => (
          <KpiCard key={idx} {...kpi} />
        ))}
      </div>

      {/* -- Filters --------------------------------------- */}
      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        {/* Search + dropdown filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search invoices..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                resetPage();
              }}
              className="h-10 pl-9"
            />
          </div>

          <Select
            value={methodFilter}
            onValueChange={(v) => {
              setMethodFilter(v);
              resetPage();
            }}
          >
            <SelectTrigger className="h-10 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[200]">
              <SelectItem value="All">All Methods</SelectItem>
              <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
              <SelectItem value="UPI">UPI</SelectItem>
              <SelectItem value="Credit Card">Credit Card</SelectItem>
              <SelectItem value="Cheque">Cheque</SelectItem>
              <SelectItem value="Cash">Cash</SelectItem>
              <SelectItem value="Razorpay">Razorpay</SelectItem>
              <SelectItem value="PayTM">PayTM</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={dateFilter}
            onValueChange={(v) => {
              setDateFilter(v);
              resetPage();
            }}
          >
            <SelectTrigger className="h-10 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[200]">
              <SelectItem value="All">All Dates</SelectItem>
              <SelectItem value="This Week">This Week</SelectItem>
              <SelectItem value="This Month">This Month</SelectItem>
              <SelectItem value="Last Month">Last Month</SelectItem>
              <SelectItem value="Last 3 Months">Last 3 Months</SelectItem>
              <SelectItem value="This Year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status chips + sort */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_CHIPS.map((status) => {
              const active = invoiceFilter === status;
              const count = statusCountFor(status);
              const dot =
                status !== "All"
                  ? invoiceStatusConfig[status]?.dot
                  : "";
              return (
                <button
                  key={status}
                  onClick={() => {
                    setInvoiceFilter(status);
                    resetPage();
                  }}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "border-blue-200 bg-blue-50 text-blue-600"
                      : "border-transparent text-gray-600 hover:bg-gray-50",
                  )}
                >
                  {dot && <span className={cn("h-2 w-2 rounded-full", dot)} />}
                  {status}
                  <span
                    className={cn(
                      "inline-flex min-w-[20px] justify-center rounded-md px-1.5 text-xs font-semibold",
                      active
                        ? "bg-blue-100 text-blue-600"
                        : "bg-gray-100 text-gray-500",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                <ArrowUpDown className="h-4 w-4 text-gray-400" />
                Sort: <span className="text-gray-900">{SORT_LABEL[sortBy]}</span>
                <ChevronDown className="h-4 w-4 text-gray-400" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                <DropdownMenuItem
                  key={key}
                  onClick={() => {
                    setSortBy(key);
                    resetPage();
                  }}
                  className={key === sortBy ? "font-medium text-blue-600" : ""}
                >
                  {SORT_LABEL[key]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* -- Result summary -------------------------------- */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing{" "}
          <span className="font-semibold text-gray-700">
            {sortedInvoices.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-gray-700">{invoices.length}</span>{" "}
          invoices
        </p>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600">
            <AlertCircle className="h-3.5 w-3.5" />
            {pendingCount} pending
          </span>
        )}
      </div>

      {/* -- Table ----------------------------------------- */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="w-8 px-2" />
                <th className={HEAD}>Invoice #</th>
                <th className={HEAD}>Order #</th>
                <th className={HEAD}>Client</th>
                <th className={HEAD}>Project</th>
                <th className={HEAD}>Date</th>
                <th className={cn(HEAD, "text-right")}>Amount</th>
                <th className={HEAD}>Pay Method</th>
                <th className={HEAD}>Status</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-gray-400" />
                    <p className="mt-2 text-sm text-gray-400">
                      Loading invoices…
                    </p>
                  </td>
                </tr>
              ) : isError ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-16 text-center text-sm text-red-500"
                  >
                    Couldn&apos;t load invoices. Please try again.
                  </td>
                </tr>
              ) : paginatedInvoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    No invoices found.
                  </td>
                </tr>
              ) : (
                paginatedInvoices.map((inv) => (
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
                    onDuplicate={() => {}}
                    onMarkAsPaid={handleMarkAsPaid}
                    onToggleInstalmentPaid={handleToggleInstalmentPaid}
                    onViewBooking={(bookingId) =>
                      crossView.viewBookingById(bookingId)
                    }
                    linkedBookingId={inv.linkedBookingId || null}
                    paymentMethod={inv.payMethod || null}
                    paymentStatus={null}
                    transactionId={null}
                    role={role}
                    onRaiseDispute={handleRaiseDispute}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* -- Pagination (Prev/Next, like /booking) --------- */}
      {sortedInvoices.length > pageSize && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Page {invoicePage} of {invoiceTotalPages}
            <span className="mx-1.5 text-gray-300">|</span>
            {sortedInvoices.length} invoices
          </p>
          <Pagination className="mx-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  role="button"
                  tabIndex={invoicePage > 1 ? 0 : -1}
                  aria-disabled={invoicePage <= 1}
                  className={
                    invoicePage > 1
                      ? "cursor-pointer"
                      : "pointer-events-none opacity-50"
                  }
                  onClick={() =>
                    invoicePage > 1 && setInvoicePage((p) => p - 1)
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  role="button"
                  tabIndex={invoicePage < invoiceTotalPages ? 0 : -1}
                  aria-disabled={invoicePage >= invoiceTotalPages}
                  className={
                    invoicePage < invoiceTotalPages
                      ? "cursor-pointer"
                      : "pointer-events-none opacity-50"
                  }
                  onClick={() =>
                    invoicePage < invoiceTotalPages &&
                    setInvoicePage((p) => p + 1)
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {/* -- View Invoice Detail Modal --------------------- */}
      <ViewDetailInvoiceModal
        viewingInvoice={viewingInvoice}
        setViewingInvoice={setViewingInvoice}
        handleToggleInstalmentPaid={handleToggleInstalmentPaid}
        handleMarkAsPaid={handleMarkAsPaid}
        role={role}
        initialTab={detailTab}
      />
    </div>
  );
}
