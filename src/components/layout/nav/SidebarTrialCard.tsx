"use client";

import Link from "next/link";
import { Clock, ArrowRight, Sparkles, RefreshCw, Settings2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useSession } from "next-auth/react";

import { useTrialInfo } from "@/hooks/useTrialInfo";
import { useTrialCountdown } from "@/hooks/useTrialCountdown";
import { upgradeRouteForRole } from "@/lib/middleware/roleMiddleware";

const two = (n: number) => n.toString().padStart(2, "0");

/**
 * One subscription card - the existing orange design - shared by every role's
 * sidebar (all roles render the unified nav Sidebar -> SidebarShell -> here).
 * The visual is the same for every state; only the content changes:
 *
 *   trial active   -> live countdown, "Upgrade"
 *   paid & active  -> "Manage Plan"
 *   trial/plan over -> "Renew"
 *   new / none      -> "Subscribe"
 *
 * The destination is role-aware (producers per film, everyone else per plan).
 */
interface CardModel {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  cta: string;
  showCountdown: boolean;
}

function useUpgradeHref() {
  const { data: session } = useSession();
  const user = session?.user as { role?: string; stakeholder?: string } | undefined;
  return upgradeRouteForRole(user?.role ?? "", user?.stakeholder);
}

function resolveCard(params: {
  inTrial: boolean;
  isPaidActive: boolean;
  status: string;
  daysLeft: number;
}): CardModel {
  const { inTrial, isPaidActive, status, daysLeft } = params;

  if (inTrial) {
    return {
      icon: Clock,
      title: "Trial Ends Soon",
      subtitle: `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`,
      cta: "Upgrade",
      showCountdown: true,
    };
  }
  if (isPaidActive) {
    return {
      icon: Settings2,
      title: "CineArtery Pro",
      subtitle: "You're on a paid plan",
      cta: "Manage Plan",
      showCountdown: false,
    };
  }
  if (status === "TRIAL_EXPIRED" || status === "EXPIRED" || status === "CANCELLED") {
    return {
      icon: RefreshCw,
      title: status === "TRIAL_EXPIRED" ? "Trial Ended" : "Plan Expired",
      subtitle: "Subscribe to keep access",
      cta: "Renew",
      showCountdown: false,
    };
  }
  return {
    icon: Sparkles,
    title: "CineArtery",
    subtitle: "Get access to all features",
    cta: "Subscribe",
    showCountdown: false,
  };
}

export function SidebarTrialCard({ collapsed }: { collapsed: boolean }) {
  const { inTrial, daysLeft, isPaidActive, status, loading } = useTrialInfo();
  const href = useUpgradeHref();

  // Don't flash the wrong content before the state is known.
  if (loading) return null;

  const card = resolveCard({ inTrial, isPaidActive, status, daysLeft });
  const Icon = card.icon;

  // Collapsed rail (80px): a single orange icon linking to the same place.
  if (collapsed) {
    return (
      <div className="shrink-0 border-t border-gray-100 p-2">
        <Link
          href={href}
          title={card.cta}
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-orange-100 bg-orange-50 text-orange-600 transition-colors hover:bg-orange-100"
        >
          <Icon className="h-5 w-5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="shrink-0 border-t border-gray-100 p-3">
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-3 text-white shadow-sm">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/20">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider">{card.title}</p>
            <p className="truncate text-[11px] text-orange-50">{card.subtitle}</p>
          </div>
        </div>

        {card.showCountdown && <TrialCountdown daysLeft={daysLeft} />}

        <Link
          href={href}
          className="mt-2.5 flex items-center justify-center gap-1 rounded-lg bg-white py-1.5 text-xs font-semibold text-orange-700 transition-colors hover:bg-orange-50"
        >
          {card.cta}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

/** Live DD:HH:MM:SS grid, only rendered for the trial state. */
function TrialCountdown({ daysLeft }: { daysLeft: number }) {
  const { d, h, m, s } = useTrialCountdown(daysLeft);
  return (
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
          <div className="mt-1 text-[8px] font-semibold uppercase tracking-wider text-white/80">
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}
