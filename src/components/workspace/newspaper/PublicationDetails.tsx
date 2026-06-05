// components/workspace/newspaper/PublicationDetails.tsx - WITH CHARACTER COUNTER

"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2 } from "lucide-react";
import {
  agencyProfileAPI,
  LocationItem,
} from "@/lib/api/PublicationProfiles/agencyProfile";
import { hoardingAPI } from "@/lib/api/hoarding";
import toast from "react-hot-toast";
import {
  NEWSPAPER_SCHEDULE_OPTIONS,
  PUBLICATION_SCHEDULE_OPTIONS,
} from "../pricing-rules/pricing.constants";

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
  stateIds: string[];
  cityIds: string[];
  image: File | string | null;
}
type MediaType = "newsagency" | "magazine";

interface Language {
  id: string;
  name: string;
}

interface PublicationDetailsProps {
  onSave: (details: PublicationDetailsData) => void;
  onUpdate?: (details: PublicationDetailsData) => void;
  initialData?: PublicationDetailsData;
  isInitialSetup?: boolean;
  mediaType?: MediaType;
  states: LocationItem[];
  cities: LocationItem[];
}
export function PublicationDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
  mediaType = "newsagency",
  states,
  cities,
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
      stateIds: [],
      cityIds: [],
      image: null,
    },
  );

  const [languages, setLanguages] = useState<Language[]>([]);
  const [languagesLoading, setLanguagesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const lastInitialKeyRef = useRef<string>("");

  const getInitialKey = (d?: PublicationDetailsData) =>
    d
      ? JSON.stringify([
          d.newspaperName,
          d.establishedYear,
          d.language,
          d.languageId,
          d.schedule,
          d.readership,
          d.circulation,
          d.description,
          d.logo,
          d.stateIds,
          d.cityIds,
        ])
      : "";

  // ✅ CHARACTER COUNTER FOR DESCRIPTION
  const descriptionLength = formData.description?.length || 0;
  const DESCRIPTION_CHAR_LIMIT = 300;
  const formatIndianNumber = (value: string) => {
    const numeric = value.replace(/\D/g, "");
    if (!numeric) return "";

    return new Intl.NumberFormat("en-IN").format(Number(numeric));
  };

  // Convert formatted string back to pure number
  const stripCommas = (value: string) => {
    return value.replace(/,/g, "");
  };
  // Load languages from API
  useEffect(() => {
    loadLanguages();
  }, []);

  const loadLanguages = async () => {
    try {
      setLanguagesLoading(true);
      const langs = await hoardingAPI.getLanguages();
      //console.log(`✅ Loaded ${langs.length} languages:`, langs);
      setLanguages(langs as Language[]);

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
      //console.error("Failed to load languages:", error);
      toast.error(`Failed to load languages: ${error.message}`);
      setLanguages([]);
    } finally {
      setLanguagesLoading(false);
    }
  };

  // Update formData when initialData changes (from parent)
  useEffect(() => {
    if (!initialData) return;

    // ✅ if user has started editing, don't overwrite their typing
    if (isDirtyRef.current) return;

    const incomingKey = getInitialKey(initialData);
    const currentKey = getInitialKey(formData);

    // ✅ if already same, do nothing
    if (incomingKey === currentKey) return;

    // ✅ prevent loop if parent sends same content repeatedly
    if (incomingKey === lastInitialKeyRef.current) return;

    lastInitialKeyRef.current = incomingKey;
    setFormData(initialData);
    setHasChanges(false);
  }, [initialData]); // keep only initialData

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
    if (!onUpdate || isInitialSetup) return;
    if (!hasChanges) return; // ✅ only after user changes
    onUpdate(formData);
  }, [formData, onUpdate, isInitialSetup, hasChanges]);
  const handleInputChange = (
    field: keyof PublicationDetailsData,
    value: string,
  ) => {
    isDirtyRef.current = true;
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // ✅ DESCRIPTION HANDLER WITH CHARACTER LIMIT
  const handleDescriptionChange = (value: string) => {
    if (value.length > DESCRIPTION_CHAR_LIMIT) return;
    // Only update if within character limit
    handleInputChange("description", value);
  };

  const handleLanguageChange = (languageId: string) => {
    isDirtyRef.current = true;

    const selectedLang = languages.find((lang) => lang.id === languageId);

    if (selectedLang) {
      setFormData((prev) => ({
        ...prev,
        language: selectedLang.name,
        languageId: selectedLang.id,
      }));
    } else {
      setFormData((prev) => ({ ...prev, language: "", languageId: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const apiPayload = {
        name: formData.newspaperName,
        description: formData.description,
        circulation: stripCommas(formData.circulation),
        readership: formData.readership,
        schedule: formData.schedule,
        estd_year: formData.establishedYear,
        languageId: formData.languageId, // Send language UUID
        stateIds: formData.stateIds,
        cityIds: formData.cityIds,
      };

      //console.log("📤 Submitting publication details:", apiPayload);

      const updatedProfile = await agencyProfileAPI.updatePublicationDetails(
        apiPayload,
        mediaType,
      );

      //console.log("✅ Profile updated successfully:", updatedProfile);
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
        stateIds: updatedProfile.state?.map((s) => s.id) || [],
        cityIds: updatedProfile.city?.map((c) => c.id) || [],
        image: null, // Assuming image upload is handled separately
      };

      //console.log("📤 Sending updated data to parent:", updatedFormData);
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
  const isDirtyRef = useRef(false);
  const handleDiscard = () => {
    if (!initialData) return;
    isDirtyRef.current = false;
    setFormData(initialData);
    setHasChanges(false);
  };
  const selectedState = states.find(
    (state) => state.id === formData.stateIds[0],
  );

  const visibleCities = selectedState?.cities || [];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden shadow-sm"
    >
      {/* Form Header */}
      <div className="bg-gradient-to-r from-slate-50 flex justify-between to-white dark:from-gray-800 dark:to-gray-900 px-8 py-6 border-b border-slate-200 dark:border-gray-800">
        <div className="">
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-1">
            Publication Details
          </h3>
          <p className="text-sm font-normal text-slate-500 dark:text-gray-400">
            {isInitialSetup
              ? "Fill in your publication information to complete the setup."
              : "Update your publication's profile information. All fields are optional."}
          </p>
        </div>

        <div className="flex justify-end gap-3  ">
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
            form="publication-details-form"
            disabled={isSaving || languagesLoading}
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
                <span>
                  {isInitialSetup ? "Complete Setup" : "Save Changes"}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Form Body */}
      <form id="publication-details-form" onSubmit={handleSubmit} className="p-8">
        <div className="space-y-4">
          {/* Row 1: Newspaper Name & Est. Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Newspaper Name
              </label>
              <input
                type="text"
                value={formData.newspaperName}
                onChange={(e) =>
                  handleInputChange("newspaperName", e.target.value)
                }
                placeholder="Daily Karnataka"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Established Year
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
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>
          </div>

          {/* Row 2: Language & Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Language
              </label>
              <div className="relative">
                <select
                  value={formData.languageId}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  disabled={languagesLoading}
                  className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-all font-normal"
                >
                  <option value="">
                    {languagesLoading
                      ? "Loading languages..."
                      : "Select Language"}
                  </option>
                  {!languagesLoading &&
                    languages.map((lang) => (
                      <option key={lang.id} value={lang.id}>
                        {lang.name}
                      </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg
                    className="h-4 w-4 fill-current"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
              {!languagesLoading && languages.length === 0 && (
                <p className="text-xs font-normal text-red-500 mt-2 flex items-center gap-1">
                  <span>⚠️</span>
                  <span>
                    Failed to load languages. Please refresh the page.
                  </span>
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Schedule
              </label>
              {/* <div className="relative">
                <select
                  value={formData.schedule}
                  onChange={(e) => handleInputChange("schedule", e.target.value)}
                  className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white appearance-none cursor-pointer transition-all font-normal"
                >
                  <option value="">Select Schedule</option>
                  <option value="daily">Daily</option>
                  <option value="Daily Morning">Daily Morning</option>
                  <option value="Daily Evening">Daily Evening</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Bi-Weekly">Bi-Weekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div> */}
              <div className="relative">
                <select
                  value={formData.schedule}
                  onChange={(e) =>
                    handleInputChange("schedule", e.target.value)
                  }
                  className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white appearance-none cursor-pointer transition-all font-normal"
                >
                  <option value="">Select Schedule</option>

                  {mediaType == "magazine" ? PUBLICATION_SCHEDULE_OPTIONS.map((schedule) => (
                      <option key={schedule.value} value={schedule.value}>
                        {schedule.label}
                      </option>
                    )) :
                    NEWSPAPER_SCHEDULE_OPTIONS.map((schedule) => (
                      <option key={schedule.value} value={schedule.value}>
                        {schedule.label}
                      </option>
                    ))}
                </select>

                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg
                    className="h-4 w-4 fill-current"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          {/* ✅ Row 3: States & Cities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* State Multi Select */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                States
              </label>
              <select
                value={formData.stateIds[0] || ""}
                onChange={(e) => {
                  const stateId = e.target.value;
                  isDirtyRef.current = true;

                  setFormData((prev) => ({
                    ...prev,
                    stateIds: stateId ? [stateId] : [],
                    cityIds: [], // reset city when state changes
                  }));
                }}
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white appearance-none cursor-pointer transition-all font-normal"
              >
                <option value="">Select State</option>

                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>

            {/* City Multi Select */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Cities
              </label>
              <select
                value={formData.cityIds[0] || ""}
                disabled={!formData.stateIds[0]}
                onChange={(e) => {
                  isDirtyRef.current = true;
                  setFormData((prev) => ({
                    ...prev,
                    cityIds: e.target.value ? [e.target.value] : [],
                  }));
                }}
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white appearance-none cursor-pointer transition-all font-normal disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">
                  {formData.stateIds[0] ? "Select City" : "Select State First"}
                </option>

                {visibleCities.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 4: Readership & Circulation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block  text-sm font-semibold text-slate-900 dark:text-white">
                Readership
              </label>
              <input
                type="text"
                value={formData.readership}
                onChange={(e) =>
                  handleInputChange("readership", e.target.value)
                }
                placeholder="1.2 Million"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Circulation
              </label>
              <input
                type="text"
                value={formData.circulation}
                onChange={(e) => {
                  handleInputChange("circulation", e.target.value);
                }}
                placeholder="10 Lakhs"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
              />
            </div>
          </div>

          {/* ✅ Row 4: Description WITH CHARACTER COUNTER */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              Description
            </label>
            <textarea
              maxLength={DESCRIPTION_CHAR_LIMIT}
              value={formData.description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="Leading Kannada newspaper with extensive reach across Karnataka. Specializing in breaking news, politics, and business coverage."
              rows={4}
              className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white resize-none placeholder:text-slate-400 transition-all font-normal"
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs font-normal text-slate-500 dark:text-gray-400">
                Brief description of your publication and its coverage areas
              </p>
              <span
                className={`text-xs font-semibold transition-colors ${
                  descriptionLength >= DESCRIPTION_CHAR_LIMIT
                    ? "text-red-500"
                    : descriptionLength > DESCRIPTION_CHAR_LIMIT * 0.8
                      ? "text-orange-500"
                      : "text-slate-500 dark:text-gray-400"
                }`}
              >
                {descriptionLength}/{DESCRIPTION_CHAR_LIMIT}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          {/* <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-gray-800">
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
              disabled={isSaving || languagesLoading}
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
                  <span>
                    {isInitialSetup ? "Complete Setup" : "Save Changes"}
                  </span>
                </>
              )}
            </button>
          </div> */}
        </div>
      </form>
    </motion.div>
  );
}
