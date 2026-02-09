// components/workspace/hoardings/HoardingPublicationDetails.tsx

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Inter } from "next/font/google";
import { Save, X, Loader2, Building2 } from "lucide-react";
import { hoardingAgencyProfileAPI } from "@/lib/api/PublicationProfiles/hoardingAgencyProfile";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

const inter = Inter({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

export interface HoardingPublicationDetailsData {
  agencyName: string;
  establishedYear: string;
  portfolioValue: string;
  description: string;
  logo: string;
  coverageCities: string[];
  coverageStates: string[];
  gstRate: number;
  isActive: boolean;
}

interface City {
  id: string;
  name: string;
}

interface State {
  id: string;
  name: string;
}

interface HoardingPublicationDetailsProps {
  onSave: (details: HoardingPublicationDetailsData) => void;
  onUpdate?: (details: HoardingPublicationDetailsData) => void;
  initialData?: HoardingPublicationDetailsData;
  isInitialSetup?: boolean;
}

export function HoardingPublicationDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
}: HoardingPublicationDetailsProps) {
  const [formData, setFormData] = useState<HoardingPublicationDetailsData>(
    initialData || {
      agencyName: "",
      establishedYear: "",
      portfolioValue: "",
      description: "",
      logo: "",
      coverageCities: [],
      coverageStates: [],
      gstRate: 18,
      isActive: true,
    },
  );

  const [cities, setCities] = useState<City[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [statesLoading, setStatesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Load cities and states from API
  useEffect(() => {
    loadCities();
    loadStates();
  }, []);

  const loadCities = async () => {
    try {
      setCitiesLoading(true);
      const token = await getAuthToken();

      console.log("🔍 Fetching cities from:", API_ENDPOINTS.locations.cities);

      const response = await fetch(`${API_ENDPOINTS.locations.cities}?paginate=False`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Cities API Response:", data);

      let cityList: City[] = [];

      // Handle response structure
      if (data?.data?.results && Array.isArray(data.data.results)) {
        cityList = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        cityList = data.results;
      } else if (Array.isArray(data?.data)) {
        cityList = data.data;
      } else if (Array.isArray(data)) {
        cityList = data;
      }

      console.log(`✅ Loaded ${cityList.length} cities`);
      setCities(cityList);

    } catch (error: any) {
      console.error("Failed to load cities:", error);
      toast.error(`Failed to load cities: ${error.message}`);
      setCities([]);
    } finally {
      setCitiesLoading(false);
    }
  };

  const loadStates = async () => {
    try {
      setStatesLoading(true);
      const token = await getAuthToken();

      console.log("🔍 Fetching states from:", API_ENDPOINTS.locations.states);

      const response = await fetch(`${API_ENDPOINTS.locations.states}?paginate=False`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("States API Response:", data);

      let stateList: State[] = [];

      // Handle response structure
      if (data?.data?.results && Array.isArray(data.data.results)) {
        stateList = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        stateList = data.results;
      } else if (Array.isArray(data?.data)) {
        stateList = data.data;
      } else if (Array.isArray(data)) {
        stateList = data;
      }

      console.log(`✅ Loaded ${stateList.length} states`);
      setStates(stateList);

    } catch (error: any) {
      console.error("Failed to load states:", error);
      toast.error(`Failed to load states: ${error.message}`);
      setStates([]);
    } finally {
      setStatesLoading(false);
    }
  };

  // Update formData when initialData changes
  useEffect(() => {
    if (initialData) {
      console.log("📥 HoardingPublicationDetails received initialData:", initialData);
      setFormData(initialData);
    }
  }, [initialData]);

  // Track changes
  useEffect(() => {
    if (initialData) {
      const hasAnyChange = Object.keys(formData).some(
        (key) => {
          const current = formData[key as keyof HoardingPublicationDetailsData];
          const initial = initialData[key as keyof HoardingPublicationDetailsData];
          
          // Handle array comparison
          if (Array.isArray(current) && Array.isArray(initial)) {
            return JSON.stringify(current.sort()) !== JSON.stringify(initial.sort());
          }
          
          return current !== initial;
        }
      );
      setHasChanges(hasAnyChange);
    }
  }, [formData, initialData]);

  // Real-time update effect
  useEffect(() => {
    if (onUpdate && !isInitialSetup) {
      onUpdate(formData);
    }
  }, [formData, onUpdate, isInitialSetup]);

  const handleInputChange = (
    field: keyof HoardingPublicationDetailsData,
    value: string | number | boolean | string[],
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCityToggle = (cityId: string) => {
    setFormData((prev) => {
      const newCities = prev.coverageCities.includes(cityId)
        ? prev.coverageCities.filter(id => id !== cityId)
        : [...prev.coverageCities, cityId];
      
      return {
        ...prev,
        coverageCities: newCities,
      };
    });
  };

  const handleStateToggle = (stateId: string) => {
    setFormData((prev) => {
      const newStates = prev.coverageStates.includes(stateId)
        ? prev.coverageStates.filter(id => id !== stateId)
        : [...prev.coverageStates, stateId];
      
      return {
        ...prev,
        coverageStates: newStates,
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const apiPayload = {
        name: formData.agencyName,
        description: formData.description,
        portfolio_value: formData.portfolioValue,
        estd_year: formData.establishedYear,
        campaign_tax: formData.gstRate,
        is_active: formData.isActive,
        coverage_city: formData.coverageCities,
        coverage_state: formData.coverageStates,
      };

      console.log("📤 Submitting hoarding agency details:", apiPayload);

      const updatedProfile = await hoardingAgencyProfileAPI.updatePublicationDetails(apiPayload);

      console.log("✅ Profile updated successfully:", updatedProfile);

      const updatedFormData: HoardingPublicationDetailsData = {
        agencyName: updatedProfile.name || "",
        establishedYear: updatedProfile.estd_year || "",
        portfolioValue: updatedProfile.portfolio_value || "",
        description: updatedProfile.description || "",
        logo: updatedProfile.image || "",
        coverageCities: updatedProfile.coverage_city?.map(c => c.id) || [],
        coverageStates: updatedProfile.coverage_state?.map(s => s.id) || [],
        gstRate: updatedProfile.campaign_tax || 18,
        isActive: updatedProfile.is_active ?? true,
      };

      console.log("📤 Sending updated data to parent:", updatedFormData);
      setFormData(updatedFormData);

      onSave(updatedFormData);

      toast.success("Agency details saved successfully!");

      setHasChanges(false);
    } catch (error) {
      console.error("❌ Error saving agency details:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save agency details",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (initialData) {
      setFormData(initialData);
      setHasChanges(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden shadow-sm ${inter.className}`}
    >
      {/* Form Header */}
      <div className="bg-gradient-to-r from-slate-50 to-white dark:from-gray-800 dark:to-gray-900 px-8 py-6 border-b border-slate-200 dark:border-gray-800">
        <div className="flex items-center gap-3 mb-2">
          <Building2 className="w-6 h-6 text-[#4880FF]" />
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Hoarding Agency Profile
          </h3>
        </div>
        <p className="text-sm font-normal text-slate-600 dark:text-gray-400">
          {isInitialSetup 
            ? "Fill in your hoarding agency information to complete the setup."
            : "Update your agency's profile information. All fields are optional."}
        </p>
      </div>

      {/* Form Body */}
      <form onSubmit={handleSubmit} className="p-8">
        <div className="space-y-6">
          {/* Row 1: Agency Name & Est. Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
                Agency Name
              </label>
              <input
                type="text"
                value={formData.agencyName}
                onChange={(e) => handleInputChange("agencyName", e.target.value)}
                placeholder="Skyline Outdoor Media"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
                Established Year
              </label>
              <input
                type="text"
                value={formData.establishedYear}
                onChange={(e) => handleInputChange("establishedYear", e.target.value)}
                placeholder="1995"
                maxLength={4}
                pattern="[0-9]{0,4}"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>
          </div>

          {/* Row 2: Portfolio Value & GST Rate */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
                Portfolio Value
              </label>
              <input
                type="text"
                value={formData.portfolioValue}
                onChange={(e) => handleInputChange("portfolioValue", e.target.value)}
                placeholder="₹50 Crores"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
              <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-2">
                Total value of billboard inventory
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
                GST Rate (%)
              </label>
              <input
                type="number"
                value={formData.gstRate}
                onChange={(e) => handleInputChange("gstRate", parseFloat(e.target.value))}
                placeholder="18"
                min="0"
                max="100"
                step="0.01"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
              <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-2">
                GST rate applicable on campaigns
              </p>
            </div>
          </div>

          {/* Row 3: Description */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
              About Agency
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Leading outdoor advertising agency with premium billboard locations across major cities. Specializing in high-visibility hoardings and innovative campaign solutions."
              rows={4}
              className="w-full px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white resize-none placeholder:text-slate-400 transition-all font-normal"
            />
            <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-2">
              Brief description of your agency and specialization
            </p>
          </div>

          {/* Row 4: Coverage Cities */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
              Coverage Cities
            </label>
            <div className="bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl p-4 max-h-48 overflow-y-auto">
              {citiesLoading ? (
                <div className="text-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-400" />
                  <p className="text-sm text-slate-500 mt-2">Loading cities...</p>
                </div>
              ) : cities.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  No cities available
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {cities.map((city) => (
                    <label
                      key={city.id}
                      className="flex items-center gap-2 cursor-pointer hover:bg-white dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.coverageCities.includes(city.id)}
                        onChange={() => handleCityToggle(city.id)}
                        className="w-4 h-4 text-[#4880FF] bg-white dark:bg-gray-700 border-slate-300 dark:border-gray-600 rounded focus:ring-[#4880FF] focus:ring-2"
                      />
                      <span className="text-sm text-slate-900 dark:text-white">
                        {city.name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-2">
              Select cities where you have billboard inventory
            </p>
          </div>

          {/* Row 5: Coverage States */}
          <div>
            <label className="block text-sm font-medium text-slate-900 dark:text-white mb-2.5">
              Coverage States
            </label>
            <div className="bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl p-4 max-h-48 overflow-y-auto">
              {statesLoading ? (
                <div className="text-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-400" />
                  <p className="text-sm text-slate-500 mt-2">Loading states...</p>
                </div>
              ) : states.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">
                  No states available
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {states.map((state) => (
                    <label
                      key={state.id}
                      className="flex items-center gap-2 cursor-pointer hover:bg-white dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={formData.coverageStates.includes(state.id)}
                        onChange={() => handleStateToggle(state.id)}
                        className="w-4 h-4 text-[#4880FF] bg-white dark:bg-gray-700 border-slate-300 dark:border-gray-600 rounded focus:ring-[#4880FF] focus:ring-2"
                      />
                      <span className="text-sm text-slate-900 dark:text-white">
                        {state.name}
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
            <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-2">
              Select states where you operate
            </p>
          </div>

          {/* Row 6: Active Status */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => handleInputChange("isActive", e.target.checked)}
                className="w-5 h-5 text-[#4880FF] bg-white dark:bg-gray-700 border-slate-300 dark:border-gray-600 rounded focus:ring-[#4880FF] focus:ring-2"
              />
              <div>
                <span className="text-sm font-medium text-slate-900 dark:text-white">
                  Agency Active
                </span>
                <p className="text-xs font-normal text-slate-500 dark:text-gray-400">
                  Make agency visible and accepting bookings
                </p>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-gray-800">
            {!isInitialSetup && hasChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={isSaving}
                className="px-6 py-3 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 border border-slate-300 dark:border-gray-700 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <X className="w-4.5 h-4.5" />
                Discard Changes
              </button>
            )}

            <button
              type="submit"
              disabled={isSaving || citiesLoading || statesLoading}
              className="px-8 py-3 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2.5 min-w-[180px] justify-center shadow-lg shadow-[#4880FF]/25"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>{isInitialSetup ? "Complete Setup" : "Save Changes"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
}