/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// app/(marketing)/newspaper/page.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import {
  Settings,
  Eye,
  Layers,
  Tag,
  DollarSign,
  Info,
  Newspaper,
  Users,
  Calendar,
  Languages,
  MapPin,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import AdFormatList from "@/components/workspace/ad-formats/AdFormatList";
import AdFormatForm from "@/components/workspace/ad-formats/AdFormatForm";
import PositionsSection from "@/components/workspace/positions/PositionsSection";
import { workspaceSettingsAPI } from "@/lib/api/workspaceSettings";
import PricingRulesSection from "@/components/workspace/pricing-rules/PricingRulesSection";
import ListOfAdsSection from "@/components/workspace/list-of-ads/ListOfAdsSection";
import LivePreviewSection from "@/components/workspace/live-preview/LivePreviewSection";
import { GSTConfiguration } from "@/components/workspace/newspaper/GSTConfiguration";
import {
  PublicationDetails,
  PublicationDetailsData,
} from "@/components/workspace/newspaper/PublicationDetails";
import { agencyProfileAPI, LocationItem } from "@/lib/api/PublicationProfiles/agencyProfile";
import toast from "react-hot-toast";
import { AdFormat } from "@/lib/api/adFormats";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

type MainTabType = "List of Ads" | "Profile Setting";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Slab";
type ListOfAdsSubTab = "List of Ads" | "Manage Settings" | "Live Preview";
type SetupStep = "publication_profile" | "complete";

