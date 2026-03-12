// app/onboarding/page.tsx - COMPLETE FIX

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, getSession } from "next-auth/react";
import { ChevronRight, AlertCircle } from "lucide-react";
import {
  accountTypeAPI,
  AccountType,
  getOnboardingRouteForAccountType,
  formatTags,
} from "@/lib/api/accountType";

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Redirect if not authenticated (refetch once to avoid race after login redirect)
  useEffect(() => {
    if (status !== "unauthenticated") return;
    console.log("STATUS", status);
    console.log("SESSION", session);

    const checkAndRedirect = async () => {
      const freshSession = await getSession();
      if (freshSession) return; // Session now present (e.g. after login redirect)
      console.log("❌ User not authenticated, redirecting to login");
      router.replace("/auth/login");
    };

    checkAndRedirect();
  }, [status, router]);

  // FIXED: Only redirect if onboarding is COMPLETED
  useEffect(() => {
    if (status === "authenticated") {
      const onboardingCompleted = sessionStorage.getItem("onboardingCompleted");
      const isNewUser = sessionStorage.getItem("isNewUser");

      console.log("🔍 Onboarding page check:", {
        isNewUser,
        onboardingCompleted,
      });

      // ONLY redirect if onboarding is COMPLETED
      if (onboardingCompleted === "true") {
        console.log(
          "✅ Onboarding already completed, redirecting to marketing",
        );
        router.replace("/marketing");
        return;
      }

      // If new user flag is explicitly false, redirect to marketing
      if (isNewUser === "false") {
        console.log("✅ Not a new user, redirecting to marketing");
        router.replace("/marketing");
        return;
      }

      // Otherwise, stay on onboarding page
      console.log("👤 New user in onboarding flow - staying on page");
    }
  }, [status, router]);

  // Fetch account types from API
  useEffect(() => {
    if (status !== "authenticated") return;

    const fetchAccountTypes = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await accountTypeAPI.getAccountTypes();

        if (response.status_code === 200 && response.data) {
          const activeTypes = response.data
            .filter((type) => type.is_active)
            .sort((a, b) => a.group - b.group);

          setAccountTypes(activeTypes);
          console.log("✅ Account types loaded:", activeTypes.length);
        } else {
          throw new Error(response.message || "Failed to fetch account types");
        }
      } catch (err) {
        console.error("❌ Error fetching account types:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load account types",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccountTypes();
  }, [status]);

  const handleRoleSelect = (accountType: AccountType) => {
    const route = getOnboardingRouteForAccountType(accountType.name);

    sessionStorage.setItem(
      "selectedAccountType",
      JSON.stringify({
        id: accountType.id,
        name: accountType.name,
        description: accountType.description,
      }),
    );

    sessionStorage.setItem("onboardingInProgress", "true");

    console.log(
      "✅ Selected account type:",
      accountType.name,
      "routing to:",
      route,
    );
    router.push(route);
  };

  // Show loading while checking authentication
  if (status === "loading") {
    return (
      <div
        className="min-h-screen flex items-center justify-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url(/after-login/bg.png)" }}
      >
        <div className="bg-white rounded-3xl p-12 shadow-2xl">
          <div className="flex flex-col items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
            <p className="text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  // Don't render if not authenticated
  if (status !== "authenticated") {
    return null;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/after-login/bg.png)" }}
    >
      <div className="w-full max-w-2xl">
        <h1 className="text-white text-2xl font-semibold text-center mb-8">
          Who are you signing up as?
        </h1>

        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading account types...</p>
            </div>
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to Load Account Types
              </h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {!isLoading && !error && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            {accountTypes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {accountTypes.map((accountType) => (
                  <button
                    key={accountType.id}
                    onClick={() => handleRoleSelect(accountType)}
                    onMouseEnter={() => setHoveredRole(accountType.id)}
                    onMouseLeave={() => setHoveredRole(null)}
                    className={`relative flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-200 text-left group ${
                      hoveredRole === accountType.id
                        ? "bg-blue-500 border-blue-500 shadow-lg scale-[1.02]"
                        : "bg-white border-gray-200 hover:border-blue-300 hover:shadow-md"
                    }`}
                  >
                    <div className="flex-1 pr-3">
                      <h3
                        className={`font-semibold mb-1 transition-colors ${
                          hoveredRole === accountType.id
                            ? "text-white"
                            : "text-blue-600"
                        }`}
                      >
                        {accountType.name}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed transition-colors ${
                          hoveredRole === accountType.id
                            ? "text-blue-100"
                            : "text-blue-600"
                        }`}
                      >
                        {formatTags(accountType.tags)}
                      </p>
                    </div>
                    <div
                      className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        hoveredRole === accountType.id
                          ? "bg-white/20"
                          : "bg-blue-50 border border-blue-200"
                      }`}
                    >
                      <ChevronRight
                        className={`w-5 h-5 transition-colors ${
                          hoveredRole === accountType.id
                            ? "text-white"
                            : "text-blue-500"
                        }`}
                      />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600">No account types available</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
