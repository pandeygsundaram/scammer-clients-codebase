"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";
import { getAuthToken } from "@/lib/api/config";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

async function isProfileFilledOut(): Promise<boolean> {
  try {
    const res = await fetch("/api/accounts/user-account/", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) return false;
    const json = await res.json();
    const d = json?.data;
    if (!d) return false;
    const hasName = !!(d.registered_name?.trim() || d.brand_name?.trim());
    const hasCity = !!d.city?.trim();
    const hasContact = !!(
      d.contact_person_email?.trim() ||
      d.contact_person_phone?.trim() ||
      d.user?.email?.trim()
    );
    const filled = hasName && hasCity && hasContact;
    console.log("🔍 isProfileFilledOut:", {
      registered_name: d.registered_name,
      brand_name: d.brand_name,
      city: d.city,
      contact_person_email: d.contact_person_email,
      contact_person_phone: d.contact_person_phone,
      filled,
    });
    return filled;
  } catch (err) {
    console.error("isProfileFilledOut error:", err);
    return false;
  }
}

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isInitial = searchParams.get("initial") === "true";
  const nextRoute = searchParams.get("next");
  const fromPayment = searchParams.get("from") === "payment";
  const { data: session, status } = useSession();

  // Single source of truth for the top bar — same hook used by all pages
  const { name, email, role } = useResolvedUser();

  const [tokenSynced, setTokenSynced] = useState(false);
  const [shouldShowSettings, setShouldShowSettings] = useState<boolean | null>(null);
  const routingCheckDone = useRef(false);

  // ── Step 1: Sync NextAuth token → localStorage ──────────────────────────────
  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") {
      setTokenSynced(true);
      return;
    }
    if (status === "authenticated" && session) {
      const token = (session as any).accessToken;
      if (token) localStorage.setItem("cineartery_auth_token", token);
      console.log("✅ Auth token synced from session to localStorage");
      setTokenSynced(true);
    }
  }, [session, status]);

  // ── Step 2: Routing logic — runs once only ──────────────────────────────────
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
        if (!token) {
          setShouldShowSettings(true);
          return;
        }

        const response = await userProfileAPI.getProfile(token);
        const profile = response?.data;
        const services = profile?.account_service ?? [];
        const hasActiveSubscription =
          (session as any)?.user?.hasActiveSubscription === true;

        console.log("🔍 [marketing/settings] routing check:", {
          fromPayment,
          servicesCount: services.length,
          hasActiveSubscription,
          accountType: profile?.account_type?.[0]?.name,
        });

        if (services.length === 0) {
          console.log("ℹ️ No services — showing settings");
          setShouldShowSettings(true);
          return;
        }

        if (!fromPayment && !hasActiveSubscription) {
          console.log("⚠️ Has services but no subscription — redirecting to pricing");
          setShouldShowSettings(false);
          const accountTypeName = (
            profile?.account_type?.[0]?.name ?? ""
          ).toLowerCase();
          if (accountTypeName.includes("rental")) {
            router.replace("/pricing/rental");
          } else if (accountTypeName.includes("production")) {
            router.replace("/pricing/crew");
          } else {
            router.replace("/pricing/marketing");
          }
          return;
        }

        if (fromPayment) {
          console.log("💳 fromPayment=true — showing settings for profile completion");
          setShouldShowSettings(true);
          return;
        }

        const profileFilled = await isProfileFilledOut();
        if (!profileFilled) {
          console.log("📝 Profile incomplete — showing settings");
          setShouldShowSettings(true);
          return;
        }

        console.log("✅ Has services + subscription + complete profile — routing to workspace");
        setShouldShowSettings(false);
        await new Promise((r) => setTimeout(r, 50));

        if (nextRoute) {
          router.replace(nextRoute);
          return;
        }
        const routes = getInventoryRoutesForServices(services);
        if (routes.length > 0) {
          console.log("✅ Routing to:", routes[0].href);
          router.replace(routes[0].href);
          return;
        }
        router.replace("/marketing/newspaper");
      } catch (err) {
        console.error("Settings check error:", err);
        setShouldShowSettings(true);
      }
    };

    runRoutingCheck();
  }, [tokenSynced, status, session, isInitial, fromPayment, nextRoute, router]);

  const handleProfileComplete = async () => {
    if (nextRoute) {
      window.location.href = nextRoute;
      return;
    }
    try {
      const token = await getAuthToken();
      if (token) {
        const response = await userProfileAPI.getProfile(token);
        const services = response?.data?.account_service;
        if (services?.length) {
          const routes = getInventoryRoutesForServices(services);
          if (routes.length > 0) {
            window.location.href = routes[0].href;
            return;
          }
        }
      }
    } catch (err) {
      console.error("Could not fetch services for redirect:", err);
    }
    window.location.href = "/marketing/newspaper";
  };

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