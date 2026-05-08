import React, { useState, useMemo } from "react";
import {
  X,
  Search,
  CalendarX,
  ArrowUpDown,
  Download,
  Mic2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Booking,
  BookingStatus,
  PaymentStatus,
  StudioInfo,
  StudioType,
} from "../types/addStudio";
import { typeIcons } from "../config/addStudio";
import { generateMockBookings } from "../utils/addStudio";
import { BookingRow } from "./BookingRow";
import { useViewBookings } from "../api/queries";

// ── Panel Component ────────────────────────────────────────

interface StudioBookingsPanelProps {
  open: boolean;
  onClose: () => void;
  studio: any;
}

export function StudioBookingsPanel({
  open,
  onClose,
  studio,
}: StudioBookingsPanelProps) {
  const { data: viewBookings } = useViewBookings();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<
    "date-asc" | "date-desc" | "amount-desc" | "amount-asc"
  >("date-asc");
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(
    null,
  );

  console.log(viewBookings, "sss");

  // Generate bookings when studio changes
  React.useEffect(() => {
    if (studio) {
      setBookings(generateMockBookings(studio.id));
      setExpandedBookingId(null);
      setSearchQuery("");
      setStatusFilter("all");
    }
  }, [studio?.id]);

  // Stats
  const stats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "In Progress",
    ).length;
    const completed = bookings.filter((b) => b.status === "Completed").length;
    const cancelled = bookings.filter((b) => b.status === "Cancelled").length;
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const revenue = bookings
      .filter((b) => b.status !== "Cancelled")
      .reduce((sum, b) => sum + b.amountNum, 0);
    const completionRate =
      total > 0 ? Math.round(((completed + confirmed) / total) * 100) : 0;

    return {
      total,
      confirmed,
      completed,
      cancelled,
      pending,
      revenue,
      completionRate,
    };
  }, [bookings]);

  // Filtered + sorted bookings
  const filteredBookings = useMemo(() => {
    let result = bookings.filter((b) => {
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      const matchesSearch =
        searchQuery === "" ||
        b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.projectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });

    result.sort((a, b) => {
      switch (sortBy) {
        case "date-asc":
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case "date-desc":
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case "amount-desc":
          return b.amountNum - a.amountNum;
        case "amount-asc":
          return a.amountNum - b.amountNum;
        default:
          return 0;
      }
    });

    return result;
  }, [bookings, statusFilter, searchQuery, sortBy]);

  // Status counts for filter tabs
  const statusCounts = useMemo(
    () => ({
      all: viewBookings?.data?.results?.length,
      Pending: viewBookings?.data?.results.filter(
        ({ payment_status }: { payment_status: string }) =>
          payment_status === "Pending",
      ).length,
      Confirmed: viewBookings?.data?.results.filter(
        ({ payment_status }: { payment_status: string }) =>
          payment_status === "Confirmed",
      ).length,
      "In Progress": viewBookings?.data?.results.filter(
        ({ payment_status }: { payment_status: string }) =>
          payment_status === "In Progress",
      ).length,
      Completed: viewBookings?.data?.results.filter(
        ({ payment_status }: { payment_status: string }) =>
          payment_status === "Completed",
      ).length,
      Cancelled: viewBookings?.data?.results.filter(
        ({ payment_status }: { payment_status: string }) =>
          payment_status === "Cancelled",
      ).length,
    }),
    [viewBookings?.data?.results],
  );

  // Handle booking status change
  const handleBookingStatusChange = (
    id: string,
    status: BookingStatus,
    paymentStatus?: PaymentStatus,
  ) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, status, paymentStatus: paymentStatus ?? b.paymentStatus }
          : b,
      ),
    );
  };

  const TypeIcon = studio
    ? typeIcons[
        studio?.rental_item?.category?.name?.split(" ")?.[0] as StudioType
      ] || Mic2
    : Mic2;

  if (!open || !studio) return null;

  console.log(
    studio,
    studio?.rental_item?.category?.name?.split(" ")?.[0],
    "ss",
  );

  return (
    <div
      className="fixed right-0 top-0 bottom-0 z-[100] w-full max-w-[680px] bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.12)] flex flex-col animate-in slide-in-from-right duration-300"
      style={{ contain: "layout style paint" }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* ─── Header ──────────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Studio Thumbnail */}
            <div className="h-10 w-14 rounded-lg overflow-hidden shrink-0 relative">
              <img
                src={studio?.rental_item?.images?.[0].image}
                alt={studio.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/10" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  className="text-[16px] text-zinc-900"
                  style={{ fontWeight: 600 }}
                >
                  Bookings
                </h2>
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 font-medium bg-[#007FFF]/10 text-[#007FFF] border-[#007FFF]/20"
                >
                  <TypeIcon className="h-2.5 w-2.5 mr-1" />
                  {studio?.rental_item?.category?.name?.split(" ")?.[0]}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[12px] text-zinc-500">
                  {studio?.rental_item?.name}
                </span>
                <span className="text-zinc-300">&middot;</span>
                <span className="text-[11px] text-zinc-400">{studio.id}</span>
              </div>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
          >
            <X className="h-4 w-4 text-zinc-500" />
          </Button>
        </div>
      </div>

      {/* ─── Stats Strip ─────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-3 shrink-0">
        <div className="grid grid-cols-4 gap-3">
          <div className="bg-zinc-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-zinc-400"
              style={{ fontWeight: 500 }}
            >
              Total
            </p>
            <p
              className="text-[18px] text-zinc-800"
              style={{ fontWeight: 700 }}
            >
              {viewBookings?.summary?.all}
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-blue-500"
              style={{ fontWeight: 500 }}
            >
              Active
            </p>
            <p
              className="text-[18px] text-blue-700"
              style={{ fontWeight: 700 }}
            >
              {viewBookings?.summary?.in_progress +
                viewBookings?.summary?.pending}
            </p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-emerald-500"
              style={{ fontWeight: 500 }}
            >
              Revenue
            </p>
            <p
              className="text-[16px] text-emerald-700"
              style={{ fontWeight: 700 }}
            >
              ₹{(stats.revenue / 1000).toFixed(0) || 0}K
            </p>
          </div>
          <div className="bg-violet-50 rounded-lg p-2.5 text-center">
            <p
              className="text-[10px] text-violet-500"
              style={{ fontWeight: 500 }}
            >
              Success
            </p>
            <p
              className="text-[18px] text-violet-700"
              style={{ fontWeight: 700 }}
            >
              {(viewBookings?.summary?.completed / viewBookings?.summary?.all) *
                100}
              %
            </p>
          </div>
        </div>
      </div>

      {/* ─── Filter Bar ──────────────────────────────────── */}
      <div className="border-b border-zinc-200/80 px-5 py-3 space-y-2.5 shrink-0">
        {/* Search + Sort */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              placeholder="Search by client, project, or booking ID..."
              className="h-8 pl-8 text-[12px] rounded-lg"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <Select
            value={sortBy}
            onValueChange={(v) => setSortBy(v as typeof sortBy)}
          >
            <SelectTrigger className="h-8 w-[140px] text-[11px] rounded-lg shrink-0">
              <ArrowUpDown className="h-3 w-3 mr-1 text-zinc-400" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[200]">
              <SelectItem value="date-asc" className="text-[12px]">
                Date (earliest)
              </SelectItem>
              <SelectItem value="date-desc" className="text-[12px]">
                Date (latest)
              </SelectItem>
              <SelectItem value="amount-desc" className="text-[12px]">
                Amount (high)
              </SelectItem>
              <SelectItem value="amount-asc" className="text-[12px]">
                Amount (low)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              "all",
              "Pending",
              "Confirmed",
              "In Progress",
              "Completed",
              "Cancelled",
            ] as const
          ).map((tab) => {
            const count = statusCounts[tab];
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                className={cn(
                  "text-[11px] px-2.5 py-1 rounded-full transition-colors border",
                  isActive
                    ? "bg-[#007FFF] text-white border-[#007FFF]"
                    : "bg-white text-zinc-500 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-700",
                )}
                onClick={() => setStatusFilter(tab)}
              >
                {tab === "all" ? "All" : tab}
                <span
                  className={cn(
                    "ml-1",
                    isActive ? "text-white/70" : "text-zinc-400",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Booking List ────────────────────────────────── */}
      <ScrollArea className="flex-1">
        <div className="px-5 py-3 space-y-2">
          {filteredBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <CalendarX className="h-5 w-5 text-zinc-400" />
              </div>
              <h3
                className="text-[14px] text-zinc-700"
                style={{ fontWeight: 600 }}
              >
                No bookings found
              </h3>
              <p className="text-[12px] text-zinc-400 mt-1 max-w-[240px]">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : `No bookings have been made for ${studio.name} yet`}
              </p>
              {(searchQuery || statusFilter !== "all") && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 h-7 text-[11px]"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                >
                  Clear Filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Results count */}
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] text-zinc-400">
                  {filteredBookings.length} booking
                  {filteredBookings.length !== 1 ? "s" : ""}
                  {statusFilter !== "all" && ` · ${statusFilter}`}
                </span>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 text-[10px] gap-1 text-zinc-400 hover:text-zinc-600 px-2"
                      onClick={() =>
                        toast.info("Export", {
                          description: "CSV export for bookings — coming soon",
                        })
                      }
                    >
                      <Download className="h-3 w-3" />
                      Export
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="text-[11px]">Export bookings as CSV</p>
                  </TooltipContent>
                </Tooltip>
              </div>

              {/* Booking Rows */}
              {filteredBookings.map((booking) => (
                <BookingRow
                  key={booking.id}
                  booking={booking}
                  isExpanded={expandedBookingId === booking.id}
                  onToggle={() =>
                    setExpandedBookingId((prev) =>
                      prev === booking.id ? null : booking.id,
                    )
                  }
                  onStatusChange={handleBookingStatusChange}
                />
              ))}
            </>
          )}
        </div>
      </ScrollArea>

      {/* ─── Bottom Bar ──────────────────────────────────── */}
      <div className="border-t border-zinc-200/80 px-5 py-3 shrink-0 bg-zinc-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-500 mr-1" />
              Pending:{" "}
              <span className="font-medium text-zinc-600">{stats.pending}</span>
            </span>
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-blue-500 mr-1" />
              Confirmed:{" "}
              <span className="font-medium text-zinc-600">
                {stats.confirmed}
              </span>
            </span>
            <span>
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 mr-1" />
              Completed:{" "}
              <span className="font-medium text-zinc-600">
                {stats.completed}
              </span>
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-[11px] gap-1.5"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
