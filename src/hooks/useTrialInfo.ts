"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

import { producerPlansAPI } from "@/lib/api/produderPlan";

export interface TrialInfo {
  inTrial: boolean;
  daysLeft: number;
}

/**
 * Whether the current user is in an active trial and how many days remain.
 * Shared by the topbar trial chip and the sidebar trial card so both read the
 * same signal. Only TRIAL_ACTIVE counts as "in trial" (not paid ACTIVE users);
 * legacy `in_trial_period` flags are kept as a fallback.
 */
export function useTrialInfo(): TrialInfo {
  const { status: sessionStatus } = useSession();
  const [info, setInfo] = useState<TrialInfo>({ inTrial: false, daysLeft: 0 });

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    let active = true;

    (async () => {
      try {
        const response = await producerPlansAPI.getUserProfile();
        const profile = (response as any)?.data ?? response;
        const sub = profile?.subscription;
        const status: string | undefined = profile?.status ?? sub?.status;
        const inTrial =
          status === "TRIAL_ACTIVE" ||
          status === "TRIAL ACTIVE" ||
          profile?.in_trial_period ||
          profile?.in_trail_period ||
          sub?.in_trial_period ||
          sub?.in_trail_period ||
          false;
        const daysLeft =
          profile?.subscription?.trial_days_left || profile?.trial_days_left || 0;

        if (active) setInfo({ inTrial: !!inTrial, daysLeft });
      } catch (error) {
        console.error("Failed to fetch trial info:", error);
      }
    })();

    return () => {
      active = false;
    };
  }, [sessionStatus]);

  return info;
}
