"use client";
/**
 * hooks/useSubscriptionGuard.ts
 *
 * Runs on every workspace page mount to check live subscription status
 * and sync it into the NextAuth JWT.
 *
 * WHY THIS IS NEEDED:
 * The middleware reads `hasActiveSubscription` from the JWT which is set at
 * login time. If the trial expires 15 days later, the user is still logged in
 * with a stale JWT that says hasActiveSubscription=true. The middleware will
 * keep letting them through until the JWT is updated.
 *
 * This hook bridges that gap by:
 *   1. Calling /api/accounts/subscription-details/ on every page mount
 *   2. If is_active=false → updateSession({ subscriptionExpired: true }) + redirect
 *   3. If is_active=true  → does nothing (one lightweight API call, no side effects)
 *
 * The `didCheck` ref prevents double-firing within the same render cycle
 * (React StrictMode double-invocation) but resets on every page mount,
 * so refresh always triggers a fresh check.
 *
 * Usage: Call this hook in SocialMediaSidebar (renders on every workspace page).
 */

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getAuthToken } from "@/lib/api/config";

// Route to redirect to based on account type role
function pricingRouteForRole(role: string): string {
  const r = (role || "").toLowerCase();
  if (r.includes("cast") || r.includes("crew")) return "/pricing/crew";
  if (r.includes("rental"))                      return "/pricing/rental";
  return "/pricing/marketing";
}

export function useSubscriptionGuard() {
  const { data: session, update: updateSession } = useSession();
  const router   = useRouter();
  const didCheck = useRef(false);

  useEffect(() => {
    // Only run for authenticated users
    if (!session?.user) return;

    // Prevent double-fire within the same render cycle (React StrictMode etc.)
    // but DO re-run on every page mount so refresh always triggers the check.
    if (didCheck.current) return;
    didCheck.current = true;

    const check = async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/accounts/subscription-details/`,
          {
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            cache: "no-store",   // always fetch fresh — never serve a cached response
          },
        );

        if (!res.ok) return;

        const data = await res.json();
        const sub  = data?.data?.subscription;
        if (!sub) return;

        if (sub.is_active === false) {
          console.log("🔒 useSubscriptionGuard: subscription inactive — updating JWT and redirecting");

          // 1. Update JWT so middleware gates correctly on subsequent requests
          await updateSession({ subscriptionExpired: true });

          // 2. Redirect immediately — don't wait for middleware revalidation
          const role = (session.user as any)?.role ?? "";
          router.replace(pricingRouteForRole(role));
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