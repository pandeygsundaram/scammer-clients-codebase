"use client";

import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";

import { useTrialInfo } from "@/hooks/useTrialInfo";
import { useTrialCountdown } from "@/hooks/useTrialCountdown";

const UPGRADE_HREF = "/subscription/upgrade";
const two = (n: number) => n.toString().padStart(2, "0");

/**
 * Trial status pinned to the sidebar bottom. Mirrors the topbar trial chip's
 * modal (live countdown + upgrade CTA) but is ALWAYS visible while in trial.
 * Renders nothing when the user is not in a trial, so the sidebar layout is
 * unaffected otherwise. Meant to sit below the scrollable nav (sticky bottom).
 */
export function SidebarTrialCard({ collapsed }: { collapsed: boolean }) {
  const { inTrial, daysLeft } = useTrialInfo();
  if (!inTrial) return null;
  return <TrialCardInner collapsed={collapsed} daysLeft={daysLeft} />;
}

function TrialCardInner({ collapsed, daysLeft }: { collapsed: boolean; daysLeft: number }) {
  const { d, h, m, s } = useTrialCountdown(daysLeft);

  // Collapsed rail (80px): a compact clock + days-left badge, links to upgrade.
  if (collapsed) {
    return (
      <div className="shrink-0 border-t border-gray-100 p-2">
        <Link
          href={UPGRADE_HREF}
          title={`Trial: ${daysLeft} day${daysLeft === 1 ? "" : "s"} left`}
          className="group relative mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 transition-colors hover:bg-orange-100"
        >
          <Clock className="h-5 w-5 text-orange-600" />
          <span className="absolute -right-1 -top-1 min-w-[18px] rounded-full bg-orange-600 px-1 text-center text-[10px] font-bold leading-[18px] text-white">
            {daysLeft}
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="shrink-0 border-t border-gray-100 p-3">
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-3 text-white shadow-sm">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/20">
            <Clock className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider">Trial Ends Soon</p>
            <p className="truncate text-[11px] text-orange-50">
              {daysLeft} day{daysLeft === 1 ? "" : "s"} left
            </p>
          </div>
        </div>

        {/* Live countdown - runs identically to the topbar modal. */}
        <div className="mt-2.5 grid grid-cols-4 gap-1 text-center">
          {(
            [
              ["Days", d],
              ["Hrs", h],
              ["Min", m],
              ["Sec", s],
            ] as [string, number][]
          ).map(([label, value]) => (
            <div key={label} className="rounded-md bg-white/15 py-1.5">
              <div className="font-mono text-sm font-bold leading-none">{two(value)}</div>
              <div className="mt-1 text-[8px] font-semibold uppercase tracking-wider text-orange-50/80">
                {label}
              </div>
            </div>
          ))}
        </div>

        <Link
          href={UPGRADE_HREF}
          className="mt-2.5 flex items-center justify-center gap-1 rounded-lg bg-white py-1.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-50"
        >
          Subscribe
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
