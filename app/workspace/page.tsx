// app/workspace/page.tsx

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, List, Eye, FileText } from "lucide-react";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import AdFormatList from "@/components/workspace/ad-formats/AdFormatList";
import AdFormatForm from "@/components/workspace/ad-formats/AdFormatForm";
import PositionsSection from "@/components/workspace/positions/PositionsSection";
import { workspaceSettingsAPI } from "@/lib/api/workspaceSettings";
import PricingRulesSection from "@/components/workspace/pricing-rules/PricingRulesSection";
import ListOfAdsSection from "@/components/workspace/list-of-ads/ListOfAdsSection";
import LivePreviewSection from "@/components/workspace/live-preview/LivePreviewSection";
import { GSTConfiguration } from '@/components/workspace/newspaper/GSTConfiguration';
import { PublicationDetails, PublicationDetailsData } from '@/components/workspace/newspaper/PublicationDetails';
import { getUserInfo } from "@/lib/utils/getUserInfo";
import toast from "react-hot-toast";

type MainTabType = "List of Ads" | "Profile Setting";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Slab";
type ListOfAdsSubTab = "List of Ads" | "Manage Settings" | "Live Preview";

export default function WorkspacePage() {
  const [activeMainTab, setActiveMainTab] = useState<MainTabType>("List of Ads");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("Ad Formats");
  const [activeListOfAdsSubTab, setActiveListOfAdsSubTab] = useState<ListOfAdsSubTab>("Manage Settings");
  const [refreshKey, setRefreshKey] = useState(0);
  const [customAdPricing, setCustomAdPricing] = useState("25");
  const [userInfo, setUserInfo] = useState({
    name: 'User',
    email: 'user@cineartery.com',
    role: 'Admin',
    accountType: 'Agency',
  });

  // Publication profile data
  const [publicationData, setPublicationData] = useState<PublicationDetailsData>({
    newspaperName: '',
    establishedYear: '',
    language: '',
    schedule: '',
    readership: '',
    circulation: '',
    description: '',
    logo: '',
  });

  // Check if profile is complete
  const isProfileComplete = 
    publicationData.newspaperName &&
    publicationData.establishedYear &&
    publicationData.language &&
    publicationData.schedule &&
    publicationData.readership &&
    publicationData.circulation &&
    publicationData.description;

  // Show welcome screen if profile not complete
  const [showWelcome, setShowWelcome] = useState(!isProfileComplete);
  const [showInitialForm, setShowInitialForm] = useState(false);

  const subTabs: SubTabType[] = [
    "Ad Formats", 
    "Positions", 
    "Pricing Rules", 
    "GST Slab"
  ];

  useEffect(() => {
    loadSettings();
    const info = getUserInfo();
    setUserInfo(info);
    
    // Load saved publication data from localStorage
    const savedData = localStorage.getItem('publicationData');
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setPublicationData(parsed);
      const isComplete = parsed.newspaperName && parsed.establishedYear && 
        parsed.language && parsed.schedule && parsed.readership && 
        parsed.circulation && parsed.description;
      setShowWelcome(!isComplete);
      setShowInitialForm(false);
    }
  }, []);

  const loadSettings = async () => {
    try {
      const settings = await workspaceSettingsAPI.get();
      setCustomAdPricing(settings.custom_ad_pricing.toString());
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
    console.log('GST Rate saved:', gstRate);
    toast.success('GST configuration saved successfully');
  };

  const handlePublicationSave = (details: PublicationDetailsData) => {
    console.log('Publication details saved:', details);
    setPublicationData(details);
    localStorage.setItem('publicationData', JSON.stringify(details));
    
    if (isProfileComplete) {
      toast.success('Publication details updated successfully');
    } else {
      toast.success('Publication details saved successfully');
    }
    
    setShowWelcome(false);
    setShowInitialForm(false);
    // After saving, show List of Ads with Manage Settings active
    if (!isProfileComplete) {
      setActiveMainTab("List of Ads");
      setActiveListOfAdsSubTab("Manage Settings");
    }
  };

  const handlePublicationUpdate = (details: PublicationDetailsData) => {
    // Real-time update without saving to localStorage or showing toast
    setPublicationData(details);
  };

  const handleStartConfiguration = () => {
    setShowInitialForm(true);
  };

  // Welcome Screen - Initial State
  if (showWelcome && !showInitialForm) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        <main className="flex-1 overflow-y-auto pt-16">
          <div className="p-4 md:p-6">
            {/* Empty State */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 p-12 md:p-16 text-center"
            >
              <div className="max-w-md mx-auto">
                <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileText className="w-12 h-12 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Publication Setup Required
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-8">
                  To begin managing your inventory and ads, please configure your publication details first. It only takes a moment to get started.
                </p>
                <button
                  onClick={handleStartConfiguration}
                  className="px-8 py-3.5 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                >
                  <Settings className="w-5 h-5" />
                  Start Configuration
                </button>
              </div>
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  // Initial Setup Form - After clicking Start Configuration
  // ONLY show publication profile form, no other tabs or navigation
  if (showWelcome && showInitialForm) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-6xl mx-auto">
            {/* Welcome Banner */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm"
            >
              <div className="p-6 md:p-8 flex items-center gap-6">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-blue-100 dark:bg-blue-900 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-8 h-8 md:w-10 md:h-10 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Welcome to your Workspace
                  </h2>
                  <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                    Your digital newsroom is ready. To get started, please set up your publication profile, including circulation metrics and regional settings.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Publication Details Form - ONLY THIS, NO OTHER TABS */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <PublicationDetails
                onSave={handlePublicationSave}
                initialData={publicationData}
                isInitialSetup={true}
              />
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  // Main Workspace Interface (after profile completion)
  return (
    <>
      <AgencyTopBar 
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      />

      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
        <div className="p-4 md:p-6 max-w-7xl mx-auto">
          {/* Publication Profile Card - Always at Top */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm"
          >
            <div className="p-4 md:p-6">
              <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
                {/* Logo - Simple placeholder */}
                <div className="w-20 h-20 md:w-24 md:h-24 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-3xl md:text-4xl font-bold text-gray-400 dark:text-gray-600">
                    {publicationData.newspaperName ? publicationData.newspaperName.charAt(0) : 'P'}
                  </span>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                        {publicationData.newspaperName || 'Publication Name'}
                      </h2>
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 mt-1">
                        Verified Publication
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {publicationData.description || 'No description provided'}
                  </p>

                  {/* Stats - Only show filled data */}
                  <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                    {publicationData.language && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span>🌐</span>
                          <span>{publicationData.language}</span>
                        </div>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                      </>
                    )}
                    {publicationData.schedule && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span>📅</span>
                          <span>{publicationData.schedule}</span>
                        </div>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                      </>
                    )}
                    {publicationData.readership && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span>👥</span>
                          <span>{publicationData.readership} Readership</span>
                        </div>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                      </>
                    )}
                    {publicationData.circulation && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <span>📰</span>
                          <span>{publicationData.circulation} Circulation</span>
                        </div>
                      </>
                    )}
                    {publicationData.establishedYear && (
                      <>
                        <span className="text-gray-300 dark:text-gray-700">•</span>
                        <span className="text-gray-500 dark:text-gray-500">Est. {publicationData.establishedYear}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs Section */}
            <div className="border-t border-gray-200 dark:border-gray-800">
              {/* Main Tabs - List of Ads and Profile Setting */}
              <div className="px-6 bg-gray-50 dark:bg-gray-900">
                <div className="flex gap-8">
                  <button
                    onClick={() => {
                      setActiveMainTab("List of Ads");
                    }}
                    className={`py-4 text-sm font-semibold transition-colors relative ${
                      activeMainTab === "List of Ads"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    List of Ads
                    {activeMainTab === "List of Ads" && (
                      <motion.div
                        layoutId="mainTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                      />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveMainTab("Profile Setting")}
                    className={`py-4 text-sm font-semibold transition-colors relative ${
                      activeMainTab === "Profile Setting"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    Profile Setting
                    {activeMainTab === "Profile Setting" && (
                      <motion.div
                        layoutId="mainTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                      />
                    )}
                  </button>
                </div>
              </div>

              {/* List of Ads Sub-Navigation - Only shows when List of Ads is active */}
              <AnimatePresence>
                {activeMainTab === "List of Ads" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden"
                  >
                    <div className="flex items-center gap-2 px-6 py-4">
                      <button
                        onClick={() => setActiveListOfAdsSubTab("List of Ads")}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                          activeListOfAdsSubTab === "List of Ads"
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <List className="w-4 h-4" />
                        List of Ads
                      </button>

                      <button
                        onClick={() => setActiveListOfAdsSubTab("Manage Settings")}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                          activeListOfAdsSubTab === "Manage Settings"
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Settings className="w-4 h-4" />
                        Manage Settings
                      </button>

                      <button
                        onClick={() => setActiveListOfAdsSubTab("Live Preview")}
                        className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                          activeListOfAdsSubTab === "Live Preview"
                            ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        Live Preview
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Manage Settings Section - Base Price + Sub-tabs combined */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
              >
                {/* Combined Row: Sub-tabs on left, Base Price on right */}
                <div className="flex items-center justify-between px-6 py-4">
                  {/* Sub Tabs - Left aligned */}
                  <div className="flex gap-8">
                    {subTabs.map((subTab) => (
                      <button
                        key={subTab}
                        onClick={() => handleSubTabChange(subTab)}
                        className={`pb-2 text-sm font-medium transition-colors relative whitespace-nowrap ${
                          activeSubTab === subTab
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                        }`}
                      >
                        {subTab}
                        {activeSubTab === subTab && (
                          <motion.div
                            layoutId="activeSubTab"
                            className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                          />
                        )}
                      </button>
                    ))}
                  </div>

                  {/* Base Price - Right aligned */}
                  <div className="flex items-center gap-3 px-5 py-2.5 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300 dark:border-yellow-700 rounded-lg">
                    <span className="text-sm font-bold text-yellow-900 dark:text-yellow-200">
                      Set Base Price:
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={customAdPricing}
                      onChange={(e) => handlePricingChange(e.target.value)}
                      className="w-20 px-3 py-1.5 text-sm font-bold text-yellow-900 dark:text-yellow-100 bg-white dark:bg-gray-800 border border-yellow-300 dark:border-yellow-600 rounded focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    />
                    <span className="text-sm font-bold text-yellow-900 dark:text-yellow-200">
                      ₹/sq cm
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content Area */}
          <AnimatePresence mode="wait">
            {/* List of Ads Content */}
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "List of Ads" && (
              <motion.div
                key="list-ads-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <ListOfAdsSection refreshTrigger={refreshKey} />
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
                <LivePreviewSection refreshTrigger={refreshKey} />
              </motion.div>
            )}

            {/* Manage Settings Content */}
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
                    <AdFormatForm onSuccess={handleFormatSuccess} />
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
                  <GSTConfiguration
                    onSave={handleGSTSave}
                    initialGSTRate={5}
                  />
                )}
              </motion.div>
            )}

            {/* Publication Profile */}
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
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}