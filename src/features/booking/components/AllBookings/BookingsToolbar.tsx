"use client";

import { Search, ChevronDown, ArrowUpDown } from "lucide-react";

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
import type { Booking, BookingStatus } from "../../lib/utils/types";
import type { PaymentFilter } from "./expanded/paymentState";

export type StatusFilter = BookingStatus | "all";

export type SortKey = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

export const SORT_LABEL: Record<SortKey, string> = {
  date_desc: "Date (Newest)",
  date_asc: "Date (Oldest)",
  amount_desc: "Amount (High to Low)",
  amount_asc: "Amount (Low to High)",
};

const STATUS_CHIPS: { key: StatusFilter; label: string; dot: string }[] = [
  { key: "all", label: "All", dot: "" },
  { key: "pending", label: "Pending", dot: "bg-amber-500" },
  { key: "confirmed", label: "Confirmed", dot: "bg-blue-500" },
  { key: "in_progress", label: "In Progress", dot: "bg-violet-500" },
  { key: "completed", label: "Completed", dot: "bg-green-500" },
  { key: "cancelled", label: "Cancelled", dot: "bg-red-500" },
];

export type PayModeFilter = "all" | "online" | "cash";
export type DateFilter = "all" | "today" | "this_week" | "this_month" | "last_30_days";
export type TypeFilter = "all" | "cast" | "crew" | "equipment" | "marketing";

const PAYMENT_OPTIONS: { value: PaymentFilter; label: string }[] = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "partial", label: "Partial" },
  { value: "unpaid", label: "Unpaid" },
  { value: "overdue", label: "Overdue" },
  { value: "refunded", label: "Refunded" },
];

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "All Types" },
  { value: "cast", label: "Cast" },
  { value: "crew", label: "Crew" },
  { value: "equipment", label: "Equipment" },
  { value: "marketing", label: "Marketing" },
];

const PAY_MODE_OPTIONS: { value: PayModeFilter; label: string }[] = [
  { value: "all", label: "All Modes" },
  { value: "online", label: "Online" },
  { value: "cash", label: "Cash" },
];

const DATE_OPTIONS: { value: DateFilter; label: string }[] = [
  { value: "all", label: "All Dates" },
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_30_days", label: "Last 30 Days" },
];

export function BookingsToolbar({
  bookings,
  search,
  onSearch,
  statusFilter,
  onStatusFilter,
  paymentFilter,
  onPaymentFilter,
  typeFilter,
  onTypeFilter,
  payModeFilter,
  onPayModeFilter,
  dateFilter,
  onDateFilter,
  sort,
  onSort,
  showTypeFilter = true,
}: {
  bookings: Booking[];
  search: string;
  onSearch: (v: string) => void;
  statusFilter: StatusFilter;
  onStatusFilter: (v: StatusFilter) => void;
  paymentFilter: PaymentFilter;
  onPaymentFilter: (v: PaymentFilter) => void;
  typeFilter: TypeFilter;
  onTypeFilter: (v: TypeFilter) => void;
  payModeFilter: PayModeFilter;
  onPayModeFilter: (v: PayModeFilter) => void;
  dateFilter: DateFilter;
  onDateFilter: (v: DateFilter) => void;
  sort: SortKey;
  onSort: (v: SortKey) => void;
  /** Non-producer Jobs view doesn't need the resource-type filter. */
  showTypeFilter?: boolean;
}) {
  const countFor = (key: StatusFilter) =>
    key === "all" ? bookings.length : bookings.filter((b) => b.status === key).length;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      {/* Search + filter dropdowns */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search by client, project, item, ID..."
            className="h-10 pl-9"
          />
        </div>
        {showTypeFilter && (
          <Select value={typeFilter} onValueChange={(v) => onTypeFilter(v as TypeFilter)}>
            <SelectTrigger className="h-10 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TYPE_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={paymentFilter} onValueChange={(v) => onPaymentFilter(v as PaymentFilter)}>
          <SelectTrigger className="h-10 w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={payModeFilter} onValueChange={(v) => onPayModeFilter(v as PayModeFilter)}>
          <SelectTrigger className="h-10 w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAY_MODE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={dateFilter} onValueChange={(v) => onDateFilter(v as DateFilter)}>
          <SelectTrigger className="h-10 w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATE_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Status chips + sort */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_CHIPS.map((chip) => {
            const active = statusFilter === chip.key;
            const count = countFor(chip.key);
            return (
              <button
                key={chip.key}
                onClick={() => onStatusFilter(chip.key)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-blue-200 bg-blue-50 text-blue-600"
                    : "border-transparent text-gray-600 hover:bg-gray-50"
                }`}
              >
                {chip.dot && <span className={`h-2 w-2 rounded-full ${chip.dot}`} />}
                {chip.label}
                <span
                  className={`inline-flex min-w-[20px] justify-center rounded-md px-1.5 text-xs font-semibold ${
                    active ? "bg-blue-100 text-blue-600" : "bg-gray-100 text-gray-500"
                  }`}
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
              Sort: <span className="text-gray-900">{SORT_LABEL[sort]}</span>
              <ChevronDown className="h-4 w-4 text-gray-400" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
              <DropdownMenuItem
                key={key}
                onClick={() => onSort(key)}
                className={key === sort ? "font-medium text-blue-600" : ""}
              >
                {SORT_LABEL[key]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
