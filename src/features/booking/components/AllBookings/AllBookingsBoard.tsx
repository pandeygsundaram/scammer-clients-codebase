"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Plus, AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import {
  useProducerOrderListQuery,
  useJobsListQuery,
} from "../../lib/api/queries";
import type { Booking, BookingFilters } from "../../lib/utils/types";
import {
  CATEGORY_LABEL,
  CATEGORY_RESOURCE_TYPES,
  CATEGORY_SUBTITLE,
  type BookingCategory,
} from "../../lib/roles";
import { BookingStatCards } from "./BookingStatCards";
import {
  BookingsToolbar,
  type StatusFilter,
  type SortKey,
  type TypeFilter,
  type PayModeFilter,
  type DateFilter,
} from "./BookingsToolbar";
import { OrdersTable } from "./OrdersTable";
import { BookingCreateDialog } from "../create/BookingCreateDialog";
import { paymentCategory, type PaymentFilter } from "./expanded/paymentState";

// UI sort keys -> the orders API `sort` values (swagger).
const SORT_TO_BE: Record<SortKey, string> = {
  date_desc: "newest",
  date_asc: "oldest",
  amount_desc: "amount_high",
  amount_asc: "amount_low",
};

// Orders API page size (GET /api/ad-order/order/). Used only for the "of N"
// page count; Prev/Next themselves are driven by the server next/prev flags.
const PAGE_SIZE = 10;

// UI payment buckets -> BE `payment_status` enum where one exists. partial /
// overdue have no server equivalent, so they remain client-side only.
function paymentFilterToBe(f: PaymentFilter): string | undefined {
  if (f === "paid") return "paid";
  if (f === "unpaid") return "pending";
  if (f === "refunded") return "refunded";
  return undefined;
}

/** Whether a booking's start date falls within the selected date window. */
function matchesDate(b: Booking, filter: DateFilter): boolean {
  if (filter === "all" || !b.start_date) return true;
  const d = new Date(b.start_date);
  if (Number.isNaN(d.getTime())) return true;
  const now = new Date();
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const today = startOfDay(now);
  const day = startOfDay(d);
  if (filter === "today") return day.getTime() === today.getTime();
  if (filter === "this_week") {
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    return day >= weekStart;
  }
  if (filter === "this_month") return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (filter === "last_30_days") {
    const ago = new Date(today);
    ago.setDate(today.getDate() - 30);
    return day >= ago;
  }
  return true;
}

/**
 * The Producer's Orders & Bookings dashboard. Drives every topnav category:
 * `all` shows everything, while `cast-crew` / `rental` / `market` filter the
 * list (and its status chips) to that category's resource types. The KPI cards
 * stay project-wide on every tab. The PROJECT column is hidden because the
 * producer is already scoped to a project.
 */
