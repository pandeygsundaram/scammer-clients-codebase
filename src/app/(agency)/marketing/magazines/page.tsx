// app/workspace/magazines/page.tsx

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Inter } from "next/font/google";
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
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import AdFormatList from "@/components/workspace/ad-formats/magazines/AdFormatList";
import AdFormatForm from "@/components/workspace/ad-formats/magazines/AdFormatForm";
import PositionsSection from "@/components/workspace/positions/PositionsSection";
import { workspaceSettingsAPI } from "@/lib/api/workspaceSettings";
import ListOfAdsSection from "@/components/workspace/list-of-ads/ListOfAdsSection";
import LivePreviewSection from "@/components/workspace/live-preview/LivePreviewSection";
import { GSTConfiguration } from "@/components/workspace/newspaper/GSTConfiguration";
import {
  PublicationDetails,
  PublicationDetailsData,
} from "@/components/workspace/newspaper/PublicationDetails";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import { agencyProfileAPI, LocationItem } from "@/lib/api/PublicationProfiles/agencyProfile";
import toast from "react-hot-toast";
import { AdFormat } from "@/lib/api/adFormats";
import { MagazinePricingRules } from "@/components/workspace/pricing-rules/MagazinePricingRules";

// ─── Media type constant for magazines ───────────────────────────────────────
// All API calls from this page append ?media_type=magazine so the backend
// can differentiate magazine data from the default newspaper data.
const MEDIA_TYPE = "magazine" as const;

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

type MainTabType = "List of Ads" | "Profile Setting";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Slab";
type ListOfAdsSubTab = "List of Ads" | "Manage Settings" | "Live Preview";
type SetupStep = "loading" | "publication_profile" | "complete";

