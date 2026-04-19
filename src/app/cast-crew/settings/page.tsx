"use client";

import { Settings } from "@/features/cast-crew/components/Settings/Settings";
import { userProfileAPI } from "@/lib/api/userProfile";
import { getAuthToken } from "@/lib/api/config";
import {  useState, useEffect , Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

function CastCrewSettingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const isInitial = searchParams.get("initial") === "true";
  const fromPayment = searchParams.get("from") === "payment"; // ← ADD THIS
  const { data: session, status } = useSession();

  const [tokenSynced, setTokenSynced] = useState(false);
  const [shouldShowSettings, setShouldShowSettings] = useState<boolean | null>(null);

  // Step 1: Sync NextAuth token → localStorage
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
        console.log("✅ [cast-crew/settings] Auth token synced");
      }
      setTokenSynced(true);
    }
  }, [session, status]);

  // Step 2: Routing logic
  useEffect(() => {
    if (!tokenSynced || status !== "authenticated") return;

    if (!isInitial) {
      // User navigated here intentionally to edit — always show
      setShouldShowSettings(true);
      return;
    }

    const checkAndRedirect = async () => {
      try {
        const response = await userProfileAPI.getProfile();
        const profile = response?.data;


        // Stage 1: No department → onboarding incomplete, show settings
        const hasDepartment = !!(profile?.department?.id);
        if (!hasDepartment) {
          console.log("ℹ️ [cast-crew/settings] No department — showing settings");
          setShouldShowSettings(true);
          return;
        }

        // Stage 2: fromPayment=true → user just paid, JWT subscription
        if (fromPayment) {
          console.log("💳 [cast-crew/settings] fromPayment=true — showing settings for profile completion");
          setShouldShowSettings(true);
          return;
        }

        // Stage 3: Has department — check subscription
        const hasActiveSubscription =
          (session as any)?.user?.hasActiveSubscription === true;

        if (!hasActiveSubscription) {
          console.log("⚠️ [cast-crew/settings] No subscription — redirecting to /pricing/crew");
          setShouldShowSettings(false);
          router.replace("/pricing/crew");
          return;
        }

        // Stage 4: Has department + subscription → existing user, skip settings
        console.log("✅ [cast-crew/settings] Active — routing to /cast-crew");
        setShouldShowSettings(false);
        router.replace("/cast-crew");
      } catch (err) {
        console.error("[cast-crew/settings] Error:", err);
        setShouldShowSettings(true);
      }
    };

    checkAndRedirect();
  }, [tokenSynced, status, session, isInitial, fromPayment, router]);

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

  return <Settings />;
}


export default function SuspenseWrapper(props: any) {
  return (
    <Suspense fallback={null}>
      <CastCrewSettingsPage {...props} />
    </Suspense>
  );
}
