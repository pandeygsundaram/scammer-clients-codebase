// components/workspace/newspaper/PublicationDetails.tsx - WITH CHARACTER COUNTER

"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Save, X, Loader2, Check, ChevronDown } from "lucide-react";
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
  customCity?: string;
  custom_city?: string | null;
  image: File | string | null;
}
type MediaType = "newsagency" | "magazine";

interface Language {
  id: string;
  name: string;
}

type SelectOption = {
  value: string;
  label: string;
  desc?: string;
};

interface CustomSelectProps {
  value: string;
  placeholder: string;
  options: SelectOption[];
  onValueChange: (value: string) => void;
  disabled?: boolean;
}

function CustomSelect({
  value,
  placeholder,
  options,
  onValueChange,
  disabled = false,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-left text-[14px] font-normal shadow-[0_1px_3px_rgba(15,23,42,0.08)] outline-none transition ${
          disabled
            ? "cursor-not-allowed border-[#D8DCE5] bg-[#F5F6F8] text-[#9CA3AF]"
            : isOpen
              ? "border-[#4880FF] bg-white ring-2 ring-[#4880FF]/15"
              : "cursor-pointer border-[#D8DCE5] bg-white text-[#111827] hover:border-[#C7CCD6]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={`truncate ${selectedOption ? "text-[#111827]" : "text-[#6B7280]"}`}
          >
            {selectedOption?.label || placeholder}
          </span>
          {selectedOption?.desc && (
            <span className=" text-[12px] font-semibold text-[#9AA8C4]">
              {selectedOption.desc}
            </span>
          )}
        </span>
        <ChevronDown
          className={`ml-3 h-4 w-4 shrink-0 text-[#9CA3AF] transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1.5 max-h-64 overflow-y-auto rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-[0_10px_28px_rgba(15,23,42,0.16)]"
        >
          {options.length === 0 ? (
            <div className="px-3 py-2 text-[14px] text-[#9CA3AF]">
              No options available
            </div>
          ) : (
            options.map((option) => {
              const isSelected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onValueChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-[14px] transition-colors ${
                    isSelected
                      ? "bg-[#EEF1F7] text-[#111827]"
                      : "text-[#111827] hover:bg-[#F5F7FA]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="truncate text-[13px] font-medium">
                      {option.label}
                    </span>
                    {option.desc && (
                      <span className="shrink-0 text-[11px] font-semibold text-[#9AA8C4]">
                        {option.desc}
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <Check className="ml-3 h-4 w-4 shrink-0 text-[#667085]" />
                  )}
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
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
  const emptyFormData: PublicationDetailsData = {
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
    customCity: "",
    image: null,
  };

  const normalizeInitialData = (
    data?: PublicationDetailsData,
  ): PublicationDetailsData => {
    if (!data) return emptyFormData;
console.log("🔄 Normalizing initial data:", data);
    return {
      ...emptyFormData,
      ...data,
      stateIds: Array.isArray(data.stateIds) ? data.stateIds : [],
      cityIds: Array.isArray(data.cityIds) ? data.cityIds : [],
      customCity: data.customCity ?? data.custom_city ?? "",
    };
  };

  const [formData, setFormData] = useState<PublicationDetailsData>(() =>
    normalizeInitialData(initialData),
  );

  const [languages, setLanguages] = useState<Language[]>([]);
  const [languagesLoading, setLanguagesLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const lastInitialKeyRef = useRef<string>("");

  const getInitialKey = (d?: PublicationDetailsData) => {
    if (!d) return "";

    const normalized = normalizeInitialData(d);

    return JSON.stringify([
      normalized.newspaperName,
      normalized.establishedYear,
      normalized.language,
      normalized.languageId,
      normalized.schedule,
      normalized.readership,
      normalized.circulation,
      normalized.description,
      normalized.logo,
      normalized.stateIds,
      normalized.cityIds,
      normalized.customCity,
    ]);
  };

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

    const normalizedInitialData = normalizeInitialData(initialData);
    const incomingKey = getInitialKey(normalizedInitialData);
    const currentKey = getInitialKey(formData);

    // ✅ if already same, do nothing
    if (incomingKey === currentKey) return;

    // ✅ prevent loop if parent sends same content repeatedly
    if (incomingKey === lastInitialKeyRef.current) return;

    lastInitialKeyRef.current = incomingKey;
    setFormData(normalizedInitialData);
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
        customCity: formData.customCity?.trim() || "",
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
        customCity: updatedProfile.custom_city || "",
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
    setFormData(normalizeInitialData(initialData));
    setHasChanges(false);
  };
  const selectedState = states.find(
    (state) => state.id === formData.stateIds[0],
  );

  // Some screens provide cities inside the selected state, while others
  // provide the current state's cities through the separate `cities` prop.
  // Support both so an existing "Other" selection can always be resolved.
  const visibleCities =
    selectedState?.cities && selectedState.cities.length > 0
      ? selectedState.cities
      : cities;

  const selectedCity = visibleCities.find(
    (city) => city.id === formData.cityIds[0],
  );

  // Keep the input visible for saved backend data even if the state/city
  // metadata has not finished loading yet.
  const isCustomCitySelected =
    selectedCity?.is_custom === true || Boolean(formData.customCity?.trim());

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-slate-200  overflow-hidden shadow-sm"
    >
      {/* Form Header */}
      <div className="bg-gradient-to-r from-slate-50 flex justify-between to-white px-8 py-6 border-b border-slate-200">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 mb-1">
            Publication Details
          </h3>
          <p className="text-sm font-normal text-slate-500">
            {isInitialSetup
              ? "Fill in your publication information to complete the setup."
              : "Update your publication's profile information. All fields are optional."}
          </p>
        </div>

        <div className="flex justify-end gap-2  ">
          {!isInitialSetup && hasChanges && (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={isSaving}
              className="px-3 py-1 bg-white text-md text-slate-700 border border-slate-300 rounded-xl font-medium hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <X className="w-4.5 h-4.5" />
              Discard
            </button>
          )}

          <button
            type="submit"
            form="publication-details-form"
            disabled={isSaving || languagesLoading}
            className="px-3 py-1 bg-[#4880FF] hover:bg-[#386fe5] text-md text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2.5 min-w-[180px] justify-center shadow-lg shadow-[#4880FF]/25"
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
      <form
        id="publication-details-form"
        onSubmit={handleSubmit}
        className="p-8"
      >
        <div className="space-y-4">
          {/* Row 1: Newspaper Name & Est. Year */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
                {mediaType == "newsagency"
                  ? "Newspaper"
                  : mediaType.charAt(0).toUpperCase() + mediaType.slice(1)}{" "}
                Name
              </label>
              <input
                type="text"
                value={formData.newspaperName}
                onChange={(e) =>
                  handleInputChange("newspaperName", e.target.value)
                }
                placeholder="Daily Karnataka"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 placeholder:text-slate-400 transition-all font-normal"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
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
                className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 placeholder:text-slate-400 transition-all font-normal"
              />
            </div>
          </div>

          {/* Row 2: Language & Schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
                Language
              </label>
              <CustomSelect
                value={formData.languageId}
                placeholder={
                  languagesLoading ? "Loading languages..." : "Select Language"
                }
                options={languages.map((lang) => ({
                  value: lang.id,
                  label: lang.name,
                }))}
                onValueChange={handleLanguageChange}
                disabled={languagesLoading}
              />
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
              <label className="block text-sm font-semibold text-slate-900">
                Schedule
              </label>
              <CustomSelect
                value={formData.schedule}
                placeholder="Select Schedule"
                options={NEWSPAPER_SCHEDULE_OPTIONS.map((schedule) => ({
                  value: schedule.value,
                  label: schedule.label,
                  desc: schedule.desc,
                }))}
                onValueChange={(value) => handleInputChange("schedule", value)}
              />
            </div>
          </div>
          {/* ✅ Row 3: States & Cities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* State Multi Select */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
                States
              </label>
              <CustomSelect
                value={formData.stateIds[0] || ""}
                placeholder="Select State"
                options={states.map((state) => ({
                  value: state.id,
                  label: state.name,
                }))}
                onValueChange={(stateId) => {
                  isDirtyRef.current = true;
                  setFormData((prev) => ({
                    ...prev,
                    stateIds: stateId ? [stateId] : [],
                    cityIds: [],
                    customCity: "",
                  }));
                }}
              />
            </div>

            {/* City Multi Select */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
                Cities
              </label>
              <div className="flex  gap-2">              <CustomSelect
                value={formData.cityIds[0] || ""}
                placeholder={
                  formData.stateIds[0] ? "Select City" : "Select State First"
                }
                options={visibleCities.map((city) => ({
                  value: city.id,
                  label: city.name,
                }))}
                disabled={!formData.stateIds[0]}
                onValueChange={(cityId) => {
                  isDirtyRef.current = true;
                  setFormData((prev) => ({
                    ...prev,
                    cityIds: cityId ? [cityId] : [],
                    customCity: visibleCities.find((city) => city.id === cityId)
                      ?.is_custom
                      ? prev.customCity
                      : "",
                  }));
                }}
              />
              {(isCustomCitySelected || formData.customCity) && (
                <input
                  type="text"
                  value={formData.customCity || ""}
                  onChange={(e) =>
                    handleInputChange("customCity", e.target.value)
                  }
                  placeholder="Enter city name"
                  required
                  className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 placeholder:text-slate-400 transition-all font-normal"
                />
              )}</div>

            </div>
          </div>

          {/* Row 4: Readership & Circulation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block  text-sm font-semibold text-slate-900">
                Readership
              </label>
              <input
                type="text"
                value={formData.readership}
                onChange={(e) =>
                  handleInputChange("readership", e.target.value)
                }
                placeholder="Eg. 1.2 Million or 10 Lakhs"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 placeholder:text-slate-400 transition-all font-normal"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900">
                Circulation
              </label>
              <input
                type="text"
                value={formData.circulation}
                onChange={(e) => {
                  handleInputChange("circulation", e.target.value);
                }}
                placeholder="Eg. 1.2 Million or 10 Lakhs"
                className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 placeholder:text-slate-400 transition-all font-normal"
              />
            </div>
          </div>

          {/* ✅ Row 4: Description WITH CHARACTER COUNTER */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900">
              Description
            </label>
            <textarea
              maxLength={DESCRIPTION_CHAR_LIMIT}
              value={formData.description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="Leading Kannada newspaper with extensive reach across Karnataka. Specializing in breaking news, politics, and business coverage."
              rows={4}
              className="w-full text-[14px] px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 resize-none placeholder:text-slate-400 transition-all font-normal"
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs font-normal text-slate-500">
                Brief description of your publication and its coverage areas
              </p>
              <span
                className={`text-xs font-semibold transition-colors ${
                  descriptionLength >= DESCRIPTION_CHAR_LIMIT
                    ? "text-red-500"
                    : descriptionLength > DESCRIPTION_CHAR_LIMIT * 0.8
                      ? "text-orange-500"
                      : "text-slate-500"
                }`}
              >
                {descriptionLength}/{DESCRIPTION_CHAR_LIMIT}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          {/* <div className="flex justify-end gap-3 pt-6 border-t border-slate-200">
            {!isInitialSetup && hasChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={isSaving}
                className="px-6 py-3 bg-white text-slate-700 border border-slate-300 rounded-xl font-medium hover:bg-slate-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
