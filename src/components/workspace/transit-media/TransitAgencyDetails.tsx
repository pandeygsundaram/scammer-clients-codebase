// components/workspace/transit-media/TransitAgencyDetails.tsx - AGENCY SETUP COMPONENT

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2 } from "lucide-react";
import { transitAgencyProfileAPI } from "@/lib/api/PublicationProfiles/transitAgencyProfile";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import { City } from "@/types/transitMedia";
import toast from "react-hot-toast";

export interface TransitAgencyDetailsData {
  agencyName: string;
  tagline: string;
  description: string;
  gstRate: number;
  cities: City[];
  logo: string;
}

interface TransitAgencyDetailsProps {
  onSave: (details: TransitAgencyDetailsData) => void;
  onUpdate?: (details: TransitAgencyDetailsData) => void;
  initialData?: TransitAgencyDetailsData;
  isInitialSetup?: boolean;
}

export function TransitAgencyDetails({ 
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false
}: TransitAgencyDetailsProps) {
  const [formData, setFormData] = useState<TransitAgencyDetailsData>(
    initialData || {
      agencyName: '',
      tagline: '',
      description: '',
      gstRate: 18,
      cities: [],
      logo: '',
    }
  );

  const [availableCities, setAvailableCities] = useState<City[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Load cities from API
  useEffect(() => {
    loadCities();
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

      let cities: City[] = [];

      // Handle response structure
      if (data?.data?.results && Array.isArray(data.data.results)) {
        cities = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        cities = data.results;
      } else if (Array.isArray(data?.data)) {
        cities = data.data;
      } else if (Array.isArray(data)) {
        cities = data;
      }

      console.log(`✅ Loaded ${cities.length} cities:`, cities);
      setAvailableCities(cities);

    } catch (error: any) {
      console.error("Failed to load cities:", error);
      toast.error(`Failed to load cities: ${error.message}`);
      setAvailableCities([]);
    } finally {
      setCitiesLoading(false);
    }
  };

  // Update formData when initialData changes (from parent)
  useEffect(() => {
    if (initialData) {
      console.log('📥 TransitAgencyDetails received initialData from parent:', initialData);
      setFormData(initialData);
    }
  }, [initialData]);

  // Track changes
  useEffect(() => {
    if (initialData) {
      const hasAnyChange = 
        formData.agencyName !== initialData.agencyName ||
        formData.tagline !== initialData.tagline ||
        formData.description !== initialData.description ||
        formData.gstRate !== initialData.gstRate ||
        JSON.stringify(formData.cities) !== JSON.stringify(initialData.cities);
      setHasChanges(hasAnyChange);
    }
  }, [formData, initialData]);

  // Real-time update effect
  useEffect(() => {
    if (onUpdate && !isInitialSetup) {
      onUpdate(formData);
    }
  }, [formData, onUpdate, isInitialSetup]);

  const handleInputChange = (field: keyof TransitAgencyDetailsData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCityToggle = (city: City) => {
    setFormData(prev => {
      const isSelected = prev.cities.some(c => c.id === city.id);
      const newCities = isSelected
        ? prev.cities.filter(c => c.id !== city.id)
        : [...prev.cities, city];
      
      return {
        ...prev,
        cities: newCities
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const apiPayload = {
        name: formData.agencyName,
        tagline: formData.tagline,
        description: formData.description,
        campaign_tax: formData.gstRate,
        cityIds: formData.cities.map(c => c.id),
      };

      console.log('📤 Submitting transit agency details:', apiPayload);

      const updatedProfile = await transitAgencyProfileAPI.updateAgencyDetails(apiPayload);
      
      console.log('✅ Profile updated successfully:', updatedProfile);
      
      const updatedFormData: TransitAgencyDetailsData = {
        agencyName: updatedProfile.name || '',
        tagline: updatedProfile.tagline || '',
        description: updatedProfile.description || '',
        gstRate: updatedProfile.campaign_tax || 18,
        cities: updatedProfile.city || [],
        logo: updatedProfile.image || '',
      };

      console.log('📤 Sending updated data to parent:', updatedFormData);
      setFormData(updatedFormData);
      
      onSave(updatedFormData);
      
      toast.success('Transit agency details saved successfully!');
      
      setHasChanges(false);
    } catch (error) {
      console.error('❌ Error saving transit agency details:', error);
      toast.error(
        error instanceof Error 
          ? error.message 
          : 'Failed to save transit agency details'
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
          Transit Agency Details
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Update your transit agency profile and operational details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Agency Name*
            </label>
            <input
              type="text"
              value={formData.agencyName}
              onChange={(e) => handleInputChange('agencyName', e.target.value)}
              placeholder="City Transit Authority"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Tagline
            </label>
            <input
              type="text"
              value={formData.tagline}
              onChange={(e) => handleInputChange('tagline', e.target.value)}
              placeholder="Moving the city forward"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Leading transit media advertising network with extensive coverage across major routes."
            rows={4}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white resize-none placeholder:text-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            GST Rate (%)*
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="100"
            value={formData.gstRate}
            onChange={(e) => handleInputChange('gstRate', parseFloat(e.target.value) || 0)}
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
            required
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Standard GST rate in India is 18%
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Operating Cities
          </label>
          {citiesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <span className="ml-2 text-sm text-gray-600">Loading cities...</span>
            </div>
          ) : availableCities.length === 0 ? (
            <p className="text-sm text-red-500">
              ⚠️ Failed to load cities. Please refresh the page.
            </p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {availableCities.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => handleCityToggle(city)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    formData.cities.some(c => c.id === city.id)
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 border-2 border-blue-500'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-2 border-transparent hover:border-blue-300'
                  }`}
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
          {formData.cities.length > 0 && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              Selected: {formData.cities.map(c => c.name).join(', ')}
            </p>
          )}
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
            disabled={isSaving || citiesLoading}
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