"use client";

import { IndianRupee, CalendarCheck, AlertCircle, Percent, TrendingUp, TrendingDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { Booking } from "../../lib/utils/types";
import { CATEGORY_RESOURCE_TYPES } from "../../lib/roles";

function inr(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

// Compact Indian currency for KPI headline figures: 840000 -> "₹8.4L".
function inrCompact(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(1).replace(/\.0$/, "")}Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1).replace(/\.0$/, "")}L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(1).replace(/\.0$/, "")}K`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function sumAmount(bookings: Booking[]): number {
  return bookings.reduce((acc, b) => acc + (b.amount ?? 0), 0);
}

interface Delta {
  value: string;
  direction: "up" | "down";
  caption: string;
}

interface StatCard {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClass: string;
  delta?: Delta;
  /** Shown when there's no delta value (defaults to "vs last month"). */
  caption?: string;
}

function StatCardView({ card }: { card: StatCard }) {
  const Icon = card.icon;
  return (
    <div className="flex-1 rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{card.label}</span>
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${card.iconClass}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 text-[26px] font-bold leading-tight text-[#202224]">{card.value}</div>
      <div className="mt-2 flex items-center gap-1.5 text-xs">
        {card.delta ? (
          <>
            <span
              className={`inline-flex items-center gap-0.5 font-semibold ${
                card.delta.direction === "up" ? "text-green-600" : "text-red-500"
              }`}
            >
              {card.delta.direction === "up" ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {card.delta.value}
            </span>
            <span className="text-gray-400">{card.delta.caption}</span>
          </>
        ) : (
          <span className="text-gray-400">{card.caption ?? "vs last month"}</span>
        )}
      </div>
    </div>
  );
}

/**
 * The 5 KPI cards on the Orders & Bookings board. Values are computed from the
 * current bookings, so the empty state naturally shows zeros. The "vs last
 * month" deltas need historical data from the backend - omitted until then.
 */
export function BookingStatCards({
  bookings,
  variant = "producer",
}: {
  bookings: Booking[];
  variant?: "producer" | "jobs";
}) {
  const cards = variant === "jobs" ? jobsCards(bookings) : producerCards(bookings);

  return (
    <div className="flex flex-wrap gap-4">
      {cards.map((card) => (
        <StatCardView key={card.label} card={card} />
      ))}
    </div>
  );
}

function producerCards(bookings: Booking[]): StatCard[] {
  const castCrew = bookings.filter((b) => CATEGORY_RESOURCE_TYPES["cast-crew"]!.includes(b.type));
  const rental = bookings.filter((b) => CATEGORY_RESOURCE_TYPES["rental"]!.includes(b.type));
  const market = bookings.filter((b) => CATEGORY_RESOURCE_TYPES["market"]!.includes(b.type));

  return [
    { label: "Total Spend", value: inr(sumAmount(bookings)), icon: IndianRupee, iconClass: "bg-blue-50 text-blue-500" },
    { label: "Total Bookings", value: String(bookings.length), icon: CalendarCheck, iconClass: "bg-green-50 text-green-500" },
    { label: "Total Cast & Crew", value: inr(sumAmount(castCrew)), icon: AlertCircle, iconClass: "bg-amber-50 text-amber-500" },
    { label: "Total Rental", value: inr(sumAmount(rental)), icon: Percent, iconClass: "bg-violet-50 text-violet-500" },
    { label: "Total Market", value: inr(sumAmount(market)), icon: CalendarCheck, iconClass: "bg-green-50 text-green-500" },
  ];
}

/** Non-producer "Jobs" KPIs: revenue, bookings, pending approval, completion. */
function jobsCards(bookings: Booking[]): StatCard[] {
  const total = bookings.length;
  const pending = bookings.filter((b) => b.status === "pending").length;
  const completed = bookings.filter((b) => b.status === "completed").length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  return [
    { label: "Total Revenue", value: inrCompact(sumAmount(bookings)), icon: IndianRupee, iconClass: "bg-blue-50 text-blue-500" },
    { label: "Total Bookings", value: String(total), icon: CalendarCheck, iconClass: "bg-green-50 text-green-500" },
    { label: "Pending Approval", value: String(pending), icon: AlertCircle, iconClass: "bg-amber-50 text-amber-500", caption: "from yesterday" },
    { label: "Completion Rate", value: `${completionRate}%`, icon: Percent, iconClass: "bg-violet-50 text-violet-500" },
  ];
}
