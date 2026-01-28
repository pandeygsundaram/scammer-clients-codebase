// components/radio/CreateAdsTab.tsx - COMPLETE WITH PROFILE INTEGRATION

"use client";

import { useState, useEffect } from "react";
import { AddNewAdFormat } from "./AddNewAdFormat";
import { RecentlyAddedAds } from "./RecentlyAddedAds";
import { radioProfileAPI } from "@/lib/api/PublicationProfiles/radioProfileAPI";
import toast from "react-hot-toast";

export function CreateAdsTab() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  useEffect(() => {
    loadRadioProfile();
  }, []);

  const loadRadioProfile = async () => {
    try {
      setIsLoadingProfile(true);
      const profile = await radioProfileAPI.getProfile();

      if (!profile || !profile.id) {
        console.error("❌ No radio station profile found");
        toast.error("Please setup your radio station profile first");
        return;
      }

      console.log("✅ Radio station profile loaded, media ID:", profile.id);
      setMediaId(profile.id);
    } catch (error) {
      console.error("Error loading radio profile:", error);
      toast.error("Failed to load radio station profile");
    } finally {
      setIsLoadingProfile(false);
    }
  };

  const handleAdFormatCreated = () => {
    console.log("✅ Ad format created, refreshing list");
    setRefreshKey((prev) => prev + 1);
  };

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading station profile...</p>
        </div>
      </div>
    );
  }

  if (!mediaId) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Radio Station Profile Found
          </h3>
          <p className="text-gray-600 mb-4">
            Please complete your radio station profile setup before creating ad
            formats.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
      {/* Left - Create Ad Format Form */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Create Ad Format
        </h3>
        <AddNewAdFormat
          mediaId={mediaId}
          onAdFormatCreated={handleAdFormatCreated}
        />
      </div>

      {/* Right - Recently Added Ads */}
      <div>
        <RecentlyAddedAds mediaId={mediaId} refreshKey={refreshKey} />
      </div>
    </div>
  );
}
