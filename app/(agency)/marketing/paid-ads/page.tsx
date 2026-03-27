// app/ad-management/page.tsx
"use client";

import { useState, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
// FONT_DISABLED import { Inter } from "next/font/google";
import {
  PlaySquare, Package, DollarSign, Gift, Settings,
  ShoppingBag, Loader2, AlertCircle, CheckCircle2,
} from "lucide-react"
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { IndividualAds }  from "@/components/workspace/paid-ads/IndividualAds";
import { AdPackages }     from "@/components/workspace/paid-ads/AdPackages";
import { MetricPricing }  from "@/components/workspace/paid-ads/MetricPricing";
import { BundlesOffers }  from "@/components/workspace/paid-ads/BundlesOffers";
import { ProfileSettings } from "@/components/workspace/paid-ads/ProfileSettings";
import { paidAdsProfileAPI, PaidAdsProfile } from "@/lib/api/PaidAds/paidAdsProfile";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import toast from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

// ─── Types ────────────────────────────────────────────────────────────────────
type MainTabType   = "List of Ads" | "Profile Setting";
type AdsSubTabType = "individual" | "packages" | "pricing" | "bundles";

/** The 3 possible states for the page */
type SetupStep =
  | "loading"          // fetching data
  | "profile_setup"    // no profile exists → show setup wizard
  | "complete";        // profile exists → show full workspace

const ADS_SUB_TABS: {
  value: AdsSubTabType;
  label: string;
  sublabel: string;
  icon: React.ElementType;
}[] = [
  { value: "individual", label: "Individual Ads",   sublabel: "Single Placements", icon: PlaySquare },
  { value: "packages",   label: "Packages",         sublabel: "Multi-Ad Bundles",  icon: Package    },
  { value: "pricing",    label: "Metric Pricing",   sublabel: "Rate Calculator",   icon: DollarSign },
  { value: "bundles",    label: "Bundles & Offers", sublabel: "Discount Packages", icon: Gift       },
];

// ─── Setup Wizard ─────────────────────────────────────────────────────────────
/**
 * Shown when no profile exists yet. Mirrors the newspaper workspace
 * "publication_profile" step — shows a welcome card + inline profile form.
 */
function PaidAdsSetupWizard({
  onComplete,
}: {
  onComplete: (profile: PaidAdsProfile) => void;
}) {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm"
      >
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 bg-[#4880FF]/10 dark:bg-[#4880FF]/20 rounded-2xl flex items-center justify-center shrink-0">
            <ShoppingBag className="w-9 h-9 text-[#4880FF]" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2 tracking-tight">
              Welcome to Paid Ads
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl">
              Your paid advertising dashboard is ready. To get started, please set up your
              agency profile so producers can find and trust your offerings in the marketplace.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Steps overview */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        {[
          { step: "01", title: "Agency Profile",    desc: "Name, logo, and description",  done: false, active: true  },
          { step: "02", title: "Create Your Ads",   desc: "Add individual ad placements", done: false, active: false },
          { step: "03", title: "Set Pricing",       desc: "Configure metric-based rates", done: false, active: false },
        ].map(s => (
          <div
            key={s.step}
            className={`rounded-xl border p-4 ${
              s.active
                ? "border-[#4880FF] bg-[#4880FF]/5 dark:bg-[#4880FF]/10"
                : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900"
            }`}
          >
            <div className={`text-xs font-bold mb-2 ${s.active ? "text-[#4880FF]" : "text-gray-400"}`}>
              STEP {s.step}
            </div>
            <p className={`font-semibold text-sm ${s.active ? "text-[#4880FF]" : "text-gray-500 dark:text-gray-400"}`}>
              {s.title}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{s.desc}</p>
          </div>
        ))}
      </motion.div>

      {/* CTA or inline form */}
      {!showForm ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-16 shadow-sm text-center"
        >
          <div className="flex justify-center mb-8">
            <div className="w-28 h-28 bg-[#4880FF]/10 dark:bg-[#4880FF]/20 rounded-full flex items-center justify-center ring-8 ring-[#4880FF]/5">
              <ShoppingBag className="w-14 h-14 text-[#4880FF]" strokeWidth={1.5} />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-3">
            Agency Profile Required
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8 leading-relaxed">
            To start managing paid ad campaigns, you first need to configure your agency profile.
            It only takes a moment — let&paos;s get set up.
          </p>
          <button
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-full font-medium text-sm shadow-lg shadow-[#4880FF]/25 transition-all hover:-translate-y-0.5"
          >
            <Settings className="w-5 h-5" strokeWidth={2.5} />
            <span>Configure Agency Profile</span>
          </button>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 p-6 shadow-sm"
        >
          {/* inline ProfileSettings — on save we complete the wizard */}
          <ProfileSettings
            onSave={(profile) => {
              toast.success("Agency profile created! Welcome to Paid Ads.");
              onComplete(profile);
            }}
          />
        </motion.div>
      )}
    </div>
  );
}

// ─── Main Workspace ───────────────────────────────────────────────────────────
function PaidAdsWorkspace({ profile: initialProfile }: { profile: PaidAdsProfile }) {
  const [profile,       setProfile]       = useState<PaidAdsProfile>(initialProfile);
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>("List of Ads");
  const [activeAdsTab,  setActiveAdsTab]  = useState<AdsSubTabType>("individual");

  const agencyStats = {
    totalAds: 12,
    active:   8,
    drafts:   4,
    views:    "69.9K",
  };

  return (
    <>
      {/* ── Profile Card ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
      >
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Logo */}
            <div className="w-24 h-24 rounded-xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 shrink-0 overflow-hidden">
              {profile.image ? (
                <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#4880FF]/10">
                  <span className="text-3xl font-bold text-[#4880FF]">
                    {profile.name ? profile.name.charAt(0).toUpperCase() : "A"}
                  </span>
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profile.name || "Your Agency"}
                </h1>
                <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 text-xs font-semibold text-[#4880FF] ring-1 ring-inset ring-[#4880FF]/20">
                  <CheckCircle2 className="w-3 h-3 mr-1" /> Verified Agency
                </span>
              </div>

              {profile.description && (
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed max-w-3xl">
                  {profile.description}
                </p>
              )}

              {/* Stats */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400 pt-1">
                {[
                  { icon: <PlaySquare className="w-4 h-4 text-gray-400" />, value: agencyStats.totalAds, label: "Total Ads" },
                  { icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>, value: agencyStats.active, label: "Active" },
                  { icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>, value: agencyStats.drafts, label: "Drafts" },
                  { icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>, value: agencyStats.views, label: "Views" },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    {s.icon}
                    <span>
                      <strong className="text-gray-900 dark:text-white">{s.value}</strong>{" "}
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="px-6 border-t border-slate-100 dark:border-gray-800 bg-slate-50/50 dark:bg-gray-900/50">
          <div className="flex gap-6">
            {(["List of Ads", "Profile Setting"] as MainTabType[]).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveMainTab(tab)}
                className={`py-3 text-sm font-semibold transition-all border-b-2 -mb-[1px] ${
                  activeMainTab === tab
                    ? "text-[#4880FF] border-[#4880FF]"
                    : "text-slate-500 border-transparent hover:text-slate-900 dark:hover:text-white hover:border-slate-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* ── Ads Sub-tab bar (only in List of Ads mode) ── */}
      <AnimatePresence>
        {activeMainTab === "List of Ads" && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-gray-900 rounded-xl border border-slate-200 dark:border-gray-800 mb-6 shadow-sm overflow-hidden"
          >
            <div className="flex items-center px-4 py-3 gap-2 overflow-x-auto">
              {ADS_SUB_TABS.map((tab, i) => {
                const Icon  = tab.icon;
                const active = activeAdsTab === tab.value;
                return (
                  <Fragment key={tab.value}>
                    {i > 0 && (
                      <div className="h-5 w-px bg-slate-200 dark:bg-gray-700 shrink-0" />
                    )}
                    <button
                      onClick={() => setActiveAdsTab(tab.value)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                        active
                          ? "bg-[#4880FF]/10 text-[#4880FF] ring-1 ring-[#4880FF]/30"
                          : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Icon className="w-4 h-4" strokeWidth={2.5} />
                      <div className="text-left">
                        <span className="block leading-tight">{tab.label}</span>
                        <span className="text-[10px] text-gray-400 hidden lg:block leading-tight">
                          {tab.sublabel}
                        </span>
                      </div>
                    </button>
                  </Fragment>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Content ── */}
      <AnimatePresence mode="wait">
        {activeMainTab === "List of Ads" && (
          <motion.div
            key={`ads-${activeAdsTab}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeAdsTab === "individual" && <IndividualAds />}
            {activeAdsTab === "packages"   && (
              <AdPackages onAddPackage={() => setActiveAdsTab("individual")} />
            )}
            {activeAdsTab === "pricing"    && <MetricPricing />}
            {activeAdsTab === "bundles"    && (
              <BundlesOffers onAddBundle={() => setActiveAdsTab("packages")} />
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
            className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 p-6 shadow-sm"
          >
            <ProfileSettings
              initialData={profile}
              onSave={updated => {
                setProfile(updated);
                toast.success("Profile updated!");
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// ─── Page Root ────────────────────────────────────────────────────────────────
export default function AdManagementPage() {
  const [step,    setStep]    = useState<SetupStep>("loading");
  const [profile, setProfile] = useState<PaidAdsProfile | null>(null);
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "user@cineartery.com",
    role: "Admin",
    accountType: "Agency",
  });

  // ── Initialise ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const info = getUserInfo();
    setUserInfo(info);
    initPage();
  }, []);

  const initPage = async () => {
    setStep("loading");
    try {
      const profileData = await paidAdsProfileAPI.getProfile();

      if (!profileData || !profileData.id) {
        // No profile yet — show the setup wizard
        console.log("ℹ️ No paid-ads profile — showing setup wizard");
        setStep("profile_setup");
        return;
      }

      const hasRequiredFields = profileData.name && profileData.name.trim() !== "";
      if (!hasRequiredFields) {
        // Profile exists but incomplete
        console.log("ℹ️ Paid-ads profile incomplete — showing setup wizard");
        setStep("profile_setup");
        return;
      }

      setProfile(profileData);
      setStep("complete");
    } catch (error) {
      console.error("Error initialising paid-ads workspace:", error);
      // If auth error, let AgencyTopBar handle redirect.
      // Otherwise fall back to setup wizard so the user can try again.
      setStep("profile_setup");
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (step === "loading") {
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
                Loading your Paid Ads workspace…
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // ── Setup Wizard ─────────────────────────────────────────────────────────────
  if (step === "profile_setup") {
    return (
      <>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className={`flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950 ${inter.className}`}>
          <div className="p-4 md:p-6 max-w-5xl mx-auto">
            <PaidAdsSetupWizard
              onComplete={(newProfile) => {
                setProfile(newProfile);
                setStep("complete");
              }}
            />
          </div>
        </main>
      </>
    );
  }

  // ── Full Workspace ────────────────────────────────────────────────────────────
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
          <PaidAdsWorkspace profile={profile!} />
        </div>
      </main>
    </>
  );
}