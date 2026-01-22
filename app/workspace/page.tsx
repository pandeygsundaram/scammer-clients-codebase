// app/workspace/page.tsx - WITH NEW USER SETUP FLOW

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, Eye, FileText, Layers, Tag, DollarSign, Info, Newspaper } from "lucide-react";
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
import { agencyProfileAPI } from "@/lib/api/agencyProfile";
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
    languageId: '',
    schedule: '',
    readership: '',
    circulation: '',
    description: '',
    logo: '',
  });

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);
  const [isNewUser, setIsNewUser] = useState(false);
  const [showSetupForm, setShowSetupForm] = useState(false);

  useEffect(() => {
    loadSettings();
    loadPublicationProfile();
    const info = getUserInfo();
    setUserInfo(info);
  }, []);

  // Load publication profile from backend API
  const loadPublicationProfile = async () => {
    try {
      setIsLoadingProfile(true);
      console.log('🔍 Loading publication profile from API...');
      
      const profile = await agencyProfileAPI.getProfile();
      
      // Handle new users with no profile
      if (!profile || !profile.id) {
        console.log('ℹ️ New user - no profile exists yet');
        setIsNewUser(true);
        setIsLoadingProfile(false);
        return;
      }

      // Check if profile has required fields filled
      const hasRequiredFields = profile.name && profile.name.trim() !== '';
      
      if (!hasRequiredFields) {
        console.log('ℹ️ Profile exists but incomplete - showing setup');
        setIsNewUser(true);
        setIsLoadingProfile(false);
        return;
      }
      
      // Profile exists and is complete
      const languageName = profile.languages && profile.languages.length > 0 
        ? profile.languages[0].name 
        : '';
      
      const languageId = profile.languages && profile.languages.length > 0 
        ? profile.languages[0].id 
        : '';

      const loadedData: PublicationDetailsData = {
        newspaperName: profile.name || '',
        establishedYear: profile.estd_year || '',
        language: languageName,
        languageId: languageId,
        schedule: profile.schedule || '',
        readership: profile.readership || '',
        circulation: profile.circulation || '',
        description: profile.description || '',
        logo: profile.image || '',
      };

      setPublicationData(loadedData);
      setIsNewUser(false);
      console.log('✅ Publication profile loaded:', loadedData);
    } catch (error) {
      console.log('ℹ️ No existing profile found or error loading:', error);
      setIsNewUser(true);
    } finally {
      setIsLoadingProfile(false);
    }
  };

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
    console.log('✅ Publication details saved, updating state:', details);
    setPublicationData(details);
    
    // If this was initial setup, mark as complete
    if (isNewUser || showSetupForm) {
      setIsNewUser(false);
      setShowSetupForm(false);
      toast.success('Publication profile created! You can now manage your ads.');
    }
  };

  const handlePublicationUpdate = (details: PublicationDetailsData) => {
    setPublicationData(details);
  };

  const handleStartSetup = () => {
    setShowSetupForm(true);
  };

  // Show loading state
  if (isLoadingProfile) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">Loading workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // NEW USER SETUP SCREEN
  if (isNewUser && !showSetupForm) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto">
            {/* Welcome Card */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                    <Newspaper className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Welcome to your Workspace
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      Your digital newsroom is ready. To get started, please set up your publication profile, including circulation metrics and regional settings.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleStartSetup}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <Settings className="w-5 h-5" />
                  Setup Publication
                </button>
              </div>
            </motion.div>

            {/* Publication Setup Required Card */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-12 shadow-sm"
            >
              <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="w-24 h-24 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-6">
                  <Newspaper className="w-12 h-12 text-blue-500 dark:text-blue-400" />
                </div>
                
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                  Publication Setup Required
                </h2>
                
                <p className="text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                  To begin managing your inventory and ads, please configure your publication details first. It only takes a moment to get started.
                </p>
                
                <button
                  onClick={handleStartSetup}
                  className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all transform hover:scale-105 flex items-center gap-3 shadow-lg shadow-blue-600/25"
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

  // INITIAL SETUP FORM (for new users who clicked "Start Configuration")
  if (showSetupForm) {
    return (
      <>
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6 max-w-5xl mx-auto">
            {/* Welcome Card */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 mb-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                  <Newspaper className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Welcome to your Workspace
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Your digital newsroom is ready. To get started, please set up your publication profile, including circulation metrics and regional settings.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Publication Details Form */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <PublicationDetails
                onSave={handlePublicationSave}
                onUpdate={handlePublicationUpdate}
                initialData={publicationData}
                isInitialSetup={true}
              />
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  // MAIN WORKSPACE INTERFACE (for users with completed profile)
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
          {/* Publication Profile Card */}  
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm w-full"
          >
            <div className="p-6">
              <div className="flex items-start gap-6">
                {/* Logo */}
                <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {publicationData.logo ? (
                    <img 
                      src={publicationData.logo} 
                      alt={publicationData.newspaperName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-bold text-gray-400 dark:text-gray-600">
                      {publicationData.newspaperName ? publicationData.newspaperName.charAt(0) : 'P'}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {publicationData.newspaperName || 'Publication Name'}
                    </h2>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300">
                      Verified Publication
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                    {publicationData.description || 'No description provided'}
                  </p>

                  {/* Stats Row */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    {publicationData.language && (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">🌐</span>
                        <span className="font-medium">{publicationData.language}</span>
                      </div>
                    )}
                    {publicationData.schedule && (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">📅</span>
                        <span className="font-medium">{publicationData.schedule}</span>
                      </div>
                    )}
                    {publicationData.readership && (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">👥</span>
                        <span className="font-medium">{publicationData.readership} Readership</span>
                      </div>
                    )}
                    {publicationData.circulation && (
                      <div className="flex items-center gap-2">
                        <span className="text-lg">📰</span>
                        <span className="font-medium">{publicationData.circulation} Circulation</span>
                      </div>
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

            {/* Main Navigation Tabs */}
            <div className="border-t border-gray-100 dark:border-gray-800 px-6">
              <div className="flex gap-1">
                <button
                  onClick={() => setActiveMainTab("List of Ads")}
                  className={`px-6 py-3.5 text-sm font-semibold transition-colors relative ${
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
                  className={`px-6 py-3.5 text-sm font-semibold transition-colors relative ${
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
          </motion.div>

          {/* List of Ads Sub-Navigation */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm w-full"
              >
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setActiveListOfAdsSubTab("List of Ads")}
                    className={`relative flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                      activeListOfAdsSubTab === "List of Ads"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                    List of Ads
                    {activeListOfAdsSubTab === "List of Ads" && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-blue-600 dark:bg-blue-400 rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveListOfAdsSubTab("Manage Settings")}
                    className={`relative flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                      activeListOfAdsSubTab === "Manage Settings"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
                    }`}
                  >
                    <Settings className="w-4 h-4" />
                    Manage Settings
                    {activeListOfAdsSubTab === "Manage Settings" && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-28 h-[3px] bg-blue-600 dark:bg-blue-400 rounded-full" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveListOfAdsSubTab("Live Preview")}
                    className={`relative flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-colors ${
                      activeListOfAdsSubTab === "Live Preview"
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-500 dark:text-gray-400 hover:text-gray-700"
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                    Live Preview
                    {activeListOfAdsSubTab === "Live Preview" && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] bg-blue-600 dark:bg-blue-400 rounded-full" />
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Manage Settings Navigation + Base Price */}
          <AnimatePresence>
            {activeMainTab === "List of Ads" && activeListOfAdsSubTab === "Manage Settings" && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 mb-6 shadow-sm"
              >
                <div className="flex items-center justify-between px-6 py-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSubTabChange("Ad Formats")}
                      className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSubTab === "Ad Formats"
                          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Layers className="w-4 h-4" />
                      Ad Formats
                    </button>

                    <button
                      onClick={() => handleSubTabChange("Positions")}
                      className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSubTab === "Positions"
                          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Tag className="w-4 h-4" />
                      Positions
                    </button>

                    <button
                      onClick={() => handleSubTabChange("Pricing Rules")}
                      className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSubTab === "Pricing Rules"
                          ? "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <DollarSign className="w-4 h-4" />
                      Pricing Rules
                    </button>

                    <button
                      onClick={() => handleSubTabChange("GST Slab")}
                      className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                        activeSubTab === "GST Slab"
                          ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                    >
                      <Info className="w-4 h-4" />
                      GST Slab
                    </button>
                  </div>

                  <div className="flex items-center gap-3 px-5 py-2.5 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <span className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      Set Base Price:
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={customAdPricing}
                      onChange={(e) => handlePricingChange(e.target.value)}
                      className="w-20 px-3 py-1.5 text-sm font-bold text-amber-900 dark:text-amber-100 bg-white dark:bg-gray-800 border border-amber-300 dark:border-amber-600 rounded focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                    <span className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      ₹ / sq cm
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content Area */}
          <AnimatePresence mode="wait">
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
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </>
  );
}
