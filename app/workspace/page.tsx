// app/workspace/page.tsx - FIX PUBLICATION PROFILE CARD VISIBILITY

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Settings, List, Eye } from "lucide-react";
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';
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
import Image from 'next/image';

type TabType = "Normal Ads" | "Packages" | "Bundles" | "Offers";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules" | "GST Settings" | "Publication Profile";
type ViewType = "Manage Settings" | "List of Ads" | "Live Preview";

export default function WorkspacePage() {
  const [activeTab, setActiveTab] = useState<TabType>("Normal Ads");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("Ad Formats");
  const [activeView, setActiveView] = useState<ViewType>("Manage Settings");
  const [refreshKey, setRefreshKey] = useState(0);
  const [customAdPricing, setCustomAdPricing] = useState("26");
  const [userInfo, setUserInfo] = useState({
    name: 'User',
    email: 'user@cineartery.com',
    role: 'Admin',
    accountType: 'Agency',
  });

  // Publication profile data
  const [publicationData, setPublicationData] = useState<PublicationDetailsData>({
    newspaperName: 'Daily Karnataka',
    establishedYear: '1984',
    language: 'Kannada',
    schedule: 'Daily Morning',
    readership: '1.2 Million',
    circulation: '450,000',
    description: 'Leading Kannada newspaper with extensive reach across Karnataka. Specializing in breaking news, politics, and business coverage.',
    logo: '',
  });

  const tabs: TabType[] = ["Normal Ads", "Packages", "Bundles", "Offers"];
  const subTabs: SubTabType[] = [
    "Ad Formats", 
    "Positions", 
    "Pricing Rules", 
    "GST Settings", 
    "Publication Profile"
  ];
  const views: { name: ViewType; icon: any }[] = [
    { name: "Manage Settings", icon: Settings },
    { name: "List of Ads", icon: List },
    { name: "Live Preview", icon: Eye },
  ];

  useEffect(() => {
    loadSettings();
    // Get user info from storage
    const info = getUserInfo();
    setUserInfo(info);
    
    // TODO: Load publication data from API
    // loadPublicationData();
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

  const handleViewChange = (view: ViewType) => {
    setActiveView(view);
    if (view === "List of Ads" || view === "Live Preview") {
      setRefreshKey((prev) => prev + 1);
    }
  };

  const handleSubTabChange = (subTab: SubTabType) => {
    setActiveSubTab(subTab);
    setRefreshKey((prev) => prev + 1);
  };

  const handleGSTSave = (gstRate: number) => {
    console.log('GST Rate saved:', gstRate);
    toast.success('GST configuration saved successfully');
    // TODO: Add API call to save GST rate
  };

  const handlePublicationSave = (details: PublicationDetailsData) => {
    console.log('Publication details saved:', details);
    setPublicationData(details);
    toast.success('Publication details saved successfully');
    // TODO: Add API call to save publication details
  };

  // Check if profile is complete
  const isProfileComplete = 
    publicationData.newspaperName &&
    publicationData.establishedYear &&
    publicationData.language &&
    publicationData.schedule &&
    publicationData.readership &&
    publicationData.circulation &&
    publicationData.description;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <SocialMediaSidebar />

      <div className="flex-1 flex flex-col">
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        <main className="flex-1 p-4 md:p-6 mt-16">
          {/* Publication Profile Card - Always at Top */}
          {isProfileComplete && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden mb-6 shadow-sm"
            >
              <div className="p-4 md:p-6">
                <div className="flex flex-col md:flex-row items-start gap-4 md:gap-6">
                  {/* Logo */}
                  <div className="w-20 h-20 md:w-32 md:h-32 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {publicationData.logo ? (
                      <Image
                        src={publicationData.logo}
                        alt={publicationData.newspaperName}
                        width={128}
                        height={128}
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-2xl md:text-4xl font-bold text-gray-400 dark:text-gray-600">
                        {publicationData.newspaperName.charAt(0)}
                      </span>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
                      {publicationData.newspaperName}
                    </h2>
                    <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-3 md:mb-4">
                      {publicationData.description}
                    </p>

                    {/* Stats */}
                    <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm">
                      <div className="flex items-center gap-1.5 md:gap-2 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">🌐</span>
                        <span>{publicationData.language}</span>
                      </div>
                      <span className="text-gray-300 dark:text-gray-700">•</span>
                      <div className="flex items-center gap-1.5 md:gap-2 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">📅</span>
                        <span>{publicationData.schedule}</span>
                      </div>
                      <span className="text-gray-300 dark:text-gray-700">•</span>
                      <div className="flex items-center gap-1.5 md:gap-2 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">👥</span>
                        <span>{publicationData.readership} Readership</span>
                      </div>
                      <span className="text-gray-300 dark:text-gray-700 hidden sm:inline">•</span>
                      <div className="flex items-center gap-1.5 md:gap-2 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">📰</span>
                        <span>{publicationData.circulation} Circulation</span>
                      </div>
                      <span className="text-gray-300 dark:text-gray-700 hidden sm:inline">•</span>
                      <div className="flex items-center gap-1.5 md:gap-2 text-gray-600 dark:text-gray-400">
                        <span className="font-semibold">Est.</span>
                        <span>{publicationData.establishedYear}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Main Content Area */}
          {activeView === "Manage Settings" && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4 md:p-6 mb-6">
              {/* Tabs */}
              <div className="flex flex-wrap gap-2 mb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Views */}
              <div className="flex flex-wrap gap-3 mb-6">
                {views.map((view) => (
                  <button
                    key={view.name}
                    onClick={() => handleViewChange(view.name)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                      activeView === view.name
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                        : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    {view.name}
                  </button>
                ))}
              </div>

              {/* Sub Tabs */}
              <div className="flex gap-6 border-b border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
                {subTabs.map((subTab) => (
                  <button
                    key={subTab}
                    onClick={() => handleSubTabChange(subTab)}
                    className={`pb-3 text-sm font-medium transition-colors relative whitespace-nowrap ${
                      activeSubTab === subTab
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    {subTab}
                    {activeSubTab === subTab && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Custom Ad Pricing - Only show for Ad Formats, Positions, Pricing Rules */}
              {["Ad Formats", "Positions", "Pricing Rules"].includes(activeSubTab) && (
                <div className="flex justify-end items-center gap-3 mb-6">
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Custom Ad Pricing:
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={customAdPricing}
                    onChange={(e) => handlePricingChange(e.target.value)}
                    className="w-20 px-3 py-1.5 text-sm font-bold text-gray-900 dark:text-white bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    ₹/sq cm
                  </span>
                </div>
              )}
            </div>
          )}

          {(activeView === "List of Ads" || activeView === "Live Preview") && (
            <div className="mb-6">
              {/* Tabs */}
              <div className="flex flex-wrap gap-2 mb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Views */}
              <div className="flex flex-wrap gap-3">
                {views.map((view) => (
                  <button
                    key={view.name}
                    onClick={() => handleViewChange(view.name)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                      activeView === view.name
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400"
                        : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    {view.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Content based on Active View and Sub Tab */}
          {activeView === "Manage Settings" && (
            <motion.div
              key={`${activeSubTab}-${refreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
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

              {activeSubTab === "GST Settings" && (
                <GSTConfiguration
                  onSave={handleGSTSave}
                  initialGSTRate={5}
                />
              )}

              {activeSubTab === "Publication Profile" && (
                <PublicationDetails
                  onSave={handlePublicationSave}
                  initialData={publicationData}
                />
              )}
            </motion.div>
          )}

          {activeView === "List of Ads" && (
            <motion.div
              key={`list-${refreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ListOfAdsSection refreshTrigger={refreshKey} />
            </motion.div>
          )}

          {activeView === "Live Preview" && (
            <motion.div
              key={`preview-${refreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <LivePreviewSection refreshTrigger={refreshKey} />
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}