"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import { producerPlansAPI } from "@/lib/api/produderPlan";

export interface TrialInfo {
  inTrial: boolean;
  daysLeft: number;
  /** Normalized status: NEW / TRIAL_ACTIVE / TRIAL_EXPIRED / ACTIVE / EXPIRED / CANCELLED. */
  status: string;
  /** Paying subscriber on an active plan (not a trial). */
  isPaidActive: boolean;
  /** Still resolving - avoids flashing the wrong card before the fetch lands. */
  loading: boolean;
}

/**
 * Trial / subscription signal shared by the topbar chip and the sidebar card.
 * Only TRIAL_ACTIVE counts as "in trial" (not paid ACTIVE users); legacy
 * `in_trial_period` flags are kept as a fallback.
 */
export function useTrialInfo(): TrialInfo {
  const { status: sessionStatus } = useSession();
  const [info, setInfo] = useState<TrialInfo>({
    inTrial: false,
    daysLeft: 0,
    status: "",
    isPaidActive: false,
    loading: true,
  });

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    let active = true;

    (async () => {
      try {
        const response = await producerPlansAPI.getUserProfile();
        const profile = (response as any)?.data ?? response;
        const sub = profile?.subscription;
        const rawStatus: string | undefined = profile?.status ?? sub?.status;
        const status = String(rawStatus ?? "").toUpperCase().replace(/[\s-]/g, "_");
        const inTrial =
          status === "TRIAL_ACTIVE" ||
          profile?.in_trial_period ||
          profile?.in_trail_period ||
          sub?.in_trial_period ||
          sub?.in_trail_period ||
          false;
        const isPaidActive =
          status === "ACTIVE" || (sub?.is_active === true && !inTrial && status !== "");
        const daysLeft =
          profile?.subscription?.trial_days_left || profile?.trial_days_left || 0;

        if (active) setInfo({ inTrial: !!inTrial, daysLeft, status, isPaidActive: !!isPaidActive, loading: false });
      } catch (error) {
        console.error("Failed to fetch trial info:", error);
        if (active) setInfo((prev) => ({ ...prev, loading: false }));
      }
    })();

    return () => {
      active = false;
    };
  }, [sessionStatus]);

  return info;
}
