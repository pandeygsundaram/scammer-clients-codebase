"use client";

/**
 * Plan entitlements for the signed-in user.
 *
 * Mirrors the backend's `apps/user_subscriptions/entitlements.py`: features are
 * boolean capabilities keyed by code, limits are numeric caps keyed by name
 * (null / missing means uncapped). The backend enforces these regardless - this
 * is so the UI can disable an action and explain why instead of letting the
 * user fill in a form and get a 400 back.
 */

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import apiClient from "@/lib/api-client";

export type Entitlements = {
  loading: boolean;
  isActive: boolean;
  status: string | null;
  planName: string | null;
  features: string[];
  limits: Record<string, number | null>;
  /** Human labels, for "Apply for Auditions upto 25" style copy. */
  limitLabels: Record<string, string>;
};

const EMPTY: Entitlements = {
  loading: true,
  isActive: false,
  status: null,
  planName: null,
  features: [],
  limits: {},
  limitLabels: {},
};

export function useEntitlements(): Entitlements {
  const { status: sessionStatus } = useSession();
  const [state, setState] = useState<Entitlements>(EMPTY);

  useEffect(() => {
    if (sessionStatus !== "authenticated") return;
    let active = true;

    (async () => {
      try {
        const response = (await apiClient.get("/api/accounts/subscription-details/")) as {
          data?: { subscription?: Record<string, unknown> };
        };
        const sub = response?.data?.subscription ?? {};

        if (!active) return;
        setState({
          loading: false,
          isActive: sub.is_active === true,
          status: (sub.status as string) ?? null,
          planName: ((sub.plan as { name?: string })?.name) ?? null,
          features: (sub.feature_codes as string[]) ?? [],
          limits: (sub.plan_limit_values as Record<string, number | null>) ?? {},
          limitLabels: (sub.plan_limit as Record<string, string>) ?? {},
        });
      } catch {
        // Never block the UI on this: the backend still enforces.
        if (active) setState({ ...EMPTY, loading: false });
      }
    })();

    return () => { active = false; };
  }, [sessionStatus]);

  return state;
}

/** Convenience helpers over a resolved entitlement set. */
export function useEntitlementChecks() {
  const entitlements = useEntitlements();

  const hasFeature = useCallback(
    (code: string) => entitlements.isActive && entitlements.features.includes(code),
    [entitlements],
  );

  /** Numeric cap for `key`, or null when uncapped / unknown. */
  const limitFor = useCallback(
    (key: string) => entitlements.limits[key] ?? null,
    [entitlements],
  );

  /** How many more the user may consume; null when uncapped. */
  const remainingFor = useCallback(
    (key: string, used: number) => {
      const cap = entitlements.limits[key];
      if (cap === null || cap === undefined) return null;
      return Math.max(0, cap - used);
    },
    [entitlements],
  );

  const withinLimit = useCallback(
    (key: string, used: number, requesting = 1) => {
      const cap = entitlements.limits[key];
      if (cap === null || cap === undefined) return true;
      return used + requesting <= cap;
    },
    [entitlements],
  );

  return { ...entitlements, hasFeature, limitFor, remainingFor, withinLimit };
}
