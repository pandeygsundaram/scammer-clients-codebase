// app/workspace/page.tsx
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
import { getUserInfo } from "@/lib/utils/getUserInfo";

type TabType = "Normal Ads" | "Packages" | "Bundles" | "Offers";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules";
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

  const tabs: TabType[] = ["Normal Ads", "Packages", "Bundles", "Offers"];
  const subTabs: SubTabType[] = ["Ad Formats", "Positions", "Pricing Rules"];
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

  return (
    <div className="flex min-h-screen bg-gray-50">
      <SocialMediaSidebar />

      <div className="flex-1 flex flex-col">
        <AgencyTopBar 
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />

        <main className="flex-1 p-4 md:p-6 mt-16">
          {activeView === "Manage Settings" && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 md:p-6 mb-6">
              <div className="flex flex-wrap gap-2 mb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? "bg-white text-gray-900 border border-gray-300 shadow-sm"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 mb-6">
                {views.map((view) => (
                  <button
                    key={view.name}
                    onClick={() => handleViewChange(view.name)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                      activeView === view.name
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    {view.name}
                  </button>
                ))}
              </div>

              <div className="flex gap-6 border-b border-gray-200 mb-6">
                {subTabs.map((subTab) => (
                  <button
                    key={subTab}
                    onClick={() => handleSubTabChange(subTab)}
                    className={`pb-3 text-sm font-medium transition-colors relative ${
                      activeSubTab === subTab
                        ? "text-blue-600"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {subTab}
                    {activeSubTab === subTab && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"
                      />
                    )}
                  </button>
                ))}
              </div>

              <div className="flex justify-end items-center gap-3 mb-6">
                <label className="text-sm font-medium text-gray-700">
                  Custom Ad Pricing:
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={customAdPricing}
                  onChange={(e) => handlePricingChange(e.target.value)}
                  className="w-20 px-3 py-1.5 text-sm font-bold text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="text-sm font-medium text-gray-700">
                  ₹/sq cm
                </span>
              </div>
            </div>
          )}

          {(activeView === "List of Ads" || activeView === "Live Preview") && (
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 mb-4">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab
                        ? "bg-white text-gray-900 border border-gray-300 shadow-sm"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                {views.map((view) => (
                  <button
                    key={view.name}
                    onClick={() => handleViewChange(view.name)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                      activeView === view.name
                        ? "border-blue-500 bg-blue-50 text-blue-700"
                        : "border-gray-200 text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    {view.name}
                  </button>
                ))}
              </div>
            </div>
          )}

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