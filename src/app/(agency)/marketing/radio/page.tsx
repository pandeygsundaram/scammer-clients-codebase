// app/radio/page.tsx - WITH PROFILE SETTINGS FLOW

"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { CreateAdsTab } from "@/features/radio/components/CreateAdsTab";
import { TimeSlotsTab } from "@/features/radio/components/TimeSlotsTab";
import { LivePreviewTab } from "@/features/radio/components/LivePreviewTab";
import { DayWiseRatesTab } from "@/features/radio/components/DayWiseRatesTab";
import { ListOfAdsTab } from "@/features/radio/components/ListOfAdsTab";
import {
  RadioStationDetails,
  RadioStationData,
} from "@/features/radio/components/RadioStationDetails";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { useUserStore } from "@/store/useUserStore";
import { getUserInfo } from "@/lib/utils/getUserInfo";

import { radioProfileAPI } from "@/lib/api/PublicationProfiles/radioProfileAPI";
import { userAccountAPI } from "@/lib/api/userAccountAPI";
import {
  List,
  Settings as SettingsIcon,
  Eye,
  Radio as RadioIcon,
} from "lucide-react";
import { Toaster } from "react-hot-toast";
import toast from "react-hot-toast";

type SetupStep = "profile_settings" | "station_profile" | "complete";

