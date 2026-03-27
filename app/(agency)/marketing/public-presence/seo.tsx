// app/workspace/seo/page.tsx
// Mirrors app/workspace/newspaper/page.tsx exactly.
// Same 3-state pattern: loading → profile_setup (new user) → complete (workspace).

"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
// FONT_DISABLED import { Inter } from "next/font/google";
import {
  Settings,
  Eye,
  Layers,
  Tag,
  DollarSign,
  Info,
  Search,         // icon for SEO workspace (replaces Newspaper)
  BarChart2,
  Globe,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import {
  seoAgencyProfileAPI,
  SEOAgencyProfile,
} from "@/lib/api/SEOProfiles/seoAgencyProfile";
import {
  SEOProfileDetails,
  SEOProfileDetailsData,
} from "@/components/workspace/seo/SEOProfileDetails";
import toast from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// ── Tab types (same structure as newspaper page) ──────────────────────────────

type MainTabType    = "List of Ads" | "Profile Setting";
type ListSubTab     = "List of Ads" | "Manage Settings" | "Live Preview";
type ManageSubTab   = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Slab";
type SetupStep      = "profile_setup" | "complete";

// ─────────────────────────────────────────────────────────────────────────────

export default function SEOWorkspacePage() {
  // ── UI state ─────────────────────────────────────────────────────────────────
  const [activeMainTab,       setActiveMainTab]       = useState<MainTabType>("List of Ads");
  const [activeListSubTab,    setActiveListSubTab]    = useState<ListSubTab>("Manage Settings");
  const [activeManageSubTab,  setActiveManageSubTab]  = useState<ManageSubTab>("Ad Formats");
  const [refreshKey,          setRefreshKey]          = useState(0);
  const [showForm,            setShowForm]            = useState(false);
  const [currentStep,         setCurrentStep]         = useState<SetupStep>("complete");
  const [isLoadingSetup,      setIsLoadingSetup]      = useState(true);

  // ── Profile data ──────────────────────────────────────────────────────────────
  const [profileData, setProfileData] = useState<SEOProfileDetailsData>({
    agencyName:  "",
    description: "",
    campaignTax: "0",
    isActive:    true,
    tags:        { seo: false, marketing: false },
    logo:        "",
    logoFile:    null,
  });

  // ── User info ─────────────────────────────────────────────────────────────────
  const [userInfo, setUserInfo] = useState({
    name:        "User",
    email:       "user@cineartery.com",
    role:        "Admin",
    accountType: "Agency",
  });

  // ── On mount: fetch profile (same initializeWorkspace pattern as newspaper) ──
  useEffect(() => {
    initializeWorkspace();
    setUserInfo(getUserInfo());
  }, []);

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      const profile = await seoAgencyProfileAPI.getProfile();

      if (!profile || !profile.id) {
        console.log("ℹ️ No SEO profile found — showing setup wizard");
        setCurrentStep("profile_setup");
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields = profile.name && profile.name.trim() !== "";
      if (!hasRequiredFields) {
        console.log("ℹ️ SEO profile incomplete — showing setup wizard");
        setCurrentStep("profile_setup");
        setIsLoadingSetup(false);
        return;
      }

      loadProfileIntoState(profile);
      setCurrentStep("complete");
    } catch (error) {
      console.error("Error initializing SEO workspace:", error);
      setCurrentStep("profile_setup");
    } finally {
      setIsLoadingSetup(false);
    }
  };

  const loadProfileIntoState = (profile: SEOAgencyProfile) => {
    setProfileData({
      agencyName:  profile.name        || "",
      description: profile.description || "",
      campaignTax: String(profile.campaign_tax ?? 0),
      isActive:    profile.is_active   ?? true,
      tags:        profile.tags        || { seo: false, marketing: false },
      logo:        profile.image       || "",
      logoFile:    null,
    });
    console.log("✅ SEO profile loaded into state:", profile.name);
  };

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const handleProfileSave = (details: SEOProfileDetailsData) => {
    console.log("✅ SEO profile saved, updating header:", details);
    setProfileData(details);
    setCurrentStep("complete");
  };

  // Stable identity — same isSame guard as newspaper page
  const isSameProfile = (a: SEOProfileDetailsData, b: SEOProfileDetailsData) =>
    a.agencyName  === b.agencyName  &&
    a.description === b.description &&
    a.campaignTax === b.campaignTax &&
    a.isActive    === b.isActive    &&
    JSON.stringify(a.tags) === JSON.stringify(b.tags) &&
    a.logo        === b.logo;

  const handleProfileUpdate = useCallback((details: SEOProfileDetailsData) => {
    setProfileData(prev => (isSameProfile(prev, details) ? prev : details));
  }, []);

  const handleSubTabChange = (tab: ManageSubTab) => {
    setActiveManageSubTab(tab);
    setRefreshKey(prev => prev + 1);
  };

  // ── Active tag badges for header card ─────────────────────────────────────────
  const activeTags = Object.entries(profileData.tags)
    .filter(([, v]) => v === true)
    .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));

  // ─────────────────────────────────────────────────────────────────────────────
  // LOADING STATE (identical to newspaper page)
  // ─────────────────────────────────────────────────────────────────────────────
  if (isLoadingSetup) {
    return (
      <>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-[#4880FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                Loading workspace...
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // SETUP STATE — new user, no profile yet (mirrors newspaper publication_profile step)
  // ─────────────────────────────────────────────────────────────────────────────
  if (currentStep === "profile_setup") {
    return (
      <div className={`flex flex-col min-h-screen ${inter.className}`}>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">

            {/* Welcome banner (mirrors newspaper welcome banner exactly) */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Search className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
                  </div>
                  <div>
                    <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
                      Welcome to your Workspace
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl font-normal">
                      Your Public Presence & SEO workspace is ready. To get started, please set up your agency profile so producers can discover your services.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* "Start Configuration" landing card (mirrors newspaper exactly) */}
            {!showForm && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center"
              >
                <div className="flex justify-center mb-8">
                  <div className="w-32 h-32 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center ring-8 ring-blue-50/50 dark:ring-blue-900/10">
                    <Search className="w-16 h-16 text-[#4880FF]" strokeWidth={1.5} />
                  </div>
                </div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4 tracking-tight">
                  Agency Profile Setup Required
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto mb-8 font-normal">
                  To start managing your SEO and public presence services, please configure your agency profile first. It only takes a moment to get started.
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

            {/* Profile form (same animated reveal as newspaper) */}
            {showForm && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <SEOProfileDetails
                  onSave={handleProfileSave}
                  onUpdate={handleProfileUpdate}
                  initialData={profileData}
                  isInitialSetup={true}
                />
              </motion.div>
            )}

          </div>
        </main>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // COMPLETE STATE — profile exists, show full workspace (mirrors newspaper page)
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <>
      <AgencyTopBar
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      />

      <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
        <div className="p-4 md:p-6 max-w-7xl mx-auto">

          {/* ── Profile Header Card (mirrors newspaper header card exactly) ── */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex flex-col md:flex-row gap-8 items-start">

                {/* Logo / Avatar */}
                <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-gray-800 border border-slate-100 dark:border-gray-700 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                  {profileData.logo ? (
                    <img
                      src={profileData.logo}
                      alt={profileData.agencyName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                      {profileData.agencyName ? profileData.agencyName.charAt(0).toUpperCase() : "A"}
                    </span>
                  )}
                </div>

                {/* Agency details */}
                <div className="flex-1 min-w-0 py-1">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-4xl font-bold text-slate-900 dark:text-white tracking-tight">
                          {profileData.agencyName || "Agency Name"}
                        </h1>
                        {/* Active/Inactive badge */}
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border-0 ${
                          profileData.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-slate-100 text-slate-500 dark:bg-gray-800 dark:text-gray-400"
                        }`}>
                          {profileData.isActive ? "Active" : "Inactive"}
                        </span>
                        {/* Verified badge (same as newspaper) */}
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#4880FF]/10 text-[#4880FF] border-0">
                          Verified Agency
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-gray-400 text-sm leading-relaxed line-clamp-2">
                        {profileData.description || "No description provided"}
                      </p>
                    </div>
                  </div>

                  {/* Meta row — mirrors newspaper's language/schedule/readership row */}
                  <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-sm text-slate-600 dark:text-gray-400">

                    {/* Service Tags */}
                    {activeTags.length > 0 && activeTags.map(tag => (
                      <div key={tag} className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <Tag className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{tag}</span>
                      </div>
                    ))}

                    {/* Campaign Tax */}
                    {profileData.campaignTax && profileData.campaignTax !== "0" && (
                      <div className="flex items-center gap-2 group">
                        <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                          <DollarSign className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                        </div>
                        <span className="font-semibold">{profileData.campaignTax}% GST</span>
                      </div>
                    )}

                    {/* SEO icon */}
                    <div className="flex items-center gap-2 group">
                      <div className="p-1.5 rounded-full bg-slate-100 dark:bg-gray-800 group-hover:bg-[#4880FF]/10 transition-colors">
                        <Globe className="w-4 h-4 text-slate-500 dark:text-gray-400 group-hover:text-[#4880FF]" />
                      </div>
                      <span className="font-semibold">Public Presence & SEO</span>
                    </div>

                  </div>
                </div>
              </div>
            </div>

            {/* ── Main Navigation Tabs (identical to newspaper) ── */}
            <div className="px-6 border-t border-slate-100 bg-slate-50/50">
              <div className="flex gap-6">
                {(["List of Ads", "Profile Setting"] as MainTabType[]).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveMainTab(tab)}
                    className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                      activeMainTab === tab
                        ? "text-blue-600 border-blue-600"
                        : "text-slate-500 border-transparent hover:text-slate-900 hover:border-slate-300"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ── List of Ads Sub-tab bar (identical structure to newspaper) ── */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 border-b-2 border-b border-slate-200 dark:border-slate-700 px-6 shadow-sm mb-6"
              >
                <div className="flex h-auto w-full items-center justify-between max-w-4xl mx-auto">
                  {/* List of Ads */}
                  <button
                    onClick={() => setActiveListSubTab("List of Ads")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListSubTab === "List of Ads" ? "text-[#4880FF]" : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <BarChart2 size={16} className={activeListSubTab === "List of Ads" ? "text-[#4880FF]" : "text-slate-400"} />
                      <span>List of Ads</span>
                    </div>
                    {activeListSubTab === "List of Ads" && (
                      <span className="absolute left-[10%] right-[10%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>

                  {/* Manage Settings */}
                  <button
                    onClick={() => setActiveListSubTab("Manage Settings")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListSubTab === "Manage Settings" ? "text-[#4880FF]" : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Settings size={16} className={activeListSubTab === "Manage Settings" ? "text-[#4880FF]" : "text-slate-400"} />
                      <span>Manage Settings</span>
                    </div>
                    {activeListSubTab === "Manage Settings" && (
                      <span className="absolute left-[12%] right-[12%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>

                  {/* Live Preview */}
                  <button
                    onClick={() => setActiveListSubTab("Live Preview")}
                    className={`relative h-14 px-4 text-[14.5px] font-semibold tracking-[0.01em] transition-colors ${
                      activeListSubTab === "Live Preview" ? "text-[#4880FF]" : "text-slate-500 hover:text-[#4880FF]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Eye size={16} className={activeListSubTab === "Live Preview" ? "text-[#4880FF]" : "text-slate-400"} />
                      <span>Live Preview</span>
                    </div>
                    {activeListSubTab === "Live Preview" && (
                      <span className="absolute left-[12%] right-[12%] bottom-0 h-[3px] bg-[#4880FF] rounded-t-md" />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Manage Settings sub-tabs (identical pill style to newspaper) ── */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && activeListSubTab === "Manage Settings" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
              >
                <div className="flex items-center gap-3 px-6 py-4">
                  {/* Ad Formats */}
                  <button
                    onClick={() => handleSubTabChange("Ad Formats")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeManageSubTab === "Ad Formats"
                        ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <Layers className="w-4 h-4" strokeWidth={2.5} />
                    <span>Ad Formats</span>
                  </button>

                  <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                  {/* Positions */}
                  <button
                    onClick={() => handleSubTabChange("Positions")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeManageSubTab === "Positions"
                        ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <Tag className="w-4 h-4" strokeWidth={2.5} />
                    <span>Positions</span>
                  </button>

                  <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                  {/* Pricing Rules */}
                  <button
                    onClick={() => handleSubTabChange("Pricing Rules")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeManageSubTab === "Pricing Rules"
                        ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <DollarSign className="w-4 h-4" strokeWidth={2.5} />
                    <span>Pricing Rules</span>
                  </button>

                  <div className="h-5 w-px bg-slate-200 dark:bg-gray-700" />

                  {/* GST Slab */}
                  <button
                    onClick={() => handleSubTabChange("GST Slab")}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      activeManageSubTab === "GST Slab"
                        ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <Info className="w-4 h-4" strokeWidth={2.5} />
                    <span>GST Slab</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Content panels (AnimatePresence + mode="wait", mirrors newspaper) ── */}
          <AnimatePresence mode="wait">

            {/* List of Ads → List of Ads panel */}
            {activeMainTab === "List of Ads" && activeListSubTab === "List of Ads" && (
              <motion.div
                key="seo-list-ads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 shadow-sm"
              >
                <div className="text-center py-12">
                  <TrendingUp className="w-12 h-12 text-slate-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    No SEO Ads Yet
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    Create your first SEO service ad to get started.
                  </p>
                </div>
              </motion.div>
            )}

            {/* List of Ads → Live Preview panel */}
            {activeMainTab === "List of Ads" && activeListSubTab === "Live Preview" && (
              <motion.div
                key="seo-live-preview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 shadow-sm"
              >
                <div className="text-center py-12">
                  <Eye className="w-12 h-12 text-slate-300 dark:text-gray-700 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    Live Preview
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-gray-400">
                    Preview your SEO service listings as producers will see them.
                  </p>
                </div>
              </motion.div>
            )}

            {/* List of Ads → Manage Settings → sub-panels */}
            {activeMainTab === "List of Ads" && activeListSubTab === "Manage Settings" && (
              <motion.div
                key={`seo-settings-${activeManageSubTab}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-8 shadow-sm"
              >
                {/* Ad Formats */}
                {activeManageSubTab === "Ad Formats" && (
                  <div className="text-center py-12">
                    <Layers className="w-12 h-12 text-slate-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Ad Formats</h3>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Configure your SEO service ad formats here.
                    </p>
                  </div>
                )}

                {/* Positions */}
                {activeManageSubTab === "Positions" && (
                  <div className="text-center py-12">
                    <Tag className="w-12 h-12 text-slate-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Positions</h3>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Manage ad positions for your SEO services.
                    </p>
                  </div>
                )}

                {/* Pricing Rules */}
                {activeManageSubTab === "Pricing Rules" && (
                  <div className="text-center py-12">
                    <DollarSign className="w-12 h-12 text-slate-300 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Pricing Rules</h3>
                    <p className="text-sm text-slate-500 dark:text-gray-400">
                      Set pricing rules for your SEO service campaigns.
                    </p>
                  </div>
                )}

                {/* GST Slab */}
                {activeManageSubTab === "GST Slab" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">GST Configuration</h3>
                      <p className="text-sm text-slate-500 dark:text-gray-400">
                        The GST rate is configured in your agency profile. Current rate:{" "}
                        <span className="font-bold text-[#4880FF]">{profileData.campaignTax}%</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {["0", "5", "12.5", "18", "28"].map(rate => (
                        <div key={rate} className={`px-4 py-2 rounded-xl border-2 text-sm font-bold ${
                          profileData.campaignTax === rate
                            ? "bg-[#4880FF]/10 border-[#4880FF] text-[#4880FF]"
                            : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-500"
                        }`}>
                          {rate}%
                          {profileData.campaignTax === rate && (
                            <CheckCircle2 className="inline w-4 h-4 ml-1.5 -mt-0.5" />
                          )}
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-400 dark:text-gray-500">
                      To change the GST rate, go to <strong>Profile Setting</strong> and update the Campaign Tax field.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {/* Profile Setting panel */}
            {activeMainTab === "Profile Setting" && (
              <motion.div
                key="seo-profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <SEOProfileDetails
                  onSave={handleProfileSave}
                  onUpdate={handleProfileUpdate}
                  initialData={profileData}
                  isInitialSetup={false}
                />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </main>
    </>
  );
}