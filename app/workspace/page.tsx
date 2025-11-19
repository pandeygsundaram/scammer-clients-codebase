"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Settings, List, Eye, Bug } from "lucide-react";
import WorkspaceSidebar from "@/components/workspace/WorkspaceSidebar";
import WorkspaceHeader from "@/components/workspace/WorkspaceHeader";
import AdFormatForm from "@/components/workspace/ad-formats/AdFormatForm";
import AdFormatList from "@/components/workspace/ad-formats/AdFormatList";
import PositionsSection from "@/components/workspace/positions/PositionsSection";
import PricingRulesSection from "@/components/workspace/pricing-rules/PricingRulesSection";
import ListOfAdsSection from "@/components/workspace/list-of-ads/ListOfAdsSection";
import LivePreviewSection from "@/components/workspace/live-preview/LivePreviewSection";
import ApiTestPanel from "@/components/workspace/api-test/ApiTestPanel";
import { workspaceSettingsAPI } from "@/lib/api/workspaceSettings";

type TabType = "Normal Ads" | "Packages" | "Bundles" | "Offers";
type SubTabType = "Ad Formats" | "Positions" | "Pricing Rules";
type ViewType =
  | "Manage Settings"
  | "List of Ads"
  | "Live Preview"
  | "API Testing";

export default function WorkspacePage() {
  const [activeTab, setActiveTab] = useState<TabType>("Normal Ads");
  const [activeSubTab, setActiveSubTab] = useState<SubTabType>("Ad Formats");
  const [activeView, setActiveView] = useState<ViewType>("Manage Settings");
  const [refreshKey, setRefreshKey] = useState(0);
  const [customAdPricing, setCustomAdPricing] = useState("26");

  const tabs: TabType[] = ["Normal Ads", "Packages", "Bundles", "Offers"];
  const subTabs: SubTabType[] = ["Ad Formats", "Positions", "Pricing Rules"];
  const views: { name: ViewType; icon: any }[] = [
    { name: "Manage Settings", icon: Settings },
    { name: "List of Ads", icon: List },
    { name: "Live Preview", icon: Eye },
    { name: "API Testing", icon: Bug },
  ];

  useEffect(() => {
    loadSettings();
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
    // Trigger refresh when switching to List of Ads or Live Preview
    if (view === "List of Ads" || view === "Live Preview") {
      setRefreshKey((prev) => prev + 1);
    }
  };

  const handleSubTabChange = (subTab: SubTabType) => {
    setActiveSubTab(subTab);
    // Trigger refresh when switching sub tabs
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <WorkspaceSidebar />

      <div className="flex-1 flex flex-col">
        <WorkspaceHeader />

        <main className="flex-1 p-4 md:p-6">
          {activeView === "Manage Settings" && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-4 md:p-6 mb-6">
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

              <div className="flex flex-wrap gap-3 mb-6">
                {views.map((view) => (
                  <button
                    key={view.name}
                    onClick={() => handleViewChange(view.name)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border-2 transition-all ${
                      activeView === view.name
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                        : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                    }`}
                  >
                    <view.icon className="w-4 h-4" />
                    {view.name}
                  </button>
                ))}
              </div>

              <div className="flex gap-6 border-b border-gray-200 dark:border-gray-800 mb-6">
                {subTabs.map((subTab) => (
                  <button
                    key={subTab}
                    onClick={() => handleSubTabChange(subTab)}
                    className={`pb-3 text-sm font-medium transition-colors relative ${
                      activeSubTab === subTab
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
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
                        ? "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-300 dark:border-gray-700 shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800"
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
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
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

          {activeView === "Manage Settings" && (
            <motion.div
              key={`${activeSubTab}-${refreshKey}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeSubTab === "Ad Formats" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="bg-gradient-to-r from-pink-50 to-purple-50 dark:bg-gray-600 dark:bg-none rounded-lg p-4 mb-4">
                      <h2 className="text-[16px] font-normal text-gray-900 dark:text-white mb-1 mt-1">
                        Add New Format
                      </h2>
                    </div>
                    <AdFormatForm onSuccess={handleFormatSuccess} />
                  </div>

                  <div>
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-4">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        Recently Added
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Last 10 formats added to the system
                      </p>
                    </div>
                    <div className="bg-white dark:bg-gray-900 rounded-lg p-6">
                      <AdFormatList refreshTrigger={refreshKey} />
                    </div>
                  </div>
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

          {activeView === "API Testing" && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ApiTestPanel />
            </motion.div>
          )}
        </main>
      </div>
    </div>
  );
}
