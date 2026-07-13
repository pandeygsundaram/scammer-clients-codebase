"use client";

import { useMemo } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import type { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import { cn } from "@/lib/utils";

interface ProfileStrengthCardProps {
  formData: CastProfileFormData | CrewProfileFormData;
  initialProfile?: ApiUserAccountResponse | null;
  /** Optional override - when not supplied, we fall back to the API's
   *  `profile_completion_percentage` then a derived client count. */
  percentageOverride?: number;
  /** Selects the checklist items + header copy. */
  userType?: "cast" | "crew";
}

type ChecklistItem = { label: string; complete: boolean; key: string };

// Shape of the backend `profile_strength` object (see django
// apps/accounts/helpers/profile_stength.py). When present it is the
// authoritative source for the checklist + progress - it already carries
// the correct section list (Professional Experience, Special Skills,
// Languages, Union, Social, Manager, Gallery, Payment) and no Demo Reel,
// so the card mirrors the BE instead of re-deriving a parallel list.
type ApiStrengthItem = {
  name: string;
  status: "COMPLETED" | "ADD";
  percentage: number;
};
type ApiProfileStrength = {
  profile_strength?: string;
  overall_progress?: number;
  items?: ApiStrengthItem[];
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Pick a tier label off the completion percentage so the chip above
// the progress bar gives the user a quick signal.
function getTier(pct: number): { label: string; tone: string } {
  if (pct >= 76)
    return {
      label: "EXPERT",
      tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  if (pct >= 51)
    return {
      label: "ADVANCED",
      tone: "bg-blue-50 text-blue-700 border-blue-200",
    };
  if (pct >= 26)
    return {
      label: "INTERMEDIATE",
      tone: "bg-amber-50 text-amber-700 border-amber-200",
    };
  return {
    label: "BEGINNER",
    tone: "bg-zinc-100 text-zinc-700 border-zinc-200",
  };
}

export default function ProfileStrengthCard({
  formData,
  initialProfile,
  percentageOverride,
  userType = "cast",
}: ProfileStrengthCardProps) {
  // Prefer the backend `profile_strength.items` when present - it is the
  // authoritative section list + completion status (kept in sync with the
  // BE's calculate_*_profile_strength helpers). The local derivation below
  // is only a fallback for the brief window before the API response is in.
  const apiStrength = (initialProfile as any)
    ?.profile_strength as ApiProfileStrength | undefined;
  const apiItems = Array.isArray(apiStrength?.items) ? apiStrength!.items : null;

  // Client-side checklist - each entry is a single boolean derived from
  // the same fields the section completion badges already use, so the
  // strength card stays in sync with what the user sees inline. Items
  // differ by user type to reflect the different sections in each form.
  const checklist: ChecklistItem[] = useMemo(() => {
    if (apiItems && apiItems.length) {
      return apiItems.map((it, i) => ({
        key: it.name ? slugify(it.name) : `strength-item-${i}`,
        label: it.name,
        complete: it.status === "COMPLETED",
      }));
    }

    const fd: any = formData;
    const hasImage =
      !!fd?.image?.toString?.().trim?.() || !!initialProfile?.image;

    if (userType === "crew") {
      return [
        {
          key: "basic-info",
          label: "Basic Info",
          complete:
            !!fd?.user?.full_name?.trim?.() &&
            !!fd?.user?.email?.trim?.() &&
            !!fd?.user?.mobile?.trim?.(),
        },
        {
          key: "skills-equipment",
          label: "Skills & Equipment",
          complete:
            (fd?.software_tools?.length ?? 0) > 0 ||
            (fd?.equipment_list?.length ?? 0) > 0,
        },
        {
          key: "portfolio-samples",
          label: "Portfolio Samples",
          complete: (fd?.gallery?.length ?? 0) > 0,
        },
        {
          key: "project-history",
          label: "Project History",
          complete:
            Number(fd?.projects_completed ?? 0) > 0 ||
            (Array.isArray(fd?.qualification) && fd.qualification.length > 0),
        },
      ];
    }

    // Cast (default)
    const physical = fd?.physical_attribute ?? {};
    return [
      {
        key: "basic-info",
        label: "Basic Info",
        complete:
          !!fd?.user?.full_name?.trim?.() &&
          !!fd?.user?.gender &&
          !!fd?.user?.dob &&
          !!fd?.user?.department &&
          !!fd?.user?.sub_department &&
          !!fd?.state &&
          !!fd?.city?.trim?.() &&
          !!fd?.pincode?.trim?.(),
      },
      {
        key: "physical-attributes",
        label: "Physical Attributes",
        complete:
          !!String(physical?.height ?? "").trim() &&
          !!physical?.body_type &&
          !!physical?.complexion,
      },
      {
        key: "headshots",
        label: "Headshots",
        complete: hasImage,
      },
      {
        key: "filmography",
        label: "Filmography",
        complete: Array.isArray(fd?.qualification)
          ? fd.qualification.length > 0
          : false,
      },
    ];
  }, [apiItems, formData, initialProfile, userType]);

  // Prefer the API's authoritative completion percentage if available;
  // otherwise estimate from the local checklist so the bar still moves
  // while the user fills the form (before the next save).
  const percentage = useMemo(() => {
    if (typeof percentageOverride === "number") return percentageOverride;
    if (typeof apiStrength?.overall_progress === "number")
      return apiStrength.overall_progress;
    const apiPct = (initialProfile as any)?.profile_completion_percentage;
    if (typeof apiPct === "number" && apiPct > 0) return apiPct;
    const done = checklist.filter((item) => item.complete).length;
    return Math.round((done / checklist.length) * 100);
  }, [percentageOverride, apiStrength, initialProfile, checklist]);

  // Item with the `ADD` highlight is the first INCOMPLETE one - gives
  // the user a clear "what to do next" affordance. Cast-only.
  const nextActionKey = checklist.find((item) => !item.complete)?.key;

  const tier = getTier(percentage);
  const isCrew = userType === "crew";

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-5">
        {/* Header - crew title is "Profile Completion" without the
            tier chip; cast keeps "Profile Strength" with the chip. */}
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-zinc-900 tracking-tight">
            {isCrew ? "Profile Completion" : "Profile Strength"}
          </h3>
          {!isCrew && (
            <span
              className={cn(
                "text-[11px] font-bold tracking-wider px-2.5 py-1 rounded-full border",
                tier.tone,
              )}
            >
              {tier.label}
            </span>
          )}
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-zinc-600">
              Overall Progress
            </span>
            <span className="text-lg font-bold text-zinc-900">
              {percentage}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
            <div
              className="h-full bg-[#2D6BE3] rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, percentage))}%`,
              }}
            />
          </div>
        </div>

        {/* Checklist - two variants:
            - cast: empty/filled circles + "ADD" pill on next incomplete
            - crew: leading ✓/○ glyph + bold "Complete"/"Pending" label
                    in green/amber on the right (per design) */}
        <ul className="space-y-3">
          {checklist.map((item) => {
            const isNextAction =
              !item.complete && item.key === nextActionKey;

            if (isCrew) {
              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={cn(
                        "shrink-0 text-base leading-none font-bold",
                        item.complete ? "text-emerald-500" : "text-zinc-300",
                      )}
                      aria-hidden="true"
                    >
                      {item.complete ? "✓" : "○"}
                    </span>
                    <span
                      className={cn(
                        "text-sm font-medium truncate",
                        item.complete ? "text-zinc-900" : "text-zinc-700",
                      )}
                    >
                      {item.label}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      item.complete ? "text-emerald-500" : "text-amber-500",
                    )}
                  >
                    {item.complete ? "Complete" : "Pending"}
                  </span>
                </li>
              );
            }

            // Cast (default) - empty/filled circles + ADD pill
            return (
              <li
                key={item.key}
                className="flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.complete ? (
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                        isNextAction
                          ? "border-[#2D6BE3]"
                          : "border-zinc-300",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "text-sm font-semibold truncate",
                      item.complete ? "text-zinc-900" : "text-zinc-500",
                    )}
                  >
                    {item.label}
                  </span>
                </div>
                {isNextAction && (
                  <span className="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
                    ADD
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
