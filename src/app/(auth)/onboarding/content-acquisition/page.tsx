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
import { userProfileAPI } from "@/lib/api/userProfile";

export default function ContentAcquisitionPage() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  const [services, setServices] = useState<AccountService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await accountServicesAPI.getAccountServices(ACCOUNT_TYPE_IDS.CONTENT_ACQUISITION);
        if (response.status_code === 200 && response.data) {
          setServices(response.data.filter((s) => s.is_active));
        } else {
          throw new Error(response.message || "Failed to fetch content acquisition services");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load content acquisition services");
      } finally {
        setIsLoading(false);
      }
    };
    fetchServices();
  }, []);

  const toggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId) ? prev.filter((id) => id !== serviceId) : [...prev, serviceId],
    );
  };

  const handleNext = async () => {
    if (selectedServices.length === 0) return;
    setIsSaving(true);

    try {
      const token = localStorage.getItem("cineartery_auth_token");
      if (!token) throw new Error("No authentication token found");

      await userProfileAPI.updateAccountServices(token, [ACCOUNT_TYPE_IDS.CONTENT_ACQUISITION], selectedServices);

      const updatedProfile = await userProfileAPI.getProfile(token);

      if (updateSession) {
        await updateSession({
          onboardingComplete: true,
          userProfile: updatedProfile.data,
        });
        await new Promise((r) => setTimeout(r, 500));
      }

      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      // Route to marketing as content acquisition uses the same dashboard
      window.location.href = "/marketing/settings?initial=true&next=/marketing/newspaper";
    } catch (err) {
      console.error("❌ Error during onboarding:", err);
      setIsSaving(false);
      setError(err instanceof Error ? err.message : "Failed to complete onboarding. Please try again.");
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/after-login/bg.png)" }}
    >
      <div className="w-full max-w-3xl">
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">Set up your Content Acquisition profile</h1>
          <p className="text-blue-100 text-sm flex items-start gap-2">
            Tell us what you offer so producers can reach you easily. You may update or add more platforms anytime.
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-xs flex-shrink-0 mt-0.5">?</span>
          </p>
        </div>

        {error && !isLoading && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Error</h4>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600">✕</button>
          </div>
        )}

        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
              <p className="text-gray-600">Loading content acquisition services...</p>
            </div>
          </div>
        )}

        {!isLoading && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {services.map((service) => {
                const isSelected = selectedServices.includes(service.id);
                return (
                  <button
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    disabled={isSaving}
                    className={`relative flex items-start justify-between p-5 rounded-2xl border-2 transition-all duration-200 text-left ${
                      isSelected ? "bg-white border-white shadow-xl" : "bg-white/95 border-white/50 hover:border-white hover:shadow-lg"
                    } ${isSaving ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    <div className="flex-1 pr-3">
                      <h3 className="font-semibold text-gray-900 mb-1">{service.name}</h3>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {service.tags.length > 0 ? formatServiceTags(service.tags) : "No additional details"}
                      </p>
                    </div>
                    <div className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
                      isSelected ? "bg-blue-500 border-blue-500" : "bg-white border-gray-300"
                    }`}>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {services.length === 0 && (
              <div className="bg-white rounded-3xl p-12 shadow-2xl text-center">
                <p className="text-gray-600">No content acquisition services available</p>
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
                  <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />Saving...</>
                ) : (
                  <>Complete Profile<ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}