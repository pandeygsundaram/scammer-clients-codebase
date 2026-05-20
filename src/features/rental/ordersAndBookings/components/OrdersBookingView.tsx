import React, { useState, useMemo } from "react";
import {
  Search,
  Calendar,
  IndianRupee,
  AlertCircle,
  ArrowUpDown,
  Percent,
  Download,
  CreditCard,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  CalendarCheck,
  Banknote,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { NewBookingDialog } from "@/features/rental/ordersAndBookings/components/NewBookingDialog";
import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";
import { useCrossViewStore } from "@/store/useCrossView";
import { InventoryType, OrderBooking, PaymentMethod } from "../types";
import {
  bookingStatusConfig,
  inventoryTypeConfig,
  paymentStatusConfig,
} from "../config";
import { generateAllBookings } from "../utils";
import { KpiCard } from "./KpiCard";
import { OrderTableRow } from "./OrderTableRow";
import { BookingCalendarView } from "./BookingCalendarView";
import { PaymentGatewayModal } from "./PaymentGatewayModal";

const allBookingsData = generateAllBookings();

export function OrdersBookingView() {
  const crossView = useCrossViewStore();
  const [bookings, setBookings] = useState<OrderBooking[]>(allBookingsData);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "All">(
    "All",
  );
  const [inventoryFilter, setInventoryFilter] = useState<InventoryType | "All">(
    "All",
  );
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "All">(
    "All",
  );
  const [payMethodFilter, setPayMethodFilter] = useState<PaymentMethod | "All">(
    "All",
  );
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [gatewayBookingId, setGatewayBookingId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>("date-desc");
  const [expandedId, setExpandedId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem("obv_expandedId") || null;
    } catch {
      return null;
    }
  });
  const [currentPage, setCurrentPage] = useState(() => {
    try {
      const s = sessionStorage.getItem("obv_currentPage");
      return s ? parseInt(s) || 1 : 1;
    } catch {
      return 1;
    }
  });
  const [viewMode, setViewMode] = useState<"table" | "calendar">(() => {
    try {
      const s = sessionStorage.getItem("obv_viewMode");
      return s === "table" || s === "calendar" ? s : "table";
    } catch {
      return "table";
    }
  });
  const [newBookingId, setNewBookingId] = useState<string | null>(null);
  const ITEMS_PER_PAGE = 10;

  // Persist key state to sessionStorage
  React.useEffect(() => {
    try {
      sessionStorage.setItem("obv_statusFilter", statusFilter);
    } catch {}
  }, [statusFilter]);
  React.useEffect(() => {
    try {
      sessionStorage.setItem("obv_inventoryFilter", inventoryFilter);
    } catch {}
  }, [inventoryFilter]);
  React.useEffect(() => {
    try {
      sessionStorage.setItem("obv_expandedId", expandedId || "");
    } catch {}
  }, [expandedId]);
  React.useEffect(() => {
    try {
      sessionStorage.setItem("obv_currentPage", String(currentPage));
    } catch {}
  }, [currentPage]);
  React.useEffect(() => {
    try {
      sessionStorage.setItem("obv_viewMode", viewMode);
    } catch {}
  }, [viewMode]);

  // Status change handler
  const handleStatusChange = (
    id: string,
    newStatus: BookingStatus,
    newPayStatus?: PaymentStatus,
    sessionStartedAt?: string,
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              status: newStatus,
              ...(newPayStatus ? { paymentStatus: newPayStatus } : {}),
              ...(sessionStartedAt ? { sessionStartedAt } : {}),
            }
          : b,
      ),
    );
  };

  // OTP verification handler
  const handleOTPVerify = (id: string, type: "booking" | "close") => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        if (type === "booking") {
          // When booking OTP verified, auto-confirm pending orders
          const updates: Partial<OrderBooking> = {
            bookingOTPVerified: true,
          };
          if (b.status === "Pending") {
            updates.status = "Confirmed";
          }
          return { ...b, ...updates };
        } else {
          // When close OTP verified, auto-complete in-progress orders
          const updates: Partial<OrderBooking> = {
            closeOTPVerified: true,
          };
          if (b.status === "In Progress") {
            updates.status = "Completed";
            updates.paymentStatus = "Paid";
          }
          return { ...b, ...updates };
        }
      }),
    );
  };

  // OTP resend handler — regenerates OTP
  const handleResendOTP = (id: string, type: "booking" | "close") => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== id) return b;
        const newOTP = String(100000 + Math.floor(Math.random() * 900000));
        if (type === "booking") {
          return { ...b, bookingOTP: newOTP };
        } else {
          return { ...b, closeOTP: newOTP };
        }
      }),
    );
    toast.success("OTP Resent", {
      description: `New ${type === "booking" ? "Booking" : "Close"} OTP has been sent to the client`,
    });
  };

  // Reschedule handler
  const handleReschedule = (
    id: string,
    data: {
      date: string;
      endDate?: string;
      startTime: string;
      endTime: string;
      duration: string;
      amount: string;
      amountNum: number;
      notes: string;
    },
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              date: data.date,
              endDate: data.endDate,
              startTime: data.startTime,
              endTime: data.endTime,
              duration: data.duration,
              amount: data.amount,
              amountNum: data.amountNum,
              notes: data.notes,
            }
          : b,
      ),
    );
    const bk = bookings.find((b) => b.id === id);
    toast.success("Booking rescheduled", {
      description: `${bk?.clientName ?? "Client"}'s booking moved to ${new Date(data.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`,
    });
  };

  // Gateway payment complete handler
  const handleGatewayPaymentComplete = (id: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id ? { ...b, paymentStatus: "Paid" as PaymentStatus } : b,
      ),
    );
  };

  // New booking handler — reset filters, go to page 1, expand & highlight
  const handleNewBookingCreated = (booking: OrderBooking) => {
    // Reset all filters so the new booking is guaranteed visible
    setSearchQuery("");
    setStatusFilter("All");
    setInventoryFilter("All");
    setPaymentFilter("All");
    setPayMethodFilter("All");
    setDateFilter("all");
    setSortBy("date-desc");
    setViewMode("table");
    setCurrentPage(1);

    // Add booking to top of list
    setBookings((prev) => [booking, ...prev]);

    // Auto-expand the new row and mark it as new for highlight
    setExpandedId(booking.id);
    setNewBookingId(booking.id);

    // ── Auto-invoice for Online payment bookings ──
    if (booking.paymentMethod === "Online") {
      crossView.requestAutoInvoice({
        bookingId: booking.id,
        clientName: booking.clientName,
        clientCompany: booking.clientCompany,
        clientEmail: booking.clientEmail,
        clientPhone: booking.clientPhone,
        projectName: booking.projectName,
        inventoryName: booking.inventoryName,
        inventoryType: booking.inventoryType,
        amount: booking.amountNum,
        date: booking.date,
        duration: booking.duration,
        paymentMethod: booking.paymentMethod,
      });
    }
  };

  // Clear the "new" highlight after 6 seconds
  React.useEffect(() => {
    if (!newBookingId) return;
    const timer = setTimeout(() => setNewBookingId(null), 6000);
    return () => clearTimeout(timer);
  }, [newBookingId]);

  // ── Cross-view: Register all bookings so Financials can access them ──
  React.useEffect(() => {
    crossView.registerBookings(
      bookings.map((b) => ({
        id: b.id,
        clientName: b.clientName,
        clientCompany: b.clientCompany,
        clientEmail: b.clientEmail,
        clientPhone: b.clientPhone,
        projectName: b.projectName,
        inventoryName: b.inventoryName,
        inventoryType: b.inventoryType,
        date: b.date,
        duration: b.duration,
        amount: b.amountNum,
        status: b.status,
      })),
    );
  }, [bookings]);

  // ── Cross-view: Handle incoming booking highlight from Financials ──
  React.useEffect(() => {
    if (crossView.pendingBookingHighlight) {
      const bookingId = crossView.pendingBookingHighlight;
      // Reset filters so the booking is visible
      setSearchQuery("");
      setStatusFilter("All");
      setInventoryFilter("All");
      setPaymentFilter("All");
      setPayMethodFilter("All");
      setDateFilter("all");
      setViewMode("table");
      // Find the booking's page
      const idx = bookings.findIndex((b) => b.id === bookingId);
      if (idx >= 0) {
        setCurrentPage(Math.floor(idx / ITEMS_PER_PAGE) + 1);
      }
      setExpandedId(bookingId);
      setNewBookingId(bookingId); // triggers pulse animation
      crossView.clearBookingHighlight();
    }
  }, [crossView.pendingBookingHighlight]);

  // ── Cross-view: Generate invoice from a booking ──
  const handleGenerateInvoice = (booking: OrderBooking) => {
    crossView.generateInvoiceFromBooking({
      bookingId: booking.id,
      clientName: booking.clientName,
      clientCompany: booking.clientCompany,
      clientEmail: booking.clientEmail,
      clientPhone: booking.clientPhone,
      projectName: booking.projectName,
      inventoryName: booking.inventoryName,
      inventoryType: booking.inventoryType,
      date: booking.date,
      duration: booking.duration,
      amount: booking.amountNum,
    });
    toast.success("Navigating to Financials", {
      description: `Creating invoice for ${booking.id} — ${booking.clientName}`,
    });
  };

  // ─��� Cross-view: Navigate to an invoice in Financials ──
  const handleViewLinkedInvoice = (invoiceNo: string) => {
    crossView.setActivePage("financials");
    toast.info(`Viewing ${invoiceNo}`, {
      description: "Switched to Financials — Invoices tab",
    });
  };

  // Get the booking for the gateway modal
  const gatewayBooking = gatewayBookingId
    ? bookings.find((b) => b.id === gatewayBookingId) || null
    : null;

  // Filtered & sorted bookings
  const filteredBookings = useMemo(() => {
    let filtered = [...bookings];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (b) =>
          b.id.toLowerCase().includes(q) ||
          b.clientName.toLowerCase().includes(q) ||
          b.clientCompany.toLowerCase().includes(q) ||
          b.projectName.toLowerCase().includes(q) ||
          b.inventoryName.toLowerCase().includes(q) ||
          b.inventoryId.toLowerCase().includes(q),
      );
    }

    if (statusFilter !== "All") {
      filtered = filtered.filter((b) => b.status === statusFilter);
    }

    if (inventoryFilter !== "All") {
      filtered = filtered.filter((b) => b.inventoryType === inventoryFilter);
    }

    if (paymentFilter !== "All") {
      filtered = filtered.filter((b) => b.paymentStatus === paymentFilter);
    }

    if (payMethodFilter !== "All") {
      filtered = filtered.filter((b) => b.paymentMethod === payMethodFilter);
    }

    const today = new Date("2026-02-11");
    if (dateFilter === "today") {
      filtered = filtered.filter((b) => b.date === "2026-02-11");
    } else if (dateFilter === "this-week") {
      const start = new Date("2026-02-09");
      const end = new Date("2026-02-15");
      filtered = filtered.filter((b) => {
        const d = new Date(b.date);
        return d >= start && d <= end;
      });
    } else if (dateFilter === "this-month") {
      filtered = filtered.filter((b) => b.date.startsWith("2026-02"));
    } else if (dateFilter === "last-30") {
      const start = new Date(today);
      start.setDate(start.getDate() - 30);
      filtered = filtered.filter((b) => {
        const d = new Date(b.date);
        return d >= start && d <= today;
      });
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "amount-desc":
          return b.amountNum - a.amountNum;
        case "amount-asc":
          return a.amountNum - b.amountNum;
        case "client-asc":
          return a.clientName.localeCompare(b.clientName);
        case "client-desc":
          return b.clientName.localeCompare(a.clientName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [
    bookings,
    searchQuery,
    statusFilter,
    inventoryFilter,
    paymentFilter,
    payMethodFilter,
    dateFilter,
    sortBy,
  ]);

  const totalPages = Math.ceil(filteredBookings.length / ITEMS_PER_PAGE);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const resetPage = () => setCurrentPage(1);

  // KPI calculations
  const kpis = useMemo(() => {
    const total = bookings.length;
    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === "Paid")
      .reduce((s, b) => s + b.amountNum, 0);
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    const inProgress = bookings.filter(
      (b) => b.status === "In Progress",
    ).length;
    const active = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "In Progress",
    ).length;
    const completionRate =
      total > 0 ? Math.round((completed / (total - pending)) * 100) : 0;

    return {
      total,
      totalRevenue,
      pending,
      completed,
      inProgress,
      active,
      completionRate,
    };
  }, [bookings]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: bookings.length,
    };
    for (const b of bookings) {
      counts[b.status] = (counts[b.status] || 0) + 1;
    }
    return counts;
  }, [bookings]);

  const activeFiltersCount = [
    statusFilter !== "All",
    inventoryFilter !== "All",
    paymentFilter !== "All",
    payMethodFilter !== "All",
    dateFilter !== "all",
  ].filter(Boolean).length;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-zinc-200 rounded-xl shadow-sm p-4 bg-white">
        <div>
          <h1 className="text-[20px] text-zinc-900" style={{ fontWeight: 700 }}>
            Orders & Bookings
          </h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">
            Manage all bookings across studios, equipment, vehicles, locations,
            and more
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="h-9 text-[12px] gap-1.5 rounded-xl"
            onClick={() =>
              toast.info("Export", {
                description: "Exporting all bookings as CSV...",
              })
            }
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
          <NewBookingDialog
            onBookingCreated={handleNewBookingCreated}
            bookingCount={bookings.length}
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KpiCard
          title="Total Revenue"
          value={`₹${(kpis.totalRevenue / 100000).toFixed(1)}L`}
          change="+18%"
          changeLabel="vs last month"
          trend="up"
          icon={IndianRupee}
          accent="#007FFF"
        />
        <KpiCard
          title="Total Bookings"
          value={String(kpis.total)}
          change="+12%"
          changeLabel="vs last month"
          trend="up"
          icon={CalendarCheck}
          accent="#10B981"
        />
        <KpiCard
          title="Pending Approval"
          value={String(kpis.pending)}
          change="-3"
          changeLabel="from yesterday"
          trend="down"
          icon={AlertCircle}
          accent="#F59E0B"
        />
        <KpiCard
          title="Completion Rate"
          value={`${kpis.completionRate}%`}
          change="+4%"
          changeLabel="vs last month"
          trend="up"
          icon={Percent}
          accent="#8B5CF6"
        />
      </div>

      {/* View Toggle + Filters */}
      <Card className="rounded-xl border-zinc-200/80">
        <CardContent className="p-3 space-y-3">
          {/* Top row: Search, Dropdown Filters, Sort */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Search by client, project, item, ID..."
                className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  resetPage();
                }}
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <Select
                value={inventoryFilter}
                onValueChange={(v) => {
                  setInventoryFilter(v as InventoryType | "All");
                  resetPage();
                }}
              >
                <SelectTrigger className="h-8 w-[140px] text-[11px] rounded-lg border-zinc-200 gap-1">
                  <SelectValue placeholder="Inventory Type" />
                </SelectTrigger>
                <SelectContent className="z-[200]">
                  <SelectItem value="All" className="text-[12px]">
                    Inventory Type
                  </SelectItem>
                  {(Object.keys(inventoryTypeConfig) as InventoryType[]).map(
                    (type) => {
                      const conf = inventoryTypeConfig[type];
                      const TypeIcon = conf.icon;
                      return (
                        <SelectItem
                          key={type}
                          value={type}
                          className="text-[12px]"
                        >
                          <span className="flex items-center gap-1.5">
                            <TypeIcon className={cn("h-3 w-3", conf.color)} />
                            {type}
                          </span>
                        </SelectItem>
                      );
                    },
                  )}
                </SelectContent>
              </Select>

              <Select
                value={paymentFilter}
                onValueChange={(v) => {
                  setPaymentFilter(v as PaymentStatus | "All");
                  resetPage();
                }}
              >
                <SelectTrigger className="h-8 w-[130px] text-[11px] rounded-lg border-zinc-200 gap-1">
                  <SelectValue placeholder="Payment" />
                </SelectTrigger>
                <SelectContent className="z-[200]">
                  <SelectItem value="All" className="text-[12px]">
                    All Payments
                  </SelectItem>
                  <SelectItem value="Paid" className="text-[12px]">
                    Paid
                  </SelectItem>
                  <SelectItem value="Pending" className="text-[12px]">
                    Pending
                  </SelectItem>
                  <SelectItem value="Partial" className="text-[12px]">
                    Partial
                  </SelectItem>
                  <SelectItem value="Refunded" className="text-[12px]">
                    Refunded
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={payMethodFilter}
                onValueChange={(v) => {
                  setPayMethodFilter(v as PaymentMethod | "All");
                  resetPage();
                }}
              >
                <SelectTrigger className="h-8 w-[120px] text-[11px] rounded-lg border-zinc-200 gap-1">
                  <SelectValue placeholder="Pay Mode" />
                </SelectTrigger>
                <SelectContent className="z-[200]">
                  <SelectItem value="All" className="text-[12px]">
                    All Modes
                  </SelectItem>
                  <SelectItem value="Online" className="text-[12px]">
                    <span className="flex items-center gap-1.5">
                      <CreditCard className="h-3 w-3 text-blue-600" />
                      Online
                    </span>
                  </SelectItem>
                  <SelectItem value="Cash" className="text-[12px]">
                    <span className="flex items-center gap-1.5">
                      <Banknote className="h-3 w-3 text-orange-600" />
                      Cash
                    </span>
                  </SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={dateFilter}
                onValueChange={(v) => {
                  setDateFilter(v);
                  resetPage();
                }}
              >
                <SelectTrigger className="h-8 w-[130px] text-[11px] rounded-lg border-zinc-200 gap-1">
                  <SelectValue placeholder="Date Range" />
                </SelectTrigger>
                <SelectContent className="z-[200]">
                  <SelectItem value="all" className="text-[12px]">
                    All Dates
                  </SelectItem>
                  <SelectItem value="today" className="text-[12px]">
                    Today
                  </SelectItem>
                  <SelectItem value="this-week" className="text-[12px]">
                    This Week
                  </SelectItem>
                  <SelectItem value="this-month" className="text-[12px]">
                    This Month
                  </SelectItem>
                  <SelectItem value="last-30" className="text-[12px]">
                    Last 30 Days
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status Filter Row + Sort */}
          <div className="flex items-center gap-2 overflow-x-auto">
            <div className="flex items-center gap-2">
              {(
                [
                  "All",
                  "Pending",
                  "Confirmed",
                  "In Progress",
                  "Completed",
                  "Cancelled",
                ] as const
              ).map((status) => {
                const isActive = statusFilter === status;
                const count = statusCounts[status] || 0;
                const dotColor =
                  status !== "All"
                    ? bookingStatusConfig[status as BookingStatus]?.dot
                    : "";

                return (
                  <button
                    key={status}
                    className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all cursor-pointer border text-[10px] whitespace-nowrap",
                      isActive
                        ? "bg-[#007FFF]/8 text-[#007FFF] border-[#007FFF]/30 shadow-sm"
                        : "bg-white text-zinc-500 border-zinc-200/80 hover:bg-zinc-50 hover:text-zinc-700",
                    )}
                    style={{ fontWeight: isActive ? 600 : 400 }}
                    onClick={() => {
                      setStatusFilter(status);
                      resetPage();
                    }}
                  >
                    {status !== "All" && (
                      <span
                        className={cn("h-1.5 w-1.5 rounded-full", dotColor)}
                      />
                    )}
                    {status}
                    <span
                      className={cn(
                        "text-[10px] px-1 py-0 rounded",
                        isActive
                          ? "bg-[#007FFF]/15 text-[#007FFF]"
                          : "bg-zinc-100 text-zinc-400",
                      )}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="ml-auto shrink-0">
              <Select
                value={sortBy}
                onValueChange={(v) => {
                  setSortBy(v);
                  resetPage();
                }}
              >
                <SelectTrigger className="h-7 w-auto text-[11px] rounded-lg shrink-0 border-zinc-200 gap-1">
                  <ArrowUpDown className="h-3 w-3 mr-1 text-zinc-400" />
                  <span className="text-zinc-400 mr-0.5">Sort:</span>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-[200]">
                  <SelectItem value="date-desc" className="text-[12px]">
                    Date (Newest)
                  </SelectItem>
                  <SelectItem value="date-asc" className="text-[12px]">
                    Date (Oldest)
                  </SelectItem>
                  <SelectItem value="amount-desc" className="text-[12px]">
                    Amount (High)
                  </SelectItem>
                  <SelectItem value="amount-asc" className="text-[12px]">
                    Amount (Low)
                  </SelectItem>
                  <SelectItem value="client-asc" className="text-[12px]">
                    Client (A-Z)
                  </SelectItem>
                  <SelectItem value="client-desc" className="text-[12px]">
                    Client (Z-A)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active Filters Row — only shows when user has selected filters */}
          {(statusFilter !== "All" ||
            inventoryFilter !== "All" ||
            paymentFilter !== "All" ||
            payMethodFilter !== "All" ||
            dateFilter !== "all" ||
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
                      resetPage();
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {statusFilter !== "All" && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                    bookingStatusConfig[statusFilter].className,
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      bookingStatusConfig[statusFilter].dot,
                    )}
                  />
                  {statusFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setStatusFilter("All");
                      resetPage();
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {inventoryFilter !== "All" &&
                (() => {
                  const invC = inventoryTypeConfig[inventoryFilter];
                  const InvI = invC.icon;
                  return (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                        invC.bg,
                        invC.color,
                        invC.border,
                      )}
                    >
                      <InvI className="h-3 w-3" />
                      {inventoryFilter}
                      <button
                        className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                        onClick={() => {
                          setInventoryFilter("All");
                          resetPage();
                        }}
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })()}

              {paymentFilter !== "All" && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                    paymentStatusConfig[paymentFilter].className,
                  )}
                >
                  {paymentFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setPaymentFilter("All");
                      resetPage();
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {payMethodFilter !== "All" && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                    payMethodFilter === "Online"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-orange-50 text-orange-700 border-orange-200",
                  )}
                >
                  {payMethodFilter === "Online" ? (
                    <CreditCard className="h-3 w-3" />
                  ) : (
                    <Banknote className="h-3 w-3" />
                  )}
                  {payMethodFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setPayMethodFilter("All");
                      resetPage();
                    }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {dateFilter !== "all" && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-zinc-200/80">
                  <CalendarDays className="h-3 w-3 text-zinc-400" />
                  {
                    {
                      today: "Today",
                      "this-week": "This Week",
                      "this-month": "This Month",
                      "last-30": "Last 30 Days",
                    }[dateFilter]
                  }
                  <button
                    className="h-4 w-4 rounded hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => {
                      setDateFilter("all");
                      resetPage();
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
                  setStatusFilter("All");
                  setInventoryFilter("All");
                  setPaymentFilter("All");
                  setPayMethodFilter("All");
                  setDateFilter("all");
                  setSearchQuery("");
                  resetPage();
                }}
              >
                <X className="h-3 w-3" />
                Clear all
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <p className="text-[12px] text-zinc-500 whitespace-nowrap">
          Showing{" "}
          <span className="text-zinc-800" style={{ fontWeight: 600 }}>
            {paginatedBookings.length}
          </span>{" "}
          of{" "}
          <span className="text-zinc-800" style={{ fontWeight: 600 }}>
            {filteredBookings.length}
          </span>{" "}
          bookings
          {activeFiltersCount > 0 && (
            <span className="text-zinc-400">
              {" "}
              (filtered from {bookings.length} total)
            </span>
          )}
        </p>
        {kpis.pending > 0 && (
          <Badge
            variant="outline"
            className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 gap-1 cursor-pointer hover:bg-amber-100 transition-colors whitespace-nowrap shrink-0"
            onClick={() => {
              setStatusFilter("Pending");
              resetPage();
            }}
          >
            <AlertCircle className="h-3 w-3" />
            {kpis.pending} pending approval
          </Badge>
        )}
      </div>

      {/* Table / Calendar */}
      {viewMode === "table" ? (
        <>
          {paginatedBookings.length > 0 ? (
            <Card className="rounded-xl border-zinc-200/80 overflow-hidden">
              <div className="overflow-hidden">
                <table className="w-full text-left table-fixed">
                  <thead>
                    <tr className="bg-zinc-50/80 border-b border-zinc-200/80">
                      <th className="py-2.5 px-1.5 w-[32px]"></th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[8%]"
                        style={{ fontWeight: 600 }}
                      >
                        Order ID
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[13%]"
                        style={{ fontWeight: 600 }}
                      >
                        Client
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[12%]"
                        style={{ fontWeight: 600 }}
                      >
                        Project
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[16%]"
                        style={{ fontWeight: 600 }}
                      >
                        Inventory Item
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[13%]"
                        style={{ fontWeight: 600 }}
                      >
                        Session Date
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase text-right whitespace-nowrap w-[9%]"
                        style={{ fontWeight: 600 }}
                      >
                        Amount
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[9%]"
                        style={{ fontWeight: 600 }}
                      >
                        Status
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[9%]"
                        style={{ fontWeight: 600 }}
                      >
                        Payment
                      </th>
                      <th
                        className="py-2.5 px-3 text-[11px] text-black tracking-wider uppercase whitespace-nowrap w-[9%]"
                        style={{ fontWeight: 600 }}
                      >
                        Pay Mode
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedBookings.map((booking) => (
                      <OrderTableRow
                        key={booking.id}
                        booking={booking}
                        isExpanded={expandedId === booking.id}
                        onToggle={() =>
                          setExpandedId((prev) =>
                            prev === booking.id ? null : booking.id,
                          )
                        }
                        onStatusChange={handleStatusChange}
                        onOTPVerify={handleOTPVerify}
                        onResendOTP={handleResendOTP}
                        onOpenGateway={(id) => setGatewayBookingId(id)}
                        isNew={newBookingId === booking.id}
                        onGenerateInvoice={handleGenerateInvoice}
                        linkedInvoiceNo={
                          crossView.bookingInvoiceLinks[booking.id] || null
                        }
                        onViewInvoice={handleViewLinkedInvoice}
                        onReschedule={handleReschedule}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card className="rounded-xl border-zinc-200/80">
              <CardContent className="py-16 flex flex-col items-center gap-3 text-center">
                <div className="h-12 w-12 rounded-2xl bg-zinc-100 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-zinc-300" />
                </div>
                <div>
                  <p
                    className="text-[14px] text-zinc-700"
                    style={{ fontWeight: 600 }}
                  >
                    No bookings found
                  </p>
                  <p className="text-[12px] text-zinc-400 mt-1">
                    {searchQuery || activeFiltersCount > 0
                      ? "Try adjusting your search or filters"
                      : "Create your first booking to get started"}
                  </p>
                </div>
                {(searchQuery || activeFiltersCount > 0) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[12px] rounded-lg mt-2"
                    onClick={() => {
                      setStatusFilter("All");
                      setInventoryFilter("All");
                      setPaymentFilter("All");
                      setPayMethodFilter("All");
                      setDateFilter("all");
                      setSearchQuery("");
                      resetPage();
                    }}
                  >
                    Clear all filters
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border border-zinc-200/80 rounded-xl shadow-sm bg-white px-4 py-2.5">
              <p className="text-zinc-400 text-[12px]">
                Page {currentPage} of {totalPages}
              </p>

              {/* Go to page */}
              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem(
                    "goToPage",
                  ) as HTMLInputElement;
                  const val = parseInt(input.value, 10);
                  if (val >= 1 && val <= totalPages) {
                    setCurrentPage(val);
                    input.value = "";
                  } else {
                    toast.error("Invalid page", {
                      description: `Enter a number between 1 and ${totalPages}`,
                    });
                  }
                }}
              >
                <span className="text-zinc-400 text-[12px]">Go to</span>
                <Input
                  name="goToPage"
                  type="number"
                  min={1}
                  max={totalPages}
                  placeholder="#"
                  className="h-7 w-12 text-[11px] text-center rounded-lg border-zinc-200 px-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2.5 rounded-lg text-[12px]"
                >
                  Go
                </Button>
              </form>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 rounded-lg"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(
                    (p) =>
                      p === 1 ||
                      p === totalPages ||
                      Math.abs(p - currentPage) <= 1,
                  )
                  .reduce<(number | "ellipsis")[]>((acc, p, idx, arr) => {
                    if (idx > 0 && p - (arr[idx - 1] as number) > 1) {
                      acc.push("ellipsis");
                    }
                    acc.push(p);
                    return acc;
                  }, [])
                  .map((item, idx) =>
                    item === "ellipsis" ? (
                      <span
                        key={`e-${idx}`}
                        className="text-[11px] text-zinc-300 px-1"
                      >
                        ...
                      </span>
                    ) : (
                      <Button
                        key={item}
                        variant={currentPage === item ? "default" : "outline"}
                        size="sm"
                        className={cn(
                          "h-7 w-7 p-0 rounded-lg text-[12px]",
                          currentPage === item &&
                            "bg-[#007FFF] hover:bg-[#0066CC]",
                        )}
                        onClick={() => setCurrentPage(item as number)}
                      >
                        {item}
                      </Button>
                    ),
                  )}
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 w-7 p-0 rounded-lg"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Calendar View */
        <BookingCalendarView
          bookings={filteredBookings}
          onViewBooking={(id) => {
            setViewMode("table");
            setExpandedId(id);
            const idx = filteredBookings.findIndex((b) => b.id === id);
            if (idx >= 0) {
              setCurrentPage(Math.floor(idx / ITEMS_PER_PAGE) + 1);
            }
          }}
        />
      )}

      {/* Bottom Status Bar */}
      <Card className="rounded-xl border-zinc-200/80">
        <CardContent className="py-2.5 px-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-500" />
            <span className="text-[11px] text-zinc-500">In Progress:</span>
            <span
              className="text-[11px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {kpis.inProgress}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            <span className="text-[11px] text-zinc-500">Confirmed:</span>
            <span
              className="text-[11px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {statusCounts["Confirmed"] || 0}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-[11px] text-zinc-500">Pending:</span>
            <span
              className="text-[11px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {kpis.pending}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] text-zinc-500">Completed:</span>
            <span
              className="text-[11px] text-zinc-800"
              style={{ fontWeight: 600 }}
            >
              {kpis.completed}
            </span>
          </div>
          <div className="flex-1" />
          <div className="flex items-center gap-1.5">
            <IndianRupee className="h-3 w-3 text-zinc-400" />
            <span className="text-[11px] text-zinc-500">Collected:</span>
            <span
              className="text-[11px] text-[#007FFF]"
              style={{ fontWeight: 600 }}
            >
              ₹{(kpis.totalRevenue / 100000).toFixed(1)}L
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Payment Gateway Modal */}
      <PaymentGatewayModal
        open={gatewayBookingId !== null}
        onOpenChange={(open) => {
          if (!open) setGatewayBookingId(null);
        }}
        booking={gatewayBooking}
        onPaymentComplete={handleGatewayPaymentComplete}
      />
    </div>
  );
}