export function AllBookingsBoard({
  category = "all",
  variant = "producer",
}: {
  category?: BookingCategory;
  /** "producer" = my project's orders; "jobs" = a non-producer's fulfilled
   *  bookings across projects (agency-order endpoint, Project column shown). */
  variant?: "producer" | "jobs";
}) {
  const isJobs = variant === "jobs";
  const movieId = useSelectedMovieId();
  const projectId = movieId || "demo-project";

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [payModeFilter, setPayModeFilter] = useState<PayModeFilter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [sort, setSort] = useState<SortKey>("date_desc");
  const [formOpen, setFormOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Debounced, min-3-char search sent to the BE (?search=). Below 3 chars we
  // send nothing, so typing one or two letters never hits the server. The
  // debounce collapses a burst of keystrokes into a single request.
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);
  const serverSearch =
    debouncedSearch.trim().length >= 3 ? debouncedSearch.trim() : undefined;

  // Reset to the first page whenever anything that changes the result set
  // changes - otherwise a stale page number could request a page past the end
  // of the new (smaller) set and land on an empty screen.
  useEffect(() => {
    setPage(1);
  }, [
    paymentFilter,
    payModeFilter,
    dateFilter,
    sort,
    category,
    serverSearch,
    statusFilter,
    typeFilter,
    isJobs,
  ]);

  // Server-side filters per the orders API swagger (payment_status,
  // payment_method, date_filter, sort, page). Status chips, type, search and
  // the partial/overdue payment buckets have no BE param, so they stay
  // client-side (they refine the current page).
  const serverFilters: BookingFilters = useMemo(
    () => ({
      payment_status: paymentFilter !== "all" ? paymentFilterToBe(paymentFilter) : undefined,
      payment_method:
        payModeFilter !== "all" ? (payModeFilter === "cash" ? "offline" : "online") : undefined,
      date_filter: dateFilter !== "all" ? dateFilter : undefined,
      sort: SORT_TO_BE[sort],
      search: serverSearch,
      page,
    }),
    [paymentFilter, payModeFilter, dateFilter, sort, serverSearch, page]
  );
  // Producer -> project orders; jobs -> agency-order list (project-agnostic).
  // Both keep pagination metadata so the footer can page through all records.
  const { data: producerOrders } = useProducerOrderListQuery(
    isJobs ? "" : projectId,
    serverFilters
  );
  const { data: jobsOrders } = useJobsListQuery(serverFilters, isJobs);
  const activeList = isJobs ? jobsOrders : producerOrders;
  const bookings = useMemo(() => activeList?.bookings ?? [], [activeList]);

  // Server pagination footer state. The BE page size is 10; `nextPage`/`prevPage`
  // come straight from the response so Prev/Next reflect the server truth even
  // if the size ever changes.
  const pagination = activeList?.pagination;
  const totalCount = pagination?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const hasPrev = page > 1;
  const hasNext = pagination?.nextPage != null;

  // Bookings within the active category (drives the list + status chip counts).
  const categoryBookings = useMemo(() => {
    const types = CATEGORY_RESOURCE_TYPES[category];
    return types ? bookings.filter((b) => types.includes(b.type)) : bookings;
  }, [bookings, category]);

  // Search is server-side now (see `serverSearch` -> `?search=`), so it is not
  // re-applied here; the rest stay client-side (no BE param).
  const filtered = useMemo(() => {
    return categoryBookings
      .filter((b) => (statusFilter === "all" ? true : b.status === statusFilter))
      .filter((b) => (paymentFilter === "all" ? true : paymentCategory(b) === paymentFilter))
      .filter((b) => (typeFilter === "all" ? true : b.type === typeFilter))
      .filter((b) => (payModeFilter === "all" ? true : b.pay_mode === payModeFilter))
      .filter((b) => matchesDate(b, dateFilter));
  }, [categoryBookings, statusFilter, paymentFilter, typeFilter, payModeFilter, dateFilter]);

  const sorted = useMemo(() => {
    const rows = [...filtered];
    const dateVal = (b: Booking) => b.start_date || "";
    rows.sort((a, b) => {
      switch (sort) {
        case "date_asc":
          return dateVal(a).localeCompare(dateVal(b));
        case "date_desc":
          return dateVal(b).localeCompare(dateVal(a));
        case "amount_asc":
          return (a.amount ?? 0) - (b.amount ?? 0);
        case "amount_desc":
          return (b.amount ?? 0) - (a.amount ?? 0);
        default:
          return 0;
      }
    });
    return rows;
  }, [filtered, sort]);

  const pendingCount = categoryBookings.filter((b) => b.status === "pending").length;
  const isAll = category === "all";

  return (
    <div className="space-y-5 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div>
          <h1 className="text-2xl font-bold text-[#202224]">
            {isJobs || isAll ? "Orders & Bookings" : `${CATEGORY_LABEL[category]} Bookings`}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isJobs
              ? "Bookings assigned to you across all productions - track status, sessions and payments"
              : isAll
                ? "Manage all bookings across agencies, vendors, cast, crew and more - all in one place"
                : CATEGORY_SUBTITLE[category]}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button> */}
          {/* Non-producers don't create bookings - they fulfil them. */}
          {/* {!isJobs && (
            <Button variant="brand" className="gap-2" onClick={() => setFormOpen(true)}>
              <Plus className="h-4 w-4" />
              New Booking
            </Button>
          )} */}
        </div>
      </div>

      {/* KPI cards */}
      <BookingStatCards bookings={bookings} variant={variant} />

      {/* Filters */}
      <BookingsToolbar
        bookings={categoryBookings}
        search={search}
        onSearch={setSearch}
        statusFilter={statusFilter}
        onStatusFilter={setStatusFilter}
        paymentFilter={paymentFilter}
        onPaymentFilter={setPaymentFilter}
        typeFilter={typeFilter}
        onTypeFilter={setTypeFilter}
        payModeFilter={payModeFilter}
        onPayModeFilter={setPayModeFilter}
        dateFilter={dateFilter}
        onDateFilter={setDateFilter}
        sort={sort}
        onSort={setSort}
        showTypeFilter={!isJobs}
      />

      {/* Result summary */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Showing <span className="font-semibold text-gray-700">{filtered.length}</span> of{" "}
          <span className="font-semibold text-gray-700">{categoryBookings.length}</span> bookings
        </p>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-600">
            <AlertCircle className="h-3.5 w-3.5" />
            {pendingCount} pending approval
          </span>
        )}
      </div>

      {/* Table - Jobs (non-producer) view shows the Project column. */}
      <OrdersTable
        bookings={sorted}
        showProject={isJobs}
        variant={variant}
        onNewBooking={isJobs ? undefined : () => setFormOpen(true)}
      />

      {/* Server pagination - only when there is more than one page of records. */}
      {totalCount > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages}
            <span className="mx-1.5 text-gray-300">|</span>
            {totalCount} orders
          </p>
          <Pagination className="mx-0 w-auto justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  role="button"
                  tabIndex={hasPrev ? 0 : -1}
                  aria-disabled={!hasPrev}
                  className={
                    hasPrev
                      ? "cursor-pointer"
                      : "pointer-events-none opacity-50"
                  }
                  onClick={() => hasPrev && setPage((p) => Math.max(1, p - 1))}
                />
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  role="button"
                  tabIndex={hasNext ? 0 : -1}
                  aria-disabled={!hasNext}
                  className={
                    hasNext
                      ? "cursor-pointer"
                      : "pointer-events-none opacity-50"
                  }
                  onClick={() => hasNext && setPage((p) => p + 1)}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}

      {!isJobs && (
        <BookingCreateDialog
          open={formOpen}
          onOpenChange={setFormOpen}
          category={category}
          projectId={projectId}
        />
      )}
    </div>
  );
}
