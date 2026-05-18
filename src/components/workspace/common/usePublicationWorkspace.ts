"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { workspaceSettingsAPI } from "@/lib/api/workspaceSettings";
import {
  agencyProfileAPI,
  type LocationItem,
} from "@/lib/api/PublicationProfiles/agencyProfile";
import type { PublicationDetailsData } from "@/components/workspace/newspaper/PublicationDetails";
import type {
  SetupStep,
  WorkspaceMediaType,
} from "./workspaceTypes";
import { emptyPublicationData, isSamePublication } from "./workspaceUtils";



type Args = {
  mediaType?: WorkspaceMediaType;
  syncSessionToken?: boolean;
};

export function usePublicationWorkspace({ mediaType, syncSessionToken = false }: Args) {
  const { data: session, status } = useSession();

  
  const [customAdPricing, setCustomAdPricing] = useState("25");
  const [currentStep, setCurrentStep] = useState<SetupStep>("complete");
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);
  const [publicationData, setPublicationData] =
    useState<PublicationDetailsData>(emptyPublicationData);
  const [states, setStates] = useState<LocationItem[]>([]);
  const [cities, setCities] = useState<LocationItem[]>([]);

  useEffect(() => {
    if (!syncSessionToken || status !== "authenticated" || !session) return;

    const token = (session as any).accessToken;
    if (token) localStorage.setItem("cineartery_auth_token", token);
  }, [session, status, syncSessionToken]);

  const loadLocations = useCallback(async () => {
    try {
      const [statesRes, citiesRes] = await Promise.all([
        agencyProfileAPI.getStates(),
        agencyProfileAPI.getCities(),
      ]);
      setStates(statesRes);
      setCities(citiesRes);
    } catch (error) {
      console.error("Error loading states & cities:", error);
    }
  }, []);

  const loadPublicationProfile = useCallback(async () => {
    try {
      const profile = await agencyProfileAPI.getProfile(mediaType);
      if (!profile?.id) return;

      const firstLanguage = profile.languages?.[0];

      setPublicationData({
        newspaperName: profile.name || "",
        establishedYear: profile.estd_year || "",
        language: firstLanguage?.name || "",
        languageId: firstLanguage?.id || "",
        schedule: profile.schedule || "",
        readership: profile.readership || "",
        circulation: profile.circulation || "",
        description: profile.description || "",
        logo: profile.image || "",
        stateIds: profile.state?.map((s: any) => s.id) || [],
        cityIds: profile.city?.map((c: any) => c.id) || [],
      });
    } catch (error) {
      console.error("Error loading publication profile:", error);
    }
  }, [mediaType]);

  const loadSettings = useCallback(async () => {
    try {
      const settings = await workspaceSettingsAPI.get(mediaType);
      if (settings) setCustomAdPricing(settings.custom_ad_pricing.toString());
    } catch (error) {
      console.error("Error loading workspace settings:", error);
    }
  }, [mediaType]);

  const initializeWorkspace = useCallback(async () => {
    try {
      setIsLoadingSetup(true);
      const publicationProfile = await agencyProfileAPI.getProfile(mediaType);

      if (!publicationProfile?.id || !publicationProfile.name?.trim()) {
        setCurrentStep("publication_profile");
        return;
      }

      await loadPublicationProfile();
      await loadSettings();
      setCurrentStep("complete");
    } catch (error) {
      console.error("Error initializing workspace:", error);
      setCurrentStep("publication_profile");
    } finally {
      setIsLoadingSetup(false);
    }
  }, [loadPublicationProfile, loadSettings, mediaType]);

  useEffect(() => {
    initializeWorkspace();
    loadLocations();
  }, [initializeWorkspace, loadLocations]);

  const handlePricingChange = async (value: string) => {
    setCustomAdPricing(value);
    const numValue = parseFloat(value);
    if (Number.isNaN(numValue) || numValue <= 0) return;

    try {
      await workspaceSettingsAPI.update(numValue, mediaType);
    } catch (error) {
      console.error("Error updating workspace pricing:", error);
    }
  };

  const handlePublicationSave = (details: PublicationDetailsData) => {
    setPublicationData(details);
    setCurrentStep("complete");
  };

  const handlePublicationUpdate = useCallback((details: PublicationDetailsData) => {
    setPublicationData((prev) => (isSamePublication(prev, details) ? prev : details));
  }, []);

  const handleGSTSave = (gstRate: number) => {
    console.log("GST Rate saved:", gstRate);
    toast.success("GST configuration saved successfully");
  };

  const selectedStateNames = states
    .filter((state) => publicationData.stateIds.includes(state.id))
    .map((state) => state.name);

  const selectedCityNames = cities
    .filter((city) => publicationData.cityIds.includes(city.id))
    .map((city) => city.name);

  return {

    customAdPricing,
    handlePricingChange,
    currentStep,
    isLoadingSetup,
    publicationData,
    states,
    cities,
    selectedStateNames,
    selectedCityNames,
    handlePublicationSave,
    handlePublicationUpdate,
    handleGSTSave,
  };
}
