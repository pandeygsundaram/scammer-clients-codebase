"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { AlignLeft, LayoutGrid, ClipboardList, Megaphone } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const tabs: { label: string; tab: string; icon: LucideIcon }[] = [
  { label: "All Booking", tab: "all", icon: AlignLeft },
  { label: "Cast & Crew", tab: "cast-crew", icon: LayoutGrid },
  { label: "Rental", tab: "rental", icon: ClipboardList },
  { label: "Market", tab: "market", icon: Megaphone },
];

/**
 * LEFT content of the producer Topbar on the Booking & Call Sheets flow:
 * the booking categories a producer manages - All Booking, Cast & Crew,
 * Rental and Market. The project name + V2 badge are rendered persistently by
 * the Topbar itself, so they stay consistent across navigation.
 */
export function BookingTopbarTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams?.get("tab") ?? "all";

  return (
    <div className="flex items-center gap-1">
      {tabs.map(({ label, tab, icon: Icon }) => {
        const active = current === tab || (tab === "all" && !["cast-crew", "rental", "market"].includes(current));
        return (
          <button
            key={tab}
            onClick={() => router.push(`/booking?tab=${tab}`)}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              active ? "bg-blue-50 text-blue-500" : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
