// components/workspace/newspaper/PublicationDetails.tsx - WITH LANGUAGE API

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2 } from "lucide-react";
import { agencyProfileAPI } from "@/lib/api/PublicationProfiles/agencyProfile";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

export interface PublicationDetailsData {
  newspaperName: string;
  establishedYear: string;
  language: string;
  languageId: string;
  schedule: string;
  readership: string;
  circulation: string;
  description: string;
  logo: string;
}

interface Language {
  id: string;
  name: string;
}

interface PublicationDetailsProps {
  onSave: (details: PublicationDetailsData) => void;
  onUpdate?: (details: PublicationDetailsData) => void;
  initialData?: PublicationDetailsData;
  isInitialSetup?: boolean;
}

export function PublicationDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
}: PublicationDetailsProps) {
  const [formData, setFormData] = useState<PublicationDetailsData>(
    initialData || {
      newspaperName: "",
      establishedYear: "",
      language: "",
      languageId: "",
      schedule: "",
      readership: "",
      circulation: "",
      description: "",
      logo: "",
    },
  );

  const [languages, setLanguages] = useState<Language[]>([]);
  const [languagesLoading, setLanguagesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Load languages from API
  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      setLanguagesLoading(true);
      const token = await getAuthToken();

      console.log(
        "🔍 Fetching languages from:",
        API_ENDPOINTS.locations.languages,
      );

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

      // Handle response structure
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

      // If initialData has a languageId, find and set the language name
      if (initialData?.languageId && langs.length > 0) {
        const matchedLang = langs.find((l) => l.id === initialData.languageId);
        if (matchedLang && !initialData.language) {
          setFormData((prev) => ({
            ...prev,
            language: matchedLang.name,
            languageId: matchedLang.id,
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

  // Update formData when initialData changes (from parent)
  useEffect(() => {
    if (initialData) {
      console.log(
        "📥 PublicationDetails received initialData from parent:",
        initialData,
      );
      setFormData(initialData);
    }
  }, [initialData]);

  // Track changes
  useEffect(() => {
    if (initialData) {
      const hasAnyChange = Object.keys(formData).some(
        (key) =>
          formData[key as keyof PublicationDetailsData] !==
          initialData[key as keyof PublicationDetailsData],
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
    field: keyof PublicationDetailsData,
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleLanguageChange = (languageId: string) => {
    // Find the language by ID
    const selectedLang = languages.find((lang) => lang.id === languageId);

    if (selectedLang) {
      setFormData((prev) => ({
        ...prev,
        language: selectedLang.name,
        languageId: selectedLang.id,
      }));
      console.log(
        `Selected language: ${selectedLang.name} (${selectedLang.id})`,
      );
    } else {
      setFormData((prev) => ({
        ...prev,
        language: "",
        languageId: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const apiPayload = {
        name: formData.newspaperName,
        description: formData.description,
        circulation: formData.circulation,
        readership: formData.readership,
        schedule: formData.schedule,
        estd_year: formData.establishedYear,
        languageId: formData.languageId, // Send language UUID
      };

      console.log("📤 Submitting publication details:", apiPayload);

      const updatedProfile =
        await agencyProfileAPI.updatePublicationDetails(apiPayload);

      console.log("✅ Profile updated successfully:", updatedProfile);

      // Extract language name and ID from response
      const languageName =
        updatedProfile.languages && updatedProfile.languages.length > 0
          ? updatedProfile.languages[0].name
          : formData.language;

      const languageId =
        updatedProfile.languages && updatedProfile.languages.length > 0
          ? updatedProfile.languages[0].id
          : formData.languageId;

      const updatedFormData: PublicationDetailsData = {
        newspaperName: updatedProfile.name || "",
        establishedYear: updatedProfile.estd_year || "",
        language: languageName,
        languageId: languageId,
        schedule: updatedProfile.schedule || "",
        readership: updatedProfile.readership || "",
        circulation: updatedProfile.circulation || "",
        description: updatedProfile.description || "",
        logo: updatedProfile.image || "",
      };

      console.log("📤 Sending updated data to parent:", updatedFormData);
      setFormData(updatedFormData);

      onSave(updatedFormData);

      toast.success("Publication details saved successfully!");

      setHasChanges(false);
    } catch (error) {
      console.error("❌ Error saving publication details:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save publication details",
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
          Publication Details
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Update your publication&apos;s profile. All fields are optional.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Newspaper Name
            </label>
            <input
              type="text"
              value={formData.newspaperName}
              onChange={(e) =>
                handleInputChange("newspaperName", e.target.value)
              }
              placeholder="Daily Karnataka"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Est. Year
            </label>
            <input
              type="text"
              value={formData.establishedYear}
              onChange={(e) =>
                handleInputChange("establishedYear", e.target.value)
              }
              placeholder="1984"
              maxLength={4}
              pattern="[0-9]{0,4}"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Language
            </label>
            <select
              value={formData.languageId}
              onChange={(e) => handleLanguageChange(e.target.value)}
              disabled={languagesLoading}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer disabled:opacity-50"
            >
              <option value="">
                {languagesLoading ? "Loading languages..." : "Select Language"}
              </option>
              {!languagesLoading &&
                languages.map((lang) => (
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

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Schedule
            </label>
            <select
              value={formData.schedule}
              onChange={(e) => handleInputChange("schedule", e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white appearance-none cursor-pointer"
            >
              <option value="">Select Schedule</option>
              <option value="daily">Daily</option>
              <option value="Daily Morning">Daily Morning</option>
              <option value="Daily Evening">Daily Evening</option>
              <option value="Weekly">Weekly</option>
              <option value="Bi-Weekly">Bi-Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Readership
            </label>
            <input
              type="text"
              value={formData.readership}
              onChange={(e) => handleInputChange("readership", e.target.value)}
              placeholder="1.2 Million"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              e.g., &quot;1.2 Million&quot; or &quot;23M&quot;
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
              Circulation
            </label>
            <input
              type="text"
              value={formData.circulation}
              onChange={(e) => handleInputChange("circulation", e.target.value)}
              placeholder="450,000"
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              e.g., &quot;450,000&quot; or &quot;2.5M&quot;
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            placeholder="Leading Kannada newspaper with extensive reach across Karnataka."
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
            disabled={isSaving || languagesLoading}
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
