// components/radio/RadioStationDetails.tsx

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2 } from "lucide-react";
import { radioProfileAPI } from "@/lib/api/PublicationProfiles/radioProfileAPI";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

export interface RadioStationData {
  stationName: string;
  frequency: string;
  city: string;
  cityId: string;
  language: string;
  languageId: string;
  stationType: string;
  totalListeners: string;
  description: string;
  minDuration: string;
  logo: string;
}

interface City {
  id: string;
  name: string;
}

interface Language {
  id: string;
  name: string;
}

interface RadioStationDetailsProps {
  onSave: (details: RadioStationData) => void;
  onUpdate?: (details: RadioStationData) => void;
  initialData?: RadioStationData;
  isInitialSetup?: boolean;
}

const STATION_TYPES = [
  { value: 'music', label: 'Music' },
  { value: 'news', label: 'News' },
  { value: 'talk', label: 'Talk' },
  { value: 'sports', label: 'Sports' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'community', label: 'Community' },
];

export function RadioStationDetails({ 
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false
}: RadioStationDetailsProps) {
  const [formData, setFormData] = useState<RadioStationData>(
    initialData || {
      stationName: '',
      frequency: '',
      city: '',
      cityId: '',
      language: '',
      languageId: '',
      stationType: '',
      totalListeners: '',
      description: '',
      minDuration: '10',
      logo: '',
    }
  );

  const [cities, setCities] = useState<City[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [languagesLoading, setLanguagesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadCities();
    loadLanguages();
  }, []);

  const loadCities = async () => {
    try {
      setCitiesLoading(true);
      const token = await getAuthToken();

      console.log('🔍 Fetching cities from:', API_ENDPOINTS.locations.cities);

      const response = await fetch(API_ENDPOINTS.locations.cities, {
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

      if (data?.data?.results && Array.isArray(data.data.results)) {
        cityList = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        cityList = data.results;
      } else if (Array.isArray(data?.data)) {
        cityList = data.data;
      } else if (Array.isArray(data)) {
        cityList = data;
      }

      console.log(`✅ Loaded ${cityList.length} cities:`, cityList);
      setCities(cityList);

      if (initialData?.cityId && cityList.length > 0) {
        const matchedCity = cityList.find(c => c.id === initialData.cityId);
        if (matchedCity && !initialData.city) {
          setFormData(prev => ({
            ...prev,
            city: matchedCity.name,
            cityId: matchedCity.id
          }));
        }
      }

    } catch (error: any) {
      console.error("Failed to load cities:", error);
      toast.error(`Failed to load cities: ${error.message}`);
      setCities([]);
    } finally {
      setCitiesLoading(false);
    }
  };

  const loadLanguages = async () => {
    try {
      setLanguagesLoading(true);
      const token = await getAuthToken();

      console.log('🔍 Fetching languages from:', API_ENDPOINTS.locations.languages);

      const response = await fetch(API_ENDPOINTS.locations.languages, {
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
      console.log("Languages API Response:", data);

      let langs: Language[] = [];

      if (data?.data?.results && Array.isArray(data.data.results)) {
        langs = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        langs = data.results;
      } else if (Array.isArray(data?.data)) {
        langs = data.data;
      } else if (Array.isArray(data)) {
        langs = data;
      }

      console.log(`✅ Loaded ${langs.length} languages:`, langs);
      setLanguages(langs);

      if (initialData?.languageId && langs.length > 0) {
        const matchedLang = langs.find(l => l.id === initialData.languageId);
        if (matchedLang && !initialData.language) {
          setFormData(prev => ({
            ...prev,
            language: matchedLang.name,
            languageId: matchedLang.id
          }));
        }
      }

    } catch (error: any) {
      console.error("Failed to load languages:", error);
      toast.error(`Failed to load languages: ${error.message}`);
      setLanguages([]);
    } finally {
      setLanguagesLoading(false);
    }
  };

  useEffect(() => {
    if (initialData) {
      console.log('📥 RadioStationDetails received initialData from parent:', initialData);
      setFormData(initialData);
    }
  }, [initialData]);

  useEffect(() => {
    if (initialData) {
      const hasAnyChange = Object.keys(formData).some(
        key => formData[key as keyof RadioStationData] !== initialData[key as keyof RadioStationData]
      );
      setHasChanges(hasAnyChange);
    }
  }, [formData, initialData]);

  useEffect(() => {
    if (onUpdate && !isInitialSetup) {
      onUpdate(formData);
    }
  }, [formData, onUpdate, isInitialSetup]);

  const handleInputChange = (field: keyof RadioStationData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCityChange = (cityId: string) => {
    const selectedCity = cities.find(city => city.id === cityId);
    
    if (selectedCity) {
      setFormData(prev => ({
        ...prev,
        city: selectedCity.name,
        cityId: selectedCity.id,
      }));
      console.log(`Selected city: ${selectedCity.name} (${selectedCity.id})`);
    } else {
      setFormData(prev => ({
        ...prev,
        city: '',
        cityId: '',
      }));
    }
  };

  const handleLanguageChange = (languageId: string) => {
    const selectedLang = languages.find(lang => lang.id === languageId);
    
    if (selectedLang) {
      setFormData(prev => ({
        ...prev,
        language: selectedLang.name,
        languageId: selectedLang.id,
      }));
      console.log(`Selected language: ${selectedLang.name} (${selectedLang.id})`);
    } else {
      setFormData(prev => ({
        ...prev,
        language: '',
        languageId: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const apiPayload = {
        name: formData.stationName,
        frequency: formData.frequency,
        city: formData.cityId,
        primary_language: formData.languageId,
        station_type: formData.stationType,
        total_listeners: formData.totalListeners,
        description: formData.description,
        min_duration: parseInt(formData.minDuration) || 10,
      };

      console.log('📤 Submitting radio station details:', apiPayload);

      const updatedProfile = await radioProfileAPI.updateStationDetails(apiPayload);
      
      console.log('✅ Profile updated successfully:', updatedProfile);
      
      const cityName = updatedProfile.city?.name || formData.city;
      const cityId = updatedProfile.city?.id || formData.cityId;
      const languageName = updatedProfile.primary_language?.name || formData.language;
      const languageId = updatedProfile.primary_language?.id || formData.languageId;
      
      const updatedFormData: RadioStationData = {
        stationName: updatedProfile.name || '',
        frequency: updatedProfile.frequency || '',
        city: cityName,
        cityId: cityId,
        language: languageName,
        languageId: languageId,
        stationType: updatedProfile.station_type || '',
        totalListeners: updatedProfile.total_listeners || '',
        description: updatedProfile.description || '',
        minDuration: updatedProfile.min_duration?.toString() || '10',
        logo: updatedProfile.image || '',
      };

      console.log('📤 Sending updated data to parent:', updatedFormData);
      setFormData(updatedFormData);
      
      onSave(updatedFormData);
      
      toast.success('Radio station details saved successfully!');
      
      setHasChanges(false);
    } catch (error) {
      console.error('❌ Error saving radio station details:', error);
      toast.error(
        error instanceof Error 
          ? error.message 
          : 'Failed to save radio station details'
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
      className="bg-white dark:bg-gray-900 rounded-xl border-2 border-gray-200 dark:border-gray-800 p-6 md:p-8 shadow-sm"
    >
      <div className="mb-6">
        <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Radio Station Details
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Update your radio station&apos;s profile. All fields are optional.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Station Name
            </label>
            <input
              type="text"
              value={formData.stationName}
              onChange={(e) => handleInputChange('stationName', e.target.value)}
              placeholder="Club FM"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Frequency (MHz)
            </label>
            <input
              type="text"
              value={formData.frequency}
              onChange={(e) => handleInputChange('frequency', e.target.value)}
              placeholder="91.9"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              City
            </label>
            <select
              value={formData.cityId}
              onChange={(e) => handleCityChange(e.target.value)}
              disabled={citiesLoading}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer disabled:opacity-50"
            >
              <option value="">
                {citiesLoading ? 'Loading cities...' : 'Select City'}
              </option>
              {!citiesLoading && cities.map(city => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
            {!citiesLoading && cities.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                ⚠️ Failed to load cities. Please refresh the page.
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Primary Language
            </label>
            <select
              value={formData.languageId}
              onChange={(e) => handleLanguageChange(e.target.value)}
              disabled={languagesLoading}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer disabled:opacity-50"
            >
              <option value="">
                {languagesLoading ? 'Loading languages...' : 'Select Language'}
              </option>
              {!languagesLoading && languages.map(lang => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
            </select>
            {!languagesLoading && languages.length === 0 && (
              <p className="text-xs text-red-500 mt-1">
                ⚠️ Failed to load languages. Please refresh the page.
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Station Type
            </label>
            <select
              value={formData.stationType}
              onChange={(e) => handleInputChange('stationType', e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer"
            >
              <option value="">Select Station Type</option>
              {STATION_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Total Listeners
            </label>
            <input
              type="text"
              value={formData.totalListeners}
              onChange={(e) => handleInputChange('totalListeners', e.target.value)}
              placeholder="2.5 Million"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              e.g., &quot;2.5&quot; for 2.5 Million
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Minimum Duration (seconds)
          </label>
          <input
            type="number"
            value={formData.minDuration}
            onChange={(e) => handleInputChange('minDuration', e.target.value)}
            placeholder="10"
            min="1"
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Minimum ad duration in seconds (default: 10)
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Leading radio station with extensive reach across the city."
            rows={4}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white resize-none placeholder:text-gray-400"
          />
        </div>

        <div className="flex justify-end gap-3 pt-4">
          {!isInitialSetup && hasChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={isSaving}
              className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-gray-300 dark:border-gray-700 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <X className="w-5 h-5" />
              Discard Changes
            </button>
          )}
          
          <button
            type="submit"
            disabled={isSaving || citiesLoading || languagesLoading}
            className="px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-semibold hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 min-w-[160px] justify-center"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </motion.div>
  );
}