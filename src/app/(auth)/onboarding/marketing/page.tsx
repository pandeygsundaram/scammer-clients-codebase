// app/onboarding/marketing/page.tsx
// FIX: Use getInventoryRoutesForServices (from userProfile.ts) to determine
// the ?next= param instead of getWorkspaceRouteForService (from accountServices.ts).
// getWorkspaceRouteForService has no entry for "Print Media" and returns /marketing/agency.
// getInventoryRoutesForServices already correctly maps Print Media → /marketing/agency/newspaper.

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeft, ChevronRight, Check, AlertCircle } from "lucide-react";
import {
  accountServicesAPI,
  AccountService,
  ACCOUNT_TYPE_IDS,
  formatServiceTags,
} from "@/lib/api/accountServices";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";

export default function MarketingServicesPage() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  const [services, setServices] = useState<AccountService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  useEffect(() => {
    const fetchMarketingServices = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await accountServicesAPI.getAccountServices(
          ACCOUNT_TYPE_IDS.MARKETING,
        );

        if (response.status_code === 200 && response.data) {
          const activeServices = response.data.filter(
            (service) => service.is_active,
          );
          setServices(activeServices);
        } else {
          throw new Error(
            response.message || "Failed to fetch marketing services",
          );
        }
      } catch (err) {
        console.error("Error fetching marketing services:", err);
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load marketing services",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchMarketingServices();
  }, []);

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId],
    );
  };

  const handleNext = async () => {
    if (selectedServices.length === 0) return;

    setIsSaving(true);
    const selectedServiceObjs = services.filter((s) =>
      selectedServices.includes(s.id),
    );

    sessionStorage.setItem(
      "selectedMarketingServices",
      JSON.stringify(selectedServiceObjs),
    );

    try {
      const token = localStorage.getItem("cineartery_auth_token");

      if (!token) {
        throw new Error("No authentication token found");
      }

      // 1. Save services to backend
      const response = await userProfileAPI.updateAccountServices(
        token,
        [ACCOUNT_TYPE_IDS.MARKETING],
        selectedServices,
      );
      console.log("✅ Backend response:", response);

      // 2. Fetch updated profile — we use THIS to determine the marketing/agency route
      //    so we're using the exact same data source as the sidebar.
      console.log("🔄 Fetching updated profile...");
      const updatedProfile = await userProfileAPI.getProfile(token);
      console.log("✅ Updated profile:", updatedProfile.data);

      // 3. Determine marketing/agency route from REAL services on the profile
      //    getInventoryRoutesForServices correctly maps:
      //      "Print Media"     → /marketing/agency/newspaper  (first route)
      //      "Broadcast Media" → /marketing/agency/radio       (first route)
      //      "Hoardings"       → /marketing/agency/hoardings
      //      etc.
      const profileServices = updatedProfile.data?.account_service || [];
      const routes = getInventoryRoutesForServices(profileServices);
      
      // Fall back to the selected service objects if profile has no services yet
      const fallbackRoutes = getInventoryRoutesForServices(
        selectedServiceObjs.map(s => ({ id: s.id, name: s.name }))
      );

      const destinationRoute =
        routes[0]?.href ||
        fallbackRoutes[0]?.href ||
        "/marketing/newspaper"; // last resort fallback

      console.log("🎯 Onboarding destination route:", destinationRoute);

      // 4. Update session
      if (updateSession) {
        await updateSession({ ...session, userProfile: updatedProfile.data });
        await new Promise((resolve) => setTimeout(resolve, 500));
      }

      // 5. Mark onboarding as complete
      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      // 6. Go to settings with the correct ?next= param
      //    Settings page Priority 1 will fire → navigates to destinationRoute
      // const targetRoute = `/marketing/settings?initial=true&next=${encodeURIComponent(destinationRoute)}`;
      // console.log("✅ Onboarding → settings:", targetRoute);
      // window.location.href = targetRoute;

      // For marketing, we want to redirect to the pricing page instead of home
      const pricingRoute = `/pricing/marketing`;
      router.push(pricingRoute);

    } catch (error) {
      console.error("❌ Error during onboarding:", error);
      setIsSaving(false);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to complete onboarding",
      );
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/after-login/bg.png)" }}
    >
      <div className="w-full max-w-4xl">
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">
            Choose your Marketing services
          </h1>
          <p className="text-blue-100 text-sm flex items-start gap-2">
            Tell us what you offer so producers can reach you easily. You may
            update or add more platforms anytime.
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-xs shrink-0 mt-0.5">
              ?
            </span>
          </p>
        </div>

        {error && !isLoading && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Error</h4>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 transition-colors">✕</button>
          </div>
        )}

        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading marketing services...</p>
            </div>
          </div>
        )}

        {!isLoading && !error && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {services.map((service) => {
                const isSelected = selectedServices.includes(service.id);
                return (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    disabled={isSaving}
                    className={`relative flex flex-col items-start p-5 rounded-2xl border-2 transition-all duration-200 text-left min-h-30 ${
                      isSelected
                        ? "bg-white border-white shadow-xl"
                        : "bg-white/95 border-white/50 hover:border-white hover:shadow-lg"
                    } ${isSaving ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex items-start justify-between w-full mb-3">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1 text-sm">{service.name}</h3>
                      </div>
                      <div className={`shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-all ml-2 ${
                        isSelected ? "bg-blue-500 border-blue-500" : "bg-white border-gray-300"
                      }`}>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {service.tags.length > 0 ? formatServiceTags(service.tags) : "No additional details"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {services.length === 0 && (
              <div className="bg-white rounded-3xl p-12 shadow-2xl text-center">
                <p className="text-gray-600">No marketing services available</p>
              </div>
            )}

            <div className="flex items-center justify-between">
              <button
                onClick={() => router.back()}
                disabled={isSaving}
                className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={handleNext}
                disabled={selectedServices.length === 0 || isSaving}
                className="px-6 py-2.5 bg-white hover:bg-gray-100 disabled:bg-white/50 disabled:cursor-not-allowed text-blue-600 rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    Complete Setup
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}