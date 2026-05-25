import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowUpDown,
  Banknote,
  CalendarDays,
  CreditCard,
  Search,
  X,
} from "lucide-react";
import {
  bookingStatusConfig,
  inventoryTypeConfig,
  paymentStatusConfig,
} from "../config";
import { InventoryType, PaymentMethod } from "../types";
import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";

type ViewToggleAndFiltersProps = {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  resetPage: () => void;
  paymentFilter: PaymentStatus | "All";
  setPaymentFilter: (status: PaymentStatus | "All") => void;
  inventoryFilter: InventoryType | "All";
  setInventoryFilter: (type: InventoryType | "All") => void;
  payMethodFilter: PaymentMethod | "All";
  setPayMethodFilter: (method: PaymentMethod | "All") => void;
  dateFilter: string;
  setDateFilter: (filter: string) => void;
  statusFilter: BookingStatus | "All";
  setStatusFilter: (status: BookingStatus | "All") => void;
  statusCounts: Record<string, number>;
  sortBy: string;
  setSortBy: (sort: string) => void;
};

export const ViewToggleAndFilters = ({
  searchQuery,
  setSearchQuery,
  resetPage,
  paymentFilter,
  setPaymentFilter,
  inventoryFilter,
  setInventoryFilter,
  payMethodFilter,
  setPayMethodFilter,
  dateFilter,
  setDateFilter,
  statusFilter,
  setStatusFilter,
  statusCounts,
  sortBy,
  setSortBy,
}: ViewToggleAndFiltersProps) => {
  return (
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
  );
};
