"use client";
/**
 * hooks/useSubscriptionGuard.ts
 *
 * Runs on every workspace page mount to check live subscription status
 * and sync it into the NextAuth JWT.
 */

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api-client";

import { upgradeRouteForRole } from "@/lib/middleware/roleMiddleware";

// Producers land on the per-film purchase page, everyone else on their
// stakeholder's pricing page.
const pricingRouteForRole = upgradeRouteForRole;

export function useSubscriptionGuard() {
  const { data: session, update: updateSession } = useSession();
  const router   = useRouter();
  const didCheck = useRef(false);

  useEffect(() => {
    // Only run for authenticated users
    if (!session?.user) return;

    // Prevent double-fire within the same render cycle
    if (didCheck.current) return;
    didCheck.current = true;

    const check = async () => {
      try {
        // apiClient handles baseURL and token injection automatically
        const response: any = await apiClient.get("/accounts/subscription-details/");
        
        // apiClient unwraps response.data, so response is actually the data object
        const sub = response?.data?.subscription;
        if (!sub) return;

        if (sub.is_active === false) {
          console.log("🔒 useSubscriptionGuard: subscription inactive — updating JWT and redirecting");

          // 1. Update JWT so middleware gates correctly on subsequent requests
          await updateSession({ subscriptionExpired: true });

          // 2. Redirect immediately
          const u = session.user as any;
          router.replace(pricingRouteForRole(u?.role ?? "", u?.stakeholder));
          return;
        }

        console.log(
          "✅ useSubscriptionGuard: subscription active",
          sub.status ?? "(paid)",
          sub.trial_days_left != null ? `— ${sub.trial_days_left} days left` : "",
        );
      } catch (err) {
        // Fail-open: network errors must never lock the user out
        console.warn("useSubscriptionGuard: check failed (fail-open)", err);
      }
    };

    void check();
  }, [session, updateSession, router]);
}
