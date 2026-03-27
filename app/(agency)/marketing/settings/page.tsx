export const dynamic = 'force-dynamic';

"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";
import { getAuthToken } from "@/lib/api/config";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

// ── Helpers ───────────────────────────────────────────────────────────────────

async function isProfileFilledOut(): Promise<boolean> {
  try {
    const res = await fetch("/api/accounts/user-account/", {
      method:      "GET",
      credentials: "include",
      cache:       "no-store",
    });
    if (!res.ok) return false;
    const json = await res.json();
    const d    = json?.data;
    if (!d) return false;
    const hasName    = !!(d.registered_name?.trim() || d.brand_name?.trim());
    const hasCity    = !!d.city?.trim();
    const hasContact = !!(
      d.contact_person_email?.trim() ||
      d.contact_person_phone?.trim() ||
      d.user?.email?.trim()
    );
    return hasName && hasCity && hasContact;
  } catch {
    return false;
  }
}

/**
 * Check live subscription status from the backend.
 *
 * Returns { isActive, trialExpired }.
 * This is called once per SettingsPage visit to keep the JWT in sync
 * even after the JWT-cached value has become stale (e.g. trial expires
 * 15 days after login without the user re-logging in).
 */
async function fetchSubscriptionStatus(
  token: string,
): Promise<{ isActive: boolean; trialExpired: boolean }> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_DJANGO_BASE_URL}/api/accounts/subscription-details/`,
      {
        method:  "GET",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        cache:   "no-store",
      },
    );
    if (!res.ok) return { isActive: true, trialExpired: false }; // fail-open
    const data = await res.json();
    const sub  = data?.data?.subscription;
    return {
      isActive:     sub?.is_active === true,
      trialExpired: sub?.trial_expired === true,
    };
  } catch {
    // Network error — fail-open so the settings page still renders
    return { isActive: true, trialExpired: false };
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const router       = useRouter();
  const isInitial    = searchParams.get("initial") === "true";
  const nextRoute    = searchParams.get("next");
  const fromPayment  = searchParams.get("from") === "payment";

  const { data: session, status, update: updateSession } = useSession();
  const { name, email, role } = useResolvedUser();

  const [tokenSynced,        setTokenSynced]        = useState(false);
  const [shouldShowSettings, setShouldShowSettings] = useState<boolean | null>(null);
  const routingCheckDone = useRef(false);

  // ── Step 1: Sync NextAuth token → localStorage ───────────────────────────
  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { setTokenSynced(true); return; }
    if (status === "authenticated" && session) {
      const token = (session as any).accessToken;
      if (token) localStorage.setItem("cineartery_auth_token", token);
      setTokenSynced(true);
    }
  }, [session, status]);

  // ── Step 2: Routing + subscription check ────────────────────────────────
  useEffect(() => {
    if (!tokenSynced || status !== "authenticated" || !session) return;
    if (routingCheckDone.current) return;

    if (!isInitial) {
      routingCheckDone.current = true;
      setShouldShowSettings(true);
      return;
    }

    routingCheckDone.current = true;

    const runRoutingCheck = async () => {
      try {
        const token = await getAuthToken();
        if (!token) { setShouldShowSettings(true); return; }

        // ── Live subscription check ────────────────────────────────────
        // This keeps the JWT in sync after trial expiry.
        // Even if the JWT says hasActiveSubscription=true (stale from
        // login 15 days ago), we check the real status here and update
        // the session token so middleware will gate correctly next request.
        const { isActive, trialExpired } = await fetchSubscriptionStatus(token);

        if (!isActive) {
          // Trial or subscription expired.
          // 1. Update JWT so the middleware gate fires correctly immediately.
          await updateSession({ subscriptionExpired: true });
          // 2. Route to pricing — user must pay to continue.
          console.log("⏰ Subscription/trial expired — redirecting to pricing");
          setShouldShowSettings(false);
          const accountTypeName = (
            (session as any)?.profile?.account_type?.[0]?.name ?? ""
          ).toLowerCase();
          if (accountTypeName.includes("rental")) {
            router.replace("/pricing/rental");
          } else if (accountTypeName.includes("cast") || accountTypeName.includes("crew")) {
            router.replace("/pricing/crew");
          } else {
            router.replace("/pricing/marketing");
          }
          return;
        }

        // ── Active subscription — normal routing logic ─────────────────
        const response     = await userProfileAPI.getProfile(token);
        const profile      = response?.data;
        const services     = profile?.account_service ?? [];
        const hasActiveSub = (session as any)?.user?.hasActiveSubscription === true;

        if (services.length === 0) {
          setShouldShowSettings(true);
          return;
        }

        if (!fromPayment && !hasActiveSub) {
          setShouldShowSettings(false);
          const accountTypeName = (profile?.account_type?.[0]?.name ?? "").toLowerCase();
          if (accountTypeName.includes("rental")) {
            router.replace("/pricing/rental");
          } else if (accountTypeName.includes("cast") || accountTypeName.includes("crew")) {
            router.replace("/pricing/crew");
          } else {
            router.replace("/pricing/marketing");
          }
          return;
        }

        if (fromPayment) {
          setShouldShowSettings(true);
          return;
        }

        const profileFilled = await isProfileFilledOut();
        if (!profileFilled) {
          setShouldShowSettings(true);
          return;
        }

        setShouldShowSettings(false);
        await new Promise((r) => setTimeout(r, 50));

        if (nextRoute) { router.replace(nextRoute); return; }

        const routes = getInventoryRoutesForServices(services);
        if (routes.length > 0) { router.replace(routes[0].href); return; }
        router.replace("/marketing/newspaper");
      } catch (err) {
        console.error("Settings routing check error:", err);
        setShouldShowSettings(true);
      }
    };

    runRoutingCheck();
  }, [tokenSynced, status, session, isInitial, fromPayment, nextRoute, router, updateSession]);

  // ── Complete handler ─────────────────────────────────────────────────────
  const handleProfileComplete = async () => {
    if (nextRoute) { window.location.href = nextRoute; return; }
    try {
      const token = await getAuthToken();
      if (token) {
        const response = await userProfileAPI.getProfile(token);
        const services = response?.data?.account_service;
        if (services?.length) {
          const routes = getInventoryRoutesForServices(services);
          if (routes.length > 0) { window.location.href = routes[0].href; return; }
        }
      }
    } catch (err) {
      console.error("Could not fetch services for redirect:", err);
    }
    window.location.href = "/marketing/newspaper";
  };

  // ── Loading states ───────────────────────────────────────────────────────
  if (status === "loading" || !tokenSynced || shouldShowSettings === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900" />
      </div>
    );
  }

  if (!shouldShowSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900" />
      </div>
    );
  }

  return (
    <>
      <AgencyTopBar
        userName={name}
        userEmail={email}
        userRole={role}
        accountType={role}
      />
      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
        <div className="p-4 md:p-6">
          <ProfileSettings
            isInitialSetup={isInitial}
            onComplete={handleProfileComplete}
          />
        </div>
      </main>
    </>
  );
}