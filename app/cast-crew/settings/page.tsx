"use client";

import { Settings } from "@/components/cast-crew/components/Settings/Settings";
import { userProfileAPI } from "@/lib/api/userProfile";
import { getAuthToken } from "@/lib/api/config";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function CastCrewSettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isInitial = searchParams.get("initial") === "true";
  const { data: session, status } = useSession();

  const [tokenSynced, setTokenSynced] = useState(false);
  // null = still checking, true = show settings, false = redirecting
  const [shouldShowSettings, setShouldShowSettings] = useState<boolean | null>(null);

  // Step 1: Sync NextAuth token → localStorage before Settings component mounts.
  // Settings reads from localStorage via shared/lib/api/client — must be synced first.
  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated") {
      setTokenSynced(true);
      return;
    }

    if (status === "authenticated" && session) {
      const token = (session as any).accessToken;
      if (token) {
        localStorage.setItem("cineartery_auth_token", token);
        console.log("✅ [cast-crew/settings] Auth token synced from session to localStorage");
      }
      setTokenSynced(true);
    }
  }, [session, status]);

  // Step 2: Decide whether to show settings or redirect.
  //
  // NOT ?initial=true → user came here intentionally, always show settings.
  //
  // ?initial=true → three-stage check (same logic as marketing/settings):
  //
  //   Stage 1 — No department set
  //     → onboarding incomplete, show settings
  //
  //   Stage 2 — Has department but NO active subscription
  //     → logged out mid-flow after /onboarding but before paying at /pricing/crew
  //     → redirect back to /pricing/crew
  //
  //   Stage 3 — Has department AND active subscription
  //     → existing cast & crew user re-logging in
  //     → skip settings, go to /cast-crew dashboard
  //
  // Cast & Crew use department (not account_service) as the onboarding
  // completion signal — that's what gets set when they pick their role.
  useEffect(() => {
    if (!tokenSynced || status !== "authenticated") return;

    if (!isInitial) {
      // User navigated here intentionally to edit — always show
      setShouldShowSettings(true);
      return;
    }

    const checkAndRedirect = async () => {
      try {
        const token = await getAuthToken();
        if (!token) {
          setShouldShowSettings(true);
          return;
        }

        const response = await userProfileAPI.getProfile(token);
        const profile = response?.data;

        // Stage 1: No department → onboarding incomplete, show settings
        const hasDepartment = !!(profile?.department?.id);
        if (!hasDepartment) {
          console.log("ℹ️ [cast-crew/settings] No department — showing settings for initial setup");
          setShouldShowSettings(true);
          return;
        }

        // Stage 2: Has department — check subscription (did they pay?)
        const hasActiveSubscription = await userProfileAPI.checkSubscription(token);

        if (!hasActiveSubscription) {
          // Has department but no subscription — logged out before paying at /pricing/crew
          console.log(
            "⚠️ [cast-crew/settings] Has department but no active subscription — redirecting to /pricing/crew"
          );
          router.replace("/pricing/crew");
          return;
        }

        // Stage 3: Has department + active subscription → existing user
        // Skip settings, go straight to cast-crew dashboard
        console.log(
          "✅ [cast-crew/settings] Active subscription confirmed — skipping settings, routing to /cast-crew"
        );
        router.replace("/cast-crew");
      } catch (err) {
        console.error("[cast-crew/settings] Could not check profile/subscription:", err);
        // On any error — show settings as safe fallback
        setShouldShowSettings(true);
      }
    };

    checkAndRedirect();
  }, [tokenSynced, status, isInitial, router]);

  // Show spinner while session loading, token syncing, or check in progress
  if (status === "loading" || !tokenSynced || shouldShowSettings === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900" />
      </div>
    );
  }

  // Mid-redirect — keep spinner to prevent flash of settings page
  if (!shouldShowSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900" />
      </div>
    );
  }

  return <Settings />;
}