export default function WorkspacePage() {
  const [editingFormat, setEditingFormat] = useState<AdFormat | null>(null);
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>("List of Ads");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("Ad Formats");
  const [activeListOfAdsSubTab, setActiveListOfAdsSubTab] = useState<ListOfAdsSubTab>("Manage Settings");
  const [refreshKey, setRefreshKey] = useState(0);
  const [customAdPricing, setCustomAdPricing] = useState("25");
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "user@cineartery.com",
    role: "Admin",
    accountType: "Agency",
  });

  const formatToReadableNumber = (value: string) => {
    const numeric = Number(value.replace(/,/g, ""));
    if (!numeric) return "";
    if (numeric >= 10000000) return (numeric / 10000000).toFixed(1).replace(/\.0$/, "") + " Crore";
    if (numeric >= 100000)   return (numeric / 100000).toFixed(1).replace(/\.0$/, "") + " Lakh";
    if (numeric >= 1000)     return (numeric / 1000).toFixed(1).replace(/\.0$/, "") + " Thousand";
    return numeric.toString();
  };

  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<SetupStep>("loading");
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
    const info = getUserInfo();
    setUserInfo(info);
  }, []);

  useEffect(() => {
    loadLocations();
  }, []);

  // ─── Load states & cities (no media_type needed — geography is shared) ──────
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

  // ─── Workspace init — uses media_type=magazine ────────────────────────────
  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      // Pass media_type so the API returns the magazine publication profile
      const publicationProfile = await agencyProfileAPI.getProfile(MEDIA_TYPE);

      if (!publicationProfile || !publicationProfile.id) {
        console.log("ℹ️ No magazine publication profile — showing publication setup");
        setCurrentStep("publication_profile");
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields =
        publicationProfile.name && publicationProfile.name.trim() !== "";

      if (!hasRequiredFields) {
        console.log("ℹ️ Magazine publication profile incomplete — showing publication setup");
        setCurrentStep("publication_profile");
        setIsLoadingSetup(false);
        return;
      }

      await loadPublicationProfile();
      await loadSettings();
      setCurrentStep("complete");
    } catch (error) {
      console.error("Error initializing magazine workspace:", error);
      setCurrentStep("publication_profile");
    } finally {
      setIsLoadingSetup(false);
    }
  };

  // ─── Load publication profile — uses media_type=magazine ─────────────────
  const loadPublicationProfile = async () => {
    try {
      // API: GET /api/newspaper/agency-profile/?media_type=magazine
      const profile = await agencyProfileAPI.getProfile(MEDIA_TYPE);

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
        newspaperName:   profile.name          || "",
        establishedYear: profile.estd_year     || "",
        language:        languageName,
        languageId:      languageId,
        schedule:        profile.schedule      || "",
        readership:      profile.readership    || "",
        circulation:     profile.circulation   || "",
        description:     profile.description   || "",
        logo:            profile.image         || "",
        stateIds:        profile.state?.map((s) => s.id) || [],
        cityIds:         profile.city?.map((c) => c.id)  || [],
      };

      setPublicationData(loadedData);
      console.log("✅ Magazine publication profile loaded:", loadedData);
    } catch (error) {
      console.error("Error loading magazine publication profile:", error);
    }
  };

  // ─── Load workspace settings — uses media_type=magazine ──────────────────
 const loadSettings = async () => {
  try {
    const settings = await workspaceSettingsAPI.get(MEDIA_TYPE);

    if (!settings) {
      console.log("ℹ️ No workspace settings configured yet");
      return;
    }

    setCustomAdPricing(settings.custom_ad_pricing.toString());
  } catch (error) {
    console.error("Error loading magazine workspace settings:", error);
  }
};

  // ─── Update custom ad pricing — uses media_type=magazine ─────────────────
  const handlePricingChange = async (value: string) => {
    setCustomAdPricing(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      try {
        await workspaceSettingsAPI.update(numValue, MEDIA_TYPE);
      } catch (error) {
        console.error("Error updating magazine pricing:", error);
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
    console.log("Magazine GST Rate saved:", gstRate);
    toast.success("GST configuration saved successfully");
  };

  // ─── Save publication profile — passes media_type via onSave callback ─────
  // PublicationDetails internally calls its own API; we signal media_type by
  // passing it as a prop so the component can append it to its own requests.
  const handlePublicationSave = (details: PublicationDetailsData) => {
    console.log("✅ Magazine publication details saved, updating state:", details);
    setPublicationData(details);
    setCurrentStep("complete");
  };

  const isSamePublication = (a: PublicationDetailsData, b: PublicationDetailsData) =>
    a.newspaperName   === b.newspaperName   &&
    a.establishedYear === b.establishedYear &&
    a.language        === b.language        &&
    a.languageId      === b.languageId      &&
    a.schedule        === b.schedule        &&
    a.readership      === b.readership      &&
    a.circulation     === b.circulation     &&
    a.description     === b.description     &&
    a.logo            === b.logo;

  const handlePublicationUpdate = useCallback((details: PublicationDetailsData) => {
    setPublicationData((prev) => (isSamePublication(prev, details) ? prev : details));
  }, []);

  // ─── Derived location names ───────────────────────────────────────────────
  const selectedStateNames = states
    .filter((s) => publicationData.stateIds.includes(s.id))
    .map((s) => s.name);

  const selectedCityNames = cities
    .filter((c) => publicationData.cityIds.includes(c.id))
    .map((c) => c.name);

  // ─── Loading state ────────────────────────────────────────────────────────
  // "loading" step = initializeWorkspace hasn't resolved yet; isLoadingSetup handles the UI
  if (currentStep === "loading" || isLoadingSetup) {
    return (
      <>
        {/* <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        /> */}
        <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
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

  // ─── Publication profile setup step ──────────────────────────────────────
  if (currentStep === "publication_profile") {
    return (
      <div className={`flex flex-col min-h-screen ${inter.className}`}>
        {/* <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        /> */}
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
                    <Newspaper className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
                      Welcome to your Workspace
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                      Your magazine workspace is ready. To get started, please set up your publication
                      profile, including circulation metrics and regional settings.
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
                    <Newspaper className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 tracking-tight">
                  Publication Setup Required
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8 font-normal">
                  To begin managing your magazine inventory and ads, please configure your publication
                  details first. It only takes a moment to get started.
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
                {/*
                  Pass mediaType="magazine" so PublicationDetails appends
                  ?media_type=magazine to its own API calls (save / update).
                  API: POST/PUT /api/newspaper/agency-profile/?media_type=magazine
                */}
                <PublicationDetails
                  onSave={handlePublicationSave}
                  onUpdate={handlePublicationUpdate}
                  initialData={publicationData}
                  isInitialSetup={true}
                  states={states}
                  cities={cities}
                  mediaType={MEDIA_TYPE}
                />
              </motion.div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // ─── Main workspace ───────────────────────────────────────────────────────
  return (
    <>
      {/* <AgencyTopNavBar
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      /> */}

      <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
        <div className="p-4 md:p-6 max-w-7xl mx-auto">

          {/* ── Publication header card ── */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                {/* Logo */}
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

                {/* Details */}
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
                        <span className="font-semibold">{publicationData.language}</span>
                      </div>
                    )}

                    {publicationData.schedule && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{publicationData.schedule}</span>
                      </div>
                    )}

                    {publicationData.readership && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Users className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{publicationData.readership} Readership</span>
                      </div>
                    )}

                    {publicationData.circulation && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Newspaper className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">
                          {formatToReadableNumber(publicationData.circulation)} Circulation
                        </span>
                      </div>
                    )}

                    {publicationData.establishedYear && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Calendar className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{publicationData.establishedYear}</span>
                      </div>
                    )}

                    {(selectedStateNames.length > 0 || selectedCityNames.length > 0) && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <MapPin className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold text-slate-700 dark:text-white">
                          {selectedCityNames.length > 0 && selectedCityNames.join(", ")}
                          {selectedCityNames.length > 0 && selectedStateNames.length > 0 && ", "}
                          {selectedStateNames.length > 0 && selectedStateNames.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main navigation tabs */}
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

          {/* ── List of Ads sub-tabs ── */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 border-b-2 border-b border-slate-200 dark:border-slate-700 px-6 shadow-sm mb-6"
              >
                <div className="flex h-auto w-full items-center justify-between max-w-4xl mx-auto">
                  {(["List of Ads", "Manage Settings", "Live Preview"] as ListOfAdsSubTab[]).map((tab) => {
                    const Icon = tab === "List of Ads" ? Newspaper : tab === "Manage Settings" ? Settings : Eye;
                    const active = activeListOfAdsSubTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveListOfAdsSubTab(tab)}
                        className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                          active ? "text-[#4880FF]" : "text-slate-500 hover:text-[#4880FF]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Icon size={16} className={active ? "text-[#4880FF]" : "text-slate-400"} />
                          <span>{tab}</span>
                        </div>
                        {active && (
                          <span className="absolute left-[10%] right-[10%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Manage Settings inner sub-tabs ── */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
              >
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center gap-3">
                    {([
                      { key: "Ad Formats",    Icon: Layers,     iconStroke: 2.5 },
                      { key: "Positions",     Icon: Tag,        iconStroke: 2.5 },
                      { key: "Pricing Rules", Icon: DollarSign, iconStroke: 2.5 },
                      { key: "GST Slab",      Icon: Info,       iconStroke: 2.5 },
                    ] as { key: SubTabType; Icon: React.ElementType; iconStroke: number }[]).map(({ key, Icon, iconStroke }, i, arr) => (
                      <React.Fragment key={key}>
                        <button
                          onClick={() => handleSubTabChange(key)}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            activeSubTab === key
                              ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                              : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={iconStroke} />
                          <span>{key}</span>
                        </button>
                        {i < arr.length - 1 && (
                          <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Content panels ── */}
          <AnimatePresence mode="wait">

            {/* List of Ads */}
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "List of Ads" && (
              <motion.div
                key="list-ads-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/*
                  Pass mediaType so ListOfAdsSection appends ?media_type=magazine
                  to its own internal API calls (fetch ad list, etc.)
                */}
                <ListOfAdsSection
                  mediaType={MEDIA_TYPE}
                  onEditFormat={(format) => {
                    setEditingFormat(format);
                    setActiveListOfAdsSubTab("Manage Settings");
                    setActiveSubTab("Ad Formats");
                  }}
                />
              </motion.div>
            )}

            {/* Live Preview */}
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Live Preview" && (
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
                  mediaType={MEDIA_TYPE}
                />
              </motion.div>
            )}

            {/* Manage Settings panels */}
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
              <motion.div
                key={`settings-${activeSubTab}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeSubTab === "Ad Formats" && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                    {/*
                      Pass mediaType so AdFormatForm/AdFormatList use
                      ?media_type=magazine on their API calls.
                    */}
                    <AdFormatForm
                      editingFormat={editingFormat}
                      onCancelEdit={() => setEditingFormat(null)}
                      onSuccess={() => {
                        setEditingFormat(null);
                        setRefreshKey((p) => p + 1);
                      }}
                      mediaType={MEDIA_TYPE}
                    />
                    <AdFormatList
                      refreshTrigger={refreshKey}
                      mediaType={MEDIA_TYPE}
                    />
                  </div>
                )}

                {activeSubTab === "Positions" && (
                  /*
                    Pass mediaType so PositionsSection uses
                    ?media_type=magazine on its API calls.
                  */
                  <PositionsSection
                    refreshTrigger={refreshKey}
                    mediaType={MEDIA_TYPE}
                  />
                )}

                {activeSubTab === "Pricing Rules" && (
                  /*
                    MagazinePricingRules is magazine-specific by design —
                    no media_type prop needed (it only ever calls magazine APIs).
                  */
                  <MagazinePricingRules agencyReady={!!publicationData.newspaperName} />
                )}

                {activeSubTab === "GST Slab" && (
                  /*
                    Pass mediaType so GSTConfiguration saves to the
                    magazine GST endpoint: ?media_type=magazine
                  */
                  <GSTConfiguration
                    onSave={handleGSTSave}
                    mediaType={MEDIA_TYPE}
                  />
                )}
              </motion.div>
            )}

            {/* Profile Setting */}
            {activeMainTab === "Profile Setting" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {/*
                  Pass mediaType="magazine" so PublicationDetails appends
                  ?media_type=magazine to all its save/update API calls.
                  API: POST/PUT /api/newspaper/agency-profile/?media_type=magazine
                */}
                <PublicationDetails
                  onSave={handlePublicationSave}
                  onUpdate={handlePublicationUpdate}
                  initialData={publicationData}
                  isInitialSetup={false}
                  states={states}
                  cities={cities}
                  mediaType={MEDIA_TYPE}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