export default function RadioAdManagementPage() {
  const [activeMainTab, setActiveMainTab] = useState("normal-ads");
  const [activeSubTab, setActiveSubTab] = useState("create-ads");
  const [activeActionButton, setActiveActionButton] =
    useState("manage-settings");
  const { profile: userInfo, setInitialProfile } = useUserStore();


  // Setup flow state
  const [currentStep, setCurrentStep] = useState<SetupStep>("complete");
  const [isLoadingSetup, setIsLoadingSetup] = useState(true);

  // Radio station profile data
  const [stationData, setStationData] = useState<RadioStationData>({
    stationName: "",
    frequency: "",
    city: "",
    cityId: "",
    language: "",
    languageId: "",
    stationType: "",
    totalListeners: "",
    description: "",
    minDuration: "10",
    logo: "",
  });

  useEffect(() => {
    initializeWorkspace();
    const info = getUserInfo();
    setInitialProfile({
      name: info.name,
      email: info.email,
      role: info.role,
    });

  }, []);

  const initializeWorkspace = async () => {
    try {
      setIsLoadingSetup(true);

      // Check profile settings completion
      const profileSettings = await userAccountAPI.getProfile();
      const isProfileComplete =
        userAccountAPI.isProfileComplete(profileSettings);

      if (!isProfileComplete) {
        console.log(
          "ℹ️ Profile settings incomplete - showing profile settings",
        );
        setCurrentStep("profile_settings");
        setIsLoadingSetup(false);
        return;
      }

      // Check radio station profile completion
      const radioProfile = await radioProfileAPI.getProfile();

      if (!radioProfile || !radioProfile.id) {
        console.log("ℹ️ No radio station profile - showing station setup");
        setCurrentStep("station_profile");
        setIsLoadingSetup(false);
        return;
      }

      const hasRequiredFields =
        radioProfile.name && radioProfile.name.trim() !== "";

      if (!hasRequiredFields) {
        console.log(
          "ℹ️ Radio station profile incomplete - showing station setup",
        );
        setCurrentStep("station_profile");
        setIsLoadingSetup(false);
        return;
      }

      // Both complete - load workspace
      await loadRadioProfile();
      setCurrentStep("complete");
    } catch (error) {
      console.error("Error initializing workspace:", error);
      setCurrentStep("profile_settings");
    } finally {
      setIsLoadingSetup(false);
    }
  };

  const loadRadioProfile = async () => {
    try {
      const profile = await radioProfileAPI.getProfile();

      if (!profile || !profile.id) {
        return;
      }

      const cityName = profile.city?.name || "";
      const cityId = profile.city?.id || "";
      const languageName = profile.primary_language?.name || "";
      const languageId = profile.primary_language?.id || "";

      const loadedData: RadioStationData = {
        stationName: profile.name || "",
        frequency: profile.frequency || "",
        city: cityName,
        cityId: cityId,
        language: languageName,
        languageId: languageId,
        stationType: profile.station_type || "",
        totalListeners: profile.total_listeners || "",
        description: profile.description || "",
        minDuration: profile.min_duration?.toString() || "10",
        logo: profile.image || "",
      };

      setStationData(loadedData);
      console.log("✅ Radio station profile loaded:", loadedData);
    } catch (error) {
      console.error("Error loading radio station profile:", error);
    }
  };

  const handleStationSave = (details: RadioStationData) => {
    console.log("✅ Radio station details saved, updating state:", details);
    setStationData(details);

    setCurrentStep("complete");
    toast.success("Radio station profile created! Your workspace is ready.");
  };

  const handleStationUpdate = (details: RadioStationData) => {
    setStationData(details);
  };

  const handleProfileSettingsComplete = () => {
    console.log("✅ Profile settings complete, moving to station profile");
    setCurrentStep("station_profile");
  };

  // Show loading state
  if (isLoadingSetup) {
    return (
      <>
        <Toaster position="top-right" />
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
              <p className="text-gray-600 dark:text-gray-400">
                Loading workspace...
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  // PROFILE SETTINGS STEP
  if (currentStep === "profile_settings") {
    return (
      <>
        <Toaster position="top-right" />
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
          <div className="p-4 md:p-6">
            <ProfileSettings
              onComplete={handleProfileSettingsComplete}
              isInitialSetup={true}
            />
          </div>
        </main>
      </>
    );
  }

  // STATION PROFILE STEP
  if (currentStep === "station_profile") {
    return (
      <>
        <Toaster position="top-right" />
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
                  <RadioIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Setup Your Radio Station
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Configure your radio station details to start managing your
                    ad inventory.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Station Details Form */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <RadioStationDetails
                onSave={handleStationSave}
                onUpdate={handleStationUpdate}
                initialData={stationData}
                isInitialSetup={true}
              />
            </motion.div>
          </div>
        </main>
      </>
    );
  }

  // MAIN WORKSPACE INTERFACE
  return (
    <>
      <Toaster position="top-right" />

      <AgencyTopBar
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto pt-16">
        {/* Station Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-6"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex items-start gap-6">
              {/* Logo */}
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden shadow-lg">
                {stationData.logo ? (
                  <img
                    src={stationData.logo}
                    alt={stationData.stationName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <RadioIcon className="w-12 h-12 text-white" />
                )}
              </div>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stationData.stationName || "Radio Station Name"}
                  </h2>
                  {stationData.frequency && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300">
                      {stationData.frequency} MHz
                    </span>
                  )}
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                  {stationData.description || "No description provided"}
                </p>

                {/* Stats Row */}
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  {stationData.city && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📍</span>
                      <span className="font-medium">{stationData.city}</span>
                    </div>
                  )}
                  {stationData.language && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🌐</span>
                      <span className="font-medium">
                        {stationData.language}
                      </span>
                    </div>
                  )}
                  {stationData.stationType && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🎵</span>
                      <span className="font-medium capitalize">
                        {stationData.stationType}
                      </span>
                    </div>
                  )}
                  {stationData.totalListeners && (
                    <div className="flex items-center gap-2">
                      <span className="text-lg">👥</span>
                      <span className="font-medium">
                        {stationData.totalListeners}M Listeners
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Page Header with Tabs */}
        <div className="bg-white px-6 pt-6 pb-0">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Workspace</h1>
            <p className="text-sm text-gray-600 mb-6">
              Your central hub for creating, tracking, and managing radio ads,
              packages, and promotions.
            </p>

            {/* Main Tabs */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => setActiveMainTab("normal-ads")}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === "normal-ads"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Normal Ads
                {activeMainTab === "normal-ads" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab("packages")}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === "packages"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Packages
                {activeMainTab === "packages" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab("bundles")}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === "bundles"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Bundles
                {activeMainTab === "bundles" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
              <button
                onClick={() => setActiveMainTab("profile-setting")}
                className={`pb-3 text-sm font-medium transition-colors relative ${
                  activeMainTab === "profile-setting"
                    ? "text-gray-900"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Profile Setting
                {activeMainTab === "profile-setting" && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gray-900"></div>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons Bar */}
        {activeMainTab === "normal-ads" && (
          <div className="bg-white border-t border-gray-200 px-6 py-4">
            <div className="max-w-7xl mx-auto">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveActionButton("list-of-ads")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeActionButton === "list-of-ads"
                      ? "bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <List className="w-4 h-4" />
                  List of Ads
                </button>

                <button
                  onClick={() => setActiveActionButton("manage-settings")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeActionButton === "manage-settings"
                      ? "bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <SettingsIcon className="w-4 h-4" />
                  Manage settings
                </button>

                <button
                  onClick={() => setActiveActionButton("live-preview")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeActionButton === "live-preview"
                      ? "bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100"
                      : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  Live Preview
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sub Tabs */}
        {activeMainTab === "normal-ads" &&
          activeActionButton === "manage-settings" && (
            <div className="bg-white px-6 py-4">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setActiveSubTab("create-ads")}
                    className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                      activeSubTab === "create-ads"
                        ? "border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50"
                        : "font-medium text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Create Ads
                  </button>

                  <button
                    onClick={() => setActiveSubTab("time-slots")}
                    className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                      activeSubTab === "time-slots"
                        ? "border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50"
                        : "font-medium text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Time Slots
                  </button>

                  <button
                    onClick={() => setActiveSubTab("day-wise-rates")}
                    className={`px-5 py-2.5 text-sm relative transition-all duration-300 ${
                      activeSubTab === "day-wise-rates"
                        ? "border border-blue-600 rounded-lg shadow-sm bg-white font-semibold text-blue-600 hover:bg-blue-50"
                        : "font-medium text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    Day wise Rates
                  </button>
                </div>
              </div>
            </div>
          )}

        {/* Content */}
        <div className="px-6 py-6">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {activeMainTab === "normal-ads" && (
                <>
                  {activeActionButton === "live-preview" && (
                    <motion.div
                      key="live-preview"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <LivePreviewTab />
                    </motion.div>
                  )}

                  {activeActionButton === "list-of-ads" && (
                    <motion.div
                      key="list-of-ads"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <ListOfAdsTab />
                    </motion.div>
                  )}

                  {activeActionButton === "manage-settings" && (
                    <>
                      {activeSubTab === "create-ads" && (
                        <motion.div
                          key="create-ads"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <CreateAdsTab />
                        </motion.div>
                      )}
                      {activeSubTab === "time-slots" && (
                        <motion.div
                          key="time-slots"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <TimeSlotsTab />
                        </motion.div>
                      )}
                      {activeSubTab === "day-wise-rates" && (
                        <motion.div
                          key="day-wise-rates"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                        >
                          <DayWiseRatesTab />
                        </motion.div>
                      )}
                    </>
                  )}
                </>
              )}

              {activeMainTab === "packages" && (
                <motion.div
                  key="packages"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-lg border border-gray-200 p-12 text-center"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Packages
                  </h3>
                  <p className="text-sm text-gray-600">
                    Package management coming soon
                  </p>
                </motion.div>
              )}

              {activeMainTab === "bundles" && (
                <motion.div
                  key="bundles"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-lg border border-gray-200 p-12 text-center"
                >
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Bundles
                  </h3>
                  <p className="text-sm text-gray-600">
                    Bundle management coming soon
                  </p>
                </motion.div>
              )}

              {activeMainTab === "profile-setting" && (
                <motion.div
                  key="profile-setting"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <RadioStationDetails
                    onSave={handleStationSave}
                    onUpdate={handleStationUpdate}
                    initialData={stationData}
                    isInitialSetup={false}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </>
  );
}