export default function WorkspacePage() {
  const { data: session, status } = useSession();
  const { name, email, role, loading } = useResolvedUser();

  const [editingFormat, setEditingFormat] = useState<AdFormat | null>(null);
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>("List of Ads");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("Ad Formats");
  const [activeListOfAdsSubTab, setActiveListOfAdsSubTab] =
    useState<ListOfAdsSubTab>("Manage Settings");
  const [refreshKey, setRefreshKey] = useState(0);
  const [customAdPricing, setCustomAdPricing] = useState("25");

  // ── Mirror the same pattern as settings/page.tsx ────────────────────────────
  // 1. Sync NextAuth accessToken → localStorage so all downstream API
  //    calls (agencyProfileAPI, workspaceSettingsAPI, etc.) that read
  //    cineartery_auth_token from localStorage stay authenticated.
  // 2. Derive userInfo from session — single source of truth, never
  //    stale localStorage values from a previous login session.
  // ────────────────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const token = (session as any).accessToken;
    if (token) {
      localStorage.setItem("cineartery_auth_token", token);
      console.log("✅ [newspaper] Auth token synced from session to localStorage");
    }
  }, [session, status]);

  // Derived from session — same logic as settings/page.tsx Step 3
  

 
  const formatToReadableNumber = (value: string) => {
    const numeric = Number(value.replace(/,/g, ""));
    if (!numeric) return "";
    if (numeric >= 10000000)
      return (numeric / 10000000).toFixed(1).replace(/\.0$/, "") + " Crore";
    if (numeric >= 100000)
      return (numeric / 100000).toFixed(1).replace(/\.0$/, "") + " Lakh";
    if (numeric >= 1000)
      return (numeric / 1000).toFixed(1).replace(/\.0$/, "") + " Thousand";
    return numeric.toString();
  };

  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<SetupStep>("complete");
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);

  const [publicationData, setPublicationData] = useState<PublicationDetailsData>({
    newspaperName: "",
    establishedYear: "",
    language: "",
    languageId: "",
    schedule: "",
    readership: "",
    circulation: "",
    description: "",
    logo: "",
    stateIds: [],
    cityIds: [],
  });

  const [states, setStates] = useState<LocationItem[]>([]);
  const [cities, setCities] = useState<LocationItem[]>([]);

  useEffect(() => {
    initializeWorkspace();
  }, []);

  useEffect(() => {
    loadLocations();
  }, []);

  const loadLocations = async () => {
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
  };

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);
      const publicationProfile = await agencyProfileAPI.getProfile();

      if (!publicationProfile || !publicationProfile.id) {
        console.log("ℹ️ No publication profile — showing publication setup");
        setCurrentStep("publication_profile");
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields =
        publicationProfile.name && publicationProfile.name.trim() !== "";

      if (!hasRequiredFields) {
        console.log("ℹ️ Publication profile incomplete — showing publication setup");
        setCurrentStep("publication_profile");
        setIsLoadingSetup(false);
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
  };

  const loadPublicationProfile = async () => {
    try {
      const profile = await agencyProfileAPI.getProfile();
      if (!profile || !profile.id) return;

      const languageName =
        profile.languages && profile.languages.length > 0
          ? profile.languages[0].name
          : "";
      const languageId =
        profile.languages && profile.languages.length > 0
          ? profile.languages[0].id
          : "";

      const loadedData: PublicationDetailsData = {
        newspaperName: profile.name || "",
        establishedYear: profile.estd_year || "",
        language: languageName,
        languageId: languageId,
        schedule: profile.schedule || "",
        readership: profile.readership || "",
        circulation: profile.circulation || "",
        description: profile.description || "",
        logo: profile.image || "",
        stateIds: profile.state?.map((s: any) => s.id) || [],
        cityIds: profile.city?.map((c: any) => c.id) || [],
      };

      setPublicationData(loadedData);
      console.log("✅ Publication profile loaded:", loadedData);
    } catch (error) {
      console.error("Error loading publication profile:", error);
    }
  };

  const loadSettings = async () => {
    try {
      const settings = await workspaceSettingsAPI.get();
      if (settings) {
        setCustomAdPricing(settings.custom_ad_pricing.toString());
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    }
  };

  const handlePricingChange = async (value: string) => {
    setCustomAdPricing(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      try {
        await workspaceSettingsAPI.update(numValue);
      } catch (error) {
        console.error("Error updating pricing:", error);
      }
    }
  };

  const handleFormatSuccess = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleSubTabChange = (subTab: SubTabType) => {
    setActiveSubTab(subTab);
    setRefreshKey((prev) => prev + 1);
  };

  const handleGSTSave = (gstRate: number) => {
    console.log("GST Rate saved:", gstRate);
    toast.success("GST configuration saved successfully");
  };

  const handlePublicationSave = (details: PublicationDetailsData) => {
    console.log("✅ Publication details saved, updating state:", details);
    setPublicationData(details);
    setCurrentStep("complete");
  };

  const isSamePublication = (
    a: PublicationDetailsData,
    b: PublicationDetailsData,
  ) =>
    a.newspaperName === b.newspaperName &&
    a.establishedYear === b.establishedYear &&
    a.language === b.language &&
    a.languageId === b.languageId &&
    a.schedule === b.schedule &&
    a.readership === b.readership &&
    a.circulation === b.circulation &&
    a.description === b.description &&
    a.logo === b.logo;

  const handlePublicationUpdate = useCallback(
    (details: PublicationDetailsData) => {
      setPublicationData((prev) =>
        isSamePublication(prev, details) ? prev : details,
      );
    },
    [],
  );

  if (isLoadingSetup) {
    return (
      <>
     {/* <AgencyTopNavBar userName={name} userEmail={email} userRole={role} accountType={role} /> */}
        <main
          className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}
        >
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                Loading workspace...
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  const selectedStateNames = states
    .filter((s) => publicationData.stateIds.includes(s.id))
    .map((s) => s.name);

  const selectedCityNames = cities
    .filter((c) => publicationData.cityIds.includes(c.id))
    .map((c) => c.name);

  if (currentStep === "publication_profile") {
    return (
      <div className={`flex flex-col min-h-screen ${inter.className}`}>
       {/* <AgencyTopNavBar userName={name} userEmail={email} userRole={role} accountType={role} /> */}

        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Newspaper
                      className="w-9 h-9 text-[#4880FF]"
                      strokeWidth={2}
                    />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
                      Welcome to your Workspace
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                      Your digital newsroom is ready. To get started, please set
                      up your publication profile, including circulation metrics
                      and regional settings.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {!showForm && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center"
              >
                <div className="flex justify-center mb-8">
                  <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center ring-8 ring-blue-50/50 dark:ring-blue-900/10">
                    <Newspaper
                      className="w-16 h-16 text-[#4880FF]"
                      strokeWidth={1.5}
                    />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 tracking-tight">
                  Publication Setup Required
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8 font-normal">
                  To begin managing your inventory and ads, please configure
                  your publication details first. It only takes a moment to get
                  started.
                </p>
                <button
                  onClick={() => setShowForm(true)}
                  className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5"
                >
                  <Settings className="w-5 h-5" strokeWidth={2.5} />
                  <span>Start Configuration</span>
                </button>
              </motion.div>
            )}

            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <PublicationDetails
                  onSave={handlePublicationSave}
                  onUpdate={handlePublicationUpdate}
                  initialData={publicationData}
                  isInitialSetup={true}
                  states={states}
                  cities={cities}
                />
              </motion.div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
    {/* <AgencyTopNavBar userName={name} userEmail={email} userRole={role} accountType={role} /> */}


      <main
        className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}
      >
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                  {publicationData.logo ? (
                    <img
                      src={publicationData.logo}
                      alt={publicationData.newspaperName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                      {publicationData.newspaperName
                        ? publicationData.newspaperName.charAt(0)
                        : "P"}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0 py-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                          {publicationData.newspaperName || "Publication Name"}
                        </h1>
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF] border-0">
                          Verified Publication
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        {publicationData.description || "No description provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">
                    {publicationData.language && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Languages className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {publicationData.language}
                        </span>
                      </div>
                    )}

                    {publicationData.schedule && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {publicationData.schedule}
                        </span>
                      </div>
                    )}

                    {publicationData.readership && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Users className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {publicationData.readership} Readership
                        </span>
                      </div>
                    )}

                    {publicationData.circulation && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Newspaper className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {formatToReadableNumber(publicationData.circulation)}{" "}
                          Circulation
                        </span>
                      </div>
                    )}

                    {publicationData.establishedYear && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {publicationData.establishedYear}
                        </span>
                      </div>
                    )}

                    {(selectedStateNames.length > 0 ||
                      selectedCityNames.length > 0) && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <MapPin className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold text-slate-700 dark:text-white">
                          {selectedCityNames.length > 0 &&
                            selectedCityNames.join(", ")}
                          {selectedCityNames.length > 0 &&
                            selectedStateNames.length > 0 &&
                            ", "}
                          {selectedStateNames.length > 0 &&
                            selectedStateNames.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Navigation Tabs */}
            <div className="px-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-6">
                <button
                  onClick={() => setActiveMainTab("List of Ads")}
                  className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                    activeMainTab === "List of Ads"
                      ? "text-blue-600 border-blue-600"
                      : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  List of Ads
                </button>
                <button
                  onClick={() => setActiveMainTab("Profile Setting")}
                  className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                    activeMainTab === "Profile Setting"
                      ? "text-blue-600 border-blue-600"
                      : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                  }`}
                >
                  Profile Setting
                </button>
              </div>
            </div>
          </motion.div>

          <AnimatePresence>
            {activeMainTab === "List of Ads" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 border-b-2 border-b border-slate-200 dark:border-slate-700 px-6 shadow-sm mb-6"
              >
                <div className="flex h-auto w-full items-center justify-between max-w-4xl mx-auto">
                  <button
                    onClick={() => setActiveListOfAdsSubTab("List of Ads")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListOfAdsSubTab === "List of Ads"
                        ? "text-[#4880FF]"
                        : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Newspaper
                        size={16}
                        className={
                          activeListOfAdsSubTab === "List of Ads"
                            ? "text-[#4880FF]"
                            : "text-slate-400"
                        }
                      />
                      <span>List of Ads</span>
                    </div>
                    {activeListOfAdsSubTab === "List of Ads" && (
                      <span className="absolute left-[10%] right-[10%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveListOfAdsSubTab("Manage Settings")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListOfAdsSubTab === "Manage Settings"
                        ? "text-[#4880FF]"
                        : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Settings
                        size={16}
                        className={`transition-colors ${
                          activeListOfAdsSubTab === "Manage Settings"
                            ? "text-[#4880FF]"
                            : "text-slate-400"
                        }`}
                      />
                      <span>Manage Settings</span>
                    </div>
                    {activeListOfAdsSubTab === "Manage Settings" && (
                      <span className="absolute left-[12%] right-[12%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveListOfAdsSubTab("Live Preview")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListOfAdsSubTab === "Live Preview"
                        ? "text-[#4880FF]"
                        : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Eye
                        size={16}
                        className={`transition-colors ${
                          activeListOfAdsSubTab === "Live Preview"
                            ? "text-[#4880FF]"
                            : "text-slate-400"
                        }`}
                      />
                      <span>Live Preview</span>
                    </div>
                    {activeListOfAdsSubTab === "Live Preview" && (
                      <span className="absolute left-[12%] right-[12%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {activeMainTab === "List of Ads" &&
              activeListOfAdsSubTab === "Manage Settings" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
                >
                  <div className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleSubTabChange("Ad Formats")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeSubTab === "Ad Formats"
                            ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Layers className="w-4 h-4" strokeWidth={2.5} />
                        <span>Ad Formats</span>
                      </button>

                      <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                      <button
                        onClick={() => handleSubTabChange("Positions")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeSubTab === "Positions"
                            ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Tag className="w-4 h-4" strokeWidth={2.5} />
                        <span>Positions</span>
                      </button>

                      <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                      <button
                        onClick={() => handleSubTabChange("Pricing Rules")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeSubTab === "Pricing Rules"
                            ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                      >
                        <DollarSign className="w-4 h-4" strokeWidth={2.5} />
                        <span>Pricing Rules</span>
                      </button>

                      <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                      <button
                        onClick={() => handleSubTabChange("GST Slab")}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          activeSubTab === "GST Slab"
                            ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Info className="w-4 h-4" strokeWidth={2.5} />
                        <span>GST Slab</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            {activeMainTab === "List of Ads" &&
              activeListOfAdsSubTab === "List of Ads" && (
                <motion.div
                  key="list-ads-content"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <ListOfAdsSection
                    onEditFormat={(format) => {
                      setEditingFormat(format);
                      setActiveListOfAdsSubTab("Manage Settings");
                      setActiveSubTab("Ad Formats");
                    }}
                  />
                </motion.div>
              )}

            {activeMainTab === "List of Ads" &&
              activeListOfAdsSubTab === "Live Preview" && (
                <motion.div
                  key="live-preview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  <LivePreviewSection
                    refreshTrigger={refreshKey}
                    publicationData={publicationData}
                  />
                </motion.div>
              )}

            {activeMainTab === "List of Ads" &&
              activeListOfAdsSubTab === "Manage Settings" && (
                <motion.div
                  key={`settings-${activeSubTab}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {activeSubTab === "Ad Formats" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                      <AdFormatForm
                        editingFormat={editingFormat}
                        onCancelEdit={() => setEditingFormat(null)}
                        onSuccess={() => {
                          setEditingFormat(null);
                          setRefreshKey((p) => p + 1);
                        }}
                      />
                      <AdFormatList refreshTrigger={refreshKey} />
                    </div>
                  )}

                  {activeSubTab === "Positions" && (
                    <PositionsSection refreshTrigger={refreshKey} />
                  )}

                  {activeSubTab === "Pricing Rules" && (
                    <PricingRulesSection refreshTrigger={refreshKey} />
                  )}

                  {activeSubTab === "GST Slab" && (
                    <GSTConfiguration onSave={handleGSTSave} />
                  )}
                </motion.div>
              )}

            {activeMainTab === "Profile Setting" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <PublicationDetails
                  onSave={handlePublicationSave}
                  onUpdate={handlePublicationUpdate}
                  initialData={publicationData}
                  isInitialSetup={false}
                  states={states}
                  cities={cities}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
