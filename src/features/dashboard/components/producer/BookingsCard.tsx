"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CategoryChip,
  SectionCard,
  SectionEmpty,
  StatusPill,
  inrFull,
  type BookingCategory,
  type ProducerBooking,
} from "@/features/dashboard";

type TabKey = "all" | "cast_crew" | "rental";

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "cast_crew", label: "Cast & Crew" },
  { key: "rental", label: "Rental" },
];

const RENTAL_CATEGORIES: BookingCategory[] = [
  "equipment",
  "studio",
  "vehicle",
  "logistics",
];

function matchesTab(booking: ProducerBooking, tab: TabKey): boolean {
  if (tab === "all") return true;
  if (tab === "cast_crew") return booking.category === "talent";
  return RENTAL_CATEGORIES.includes(booking.category);
}

export function BookingsCard({ bookings }: { bookings: ProducerBooking[] }) {
  const [tab, setTab] = React.useState<TabKey>("all");
  const rows = React.useMemo(
    () => (bookings ?? []).filter((booking) => matchesTab(booking, tab)),
    [bookings, tab],
  );

  return (
    <SectionCard
      title="Bookings & Call Sheets"
      headerRight={
        <div className="inline-flex rounded-lg bg-zinc-100 p-0.5" role="group">
          {TABS.map((option) => (
            <button
              key={option.key}
              type="button"
              aria-pressed={tab === option.key}
              onClick={() => setTab(option.key)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                tab === option.key
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-700",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      }
    >
      {rows.length === 0 ? (
        <SectionEmpty
          message={
            bookings?.length
              ? "No bookings in this category."
              : "No bookings yet."
          }
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-zinc-400">
                <th className="pb-2 font-medium">Item</th>
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium">Dates</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((booking) => (
                <tr
                  key={booking.id}
                  className="border-t border-zinc-100 transition-colors hover:bg-zinc-50"
                >
                  <td className="py-3 pr-3">
                    <p className="font-medium text-zinc-900">{booking.item}</p>
                    {booking.subtitle ? (
                      <p className="mt-0.5 text-xs text-zinc-500">
                        {booking.subtitle}
                      </p>
                    ) : null}
                  </td>
                  <td className="py-3 pr-3">
                    <CategoryChip value={booking.category} />
                  </td>
                  <td className="py-3 pr-3 whitespace-nowrap text-xs text-zinc-600">
                    {booking.date_label || "-"}
                  </td>
                  <td className="py-3 pr-3">
                    <StatusPill status={booking.status} />
                  </td>
                  <td className="py-3 text-right whitespace-nowrap font-medium text-zinc-900">
                    {inrFull(booking.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Link
        href="/booking"
        className="mt-4 flex items-center justify-center gap-1 rounded-lg border border-zinc-200 py-2 text-sm font-medium text-blue-600 transition-colors hover:bg-blue-50"
      >
        View All Bookings
        <ArrowRight className="h-4 w-4" />
      </Link>
    </SectionCard>
  );
}
