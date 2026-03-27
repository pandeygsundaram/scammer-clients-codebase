// components/workspace/seo/SEOProfileDetails.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
// FONT_DISABLED import { Inter } from "next/font/google";
import { Save, X, Loader2, Upload, Trash2 } from "lucide-react";
import {
  seoAgencyProfileAPI,
  SEOAgencyProfile,
  SEOTags,
} from "@/lib/api/SEOProfiles/seoAgencyProfile";
import toast from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

// ── Exported data shape (consumed by page.tsx header card) ────────────────────

export interface SEOProfileDetailsData {
  agencyName:  string;
  description: string;
  campaignTax: string;   // string for controlled input; parsed to number on save
  isActive:    boolean;
  tags:        SEOTags;
  logo:        string;   // preview URL (object URL or API image URL)
  logoFile:    File | null;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const DESCRIPTION_CHAR_LIMIT = 300;

// Tag options — matches API body { seo: bool, marketing: bool }
const TAG_OPTIONS: { key: keyof SEOTags; label: string; description: string }[] = [
  { key: "seo",       label: "SEO",       description: "Search engine optimisation services" },
  { key: "marketing", label: "Marketing", description: "Digital marketing & campaigns" },
];

const DEFAULT_DATA: SEOProfileDetailsData = {
  agencyName:  "",
  description: "",
  campaignTax: "0",
  isActive:    true,
  tags:        { seo: false, marketing: false },
  logo:        "",
  logoFile:    null,
};

// ── Props ─────────────────────────────────────────────────────────────────────

interface SEOProfileDetailsProps {
  onSave:          (details: SEOProfileDetailsData) => void;
  onUpdate?:       (details: SEOProfileDetailsData) => void;
  initialData?:    SEOProfileDetailsData;
  isInitialSetup?: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────

export function SEOProfileDetails({
  onSave,
  onUpdate,
  initialData,
  isInitialSetup = false,
}: SEOProfileDetailsProps) {
  const [formData,   setFormData]   = useState<SEOProfileDetailsData>(initialData || DEFAULT_DATA);
  const [isSaving,   setIsSaving]   = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const isDirtyRef        = useRef(false);
  const lastInitialKeyRef = useRef("");

  const descriptionLength = formData.description?.length || 0;

  // ── Stable key for change-detection (mirrors PublicationDetails) ─────────────
  const getKey = (d?: SEOProfileDetailsData) =>
    d
      ? JSON.stringify([
          d.agencyName,
          d.description,
          d.campaignTax,
          d.isActive,
          JSON.stringify(d.tags),
        ])
      : "";

  // Sync initialData → form only if user hasn't started typing
  useEffect(() => {
    if (!initialData) return;
    if (isDirtyRef.current) return;
    const incomingKey = getKey(initialData);
    if (incomingKey === lastInitialKeyRef.current) return;
    lastInitialKeyRef.current = incomingKey;
    setFormData(initialData);
    setHasChanges(false);
  }, [initialData]);

  // Track changes
  useEffect(() => {
    if (!initialData) return;
    setHasChanges(getKey(formData) !== getKey(initialData));
  }, [formData, initialData]);

  // Real-time update to parent (same guard as PublicationDetails)
  useEffect(() => {
    if (!onUpdate || isInitialSetup || !hasChanges) return;
    onUpdate(formData);
  }, [formData, onUpdate, isInitialSetup, hasChanges]);

  // ── Input helpers ─────────────────────────────────────────────────────────────

  const handleInput = (field: keyof SEOProfileDetailsData, value: string | boolean) => {
    isDirtyRef.current = true;
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDescriptionChange = (value: string) => {
    if (value.length > DESCRIPTION_CHAR_LIMIT) return;
    handleInput("description", value);
  };

  const handleTagToggle = (key: keyof SEOTags) => {
    isDirtyRef.current = true;
    setFormData(prev => ({
      ...prev,
      tags: { ...prev.tags, [key]: !prev.tags[key] },
    }));
  };

  // ── Image ─────────────────────────────────────────────────────────────────────

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image must be under 5 MB"); return; }
    isDirtyRef.current = true;
    setFormData(prev => ({ ...prev, logoFile: file, logo: URL.createObjectURL(file) }));
  };

  const handleRemoveImage = () => {
    isDirtyRef.current = true;
    setFormData(prev => ({ ...prev, logoFile: null, logo: "" }));
  };

  // ── Submit ────────────────────────────────────────────────────────────────────

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.agencyName.trim()) {
      toast.error("Agency name is required");
      return;
    }

    const taxVal = parseFloat(formData.campaignTax);
    if (isNaN(taxVal) || taxVal < 0 || taxVal > 100) {
      toast.error("Campaign tax must be between 0 and 100");
      return;
    }

    setIsSaving(true);
    try {
      const saved = await seoAgencyProfileAPI.saveProfile({
        name:         formData.agencyName.trim(),
        description:  formData.description.trim(),
        tags:         formData.tags,
        campaign_tax: taxVal,
        is_active:    formData.isActive,
        image:        formData.logoFile || undefined,
      });

      // Build updated local state from API response (mirrors PublicationDetails)
      const updatedFormData: SEOProfileDetailsData = {
        agencyName:  saved.name        || "",
        description: saved.description || "",
        campaignTax: String(saved.campaign_tax ?? 0),
        isActive:    saved.is_active   ?? true,
        tags:        saved.tags        || { seo: false, marketing: false },
        logo:        saved.image       || "",
        logoFile:    null,
      };

      setFormData(updatedFormData);
      isDirtyRef.current = false;
      setHasChanges(false);
      onSave(updatedFormData);

      toast.success(
        isInitialSetup
          ? "Agency profile created! Welcome to Public Presence & SEO."
          : "Profile updated successfully!"
      );
    } catch (error) {
      console.error("❌ Error saving SEO profile:", error);
      toast.error(error instanceof Error ? error.message : "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (!initialData) return;
    isDirtyRef.current = false;
    setFormData(initialData);
    setHasChanges(false);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white dark:bg-gray-900 rounded-2xl border border-slate-200 dark:border-gray-800 overflow-hidden shadow-sm ${inter.className}`}
    >
      {/* ── Form Header (identical structure to PublicationDetails) ── */}
      <div className="bg-gradient-to-r from-slate-50 to-white dark:from-gray-800 dark:to-gray-900 px-8 py-6 border-b border-slate-200 dark:border-gray-800">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-1">
          Agency Profile
        </h3>
        <p className="text-sm font-normal text-slate-500 dark:text-gray-400">
          {isInitialSetup
            ? "Fill in your agency information to complete the setup."
            : "Update your agency's profile for the Public Presence & SEO marketplace."}
        </p>
      </div>

      {/* ── Form Body ── */}
      <form onSubmit={handleSubmit} className="p-8">
        <div className="space-y-4">

          {/* ── Row 1: Agency Name ── */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              Agency Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.agencyName}
              onChange={e => handleInput("agencyName", e.target.value)}
              placeholder="Digital Growth Agency"
              className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
            />
          </div>

          {/* ── Row 2: Description WITH character counter (mirrors PublicationDetails) ── */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              Description
            </label>
            <textarea
              maxLength={DESCRIPTION_CHAR_LIMIT}
              value={formData.description}
              onChange={e => handleDescriptionChange(e.target.value)}
              placeholder="We provide SEO and digital marketing solutions for brands."
              rows={4}
              className="w-full text-[14px] px-4 py-3 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white resize-none placeholder:text-slate-400 transition-all font-normal"
            />
            <div className="flex justify-between items-center mt-2">
              <p className="text-xs font-normal text-slate-500 dark:text-gray-400">
                Brief description of your agency and its specialisations
              </p>
              <span className={`text-xs font-semibold transition-colors ${
                descriptionLength >= DESCRIPTION_CHAR_LIMIT
                  ? "text-red-500"
                  : descriptionLength > DESCRIPTION_CHAR_LIMIT * 0.8
                  ? "text-orange-500"
                  : "text-slate-500 dark:text-gray-400"
              }`}>
                {descriptionLength}/{DESCRIPTION_CHAR_LIMIT}
              </span>
            </div>
          </div>

          {/* ── Row 3: Service Tags ── */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              Service Tags
            </label>
            <p className="text-xs text-slate-500 dark:text-gray-400 -mt-1">
              Select the services your agency offers — producers use these to discover you
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TAG_OPTIONS.map(tag => {
                const active = !!formData.tags[tag.key];
                return (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => handleTagToggle(tag.key)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all ${
                      active
                        ? "bg-[#4880FF]/5 border-[#4880FF] shadow-sm"
                        : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 hover:border-[#4880FF]/50"
                    }`}
                  >
                    {/* Checkbox indicator */}
                    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      active
                        ? "bg-[#4880FF] border-[#4880FF]"
                        : "border-slate-300 dark:border-gray-600"
                    }`}>
                      {active && (
                        <svg className="w-3 h-3 text-white" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${active ? "text-[#4880FF]" : "text-slate-900 dark:text-white"}`}>
                        {tag.label}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                        {tag.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Row 4: Campaign Tax & Active Status (mirrors readership/circulation row) ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Campaign Tax */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Campaign Tax / GST (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={formData.campaignTax}
                  onChange={e => handleInput("campaignTax", e.target.value)}
                  placeholder="12.5"
                  className="w-full text-[14px] px-4 py-3 pr-8 bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4880FF]/50 focus:border-[#4880FF] text-slate-900 dark:text-white placeholder:text-slate-400 transition-all font-normal"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium pointer-events-none">%</span>
              </div>
              {/* Quick-pick slabs (same as newspaper GST quick picks) */}
              <div className="flex gap-1 mt-2">
                {["0", "5", "12.5", "18", "28"].map(rate => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => {
                      isDirtyRef.current = true;
                      setFormData(p => ({ ...p, campaignTax: rate }));
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all border-2 ${
                      formData.campaignTax === rate
                        ? "bg-white dark:bg-gray-700 border-[#4880FF] text-[#4880FF] shadow-sm"
                        : "bg-white dark:bg-gray-700 border-transparent text-gray-500 hover:border-gray-300"
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>
              <p className="text-xs font-normal text-slate-500 dark:text-gray-400 mt-1">
                Applied to all campaign invoices
              </p>
            </div>

            {/* Active Status */}
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-slate-900 dark:text-white">
                Profile Status
              </label>
              <div
                className="bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl p-4 flex items-center justify-between cursor-pointer"
                onClick={() => {
                  isDirtyRef.current = true;
                  setFormData(p => ({ ...p, isActive: !p.isActive }));
                }}
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {formData.isActive ? "Active" : "Inactive"}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                    {formData.isActive
                      ? "Your agency is visible to producers"
                      : "Your agency is hidden from producers"}
                  </p>
                </div>
                {/* Toggle — same visual as workspace toggles */}
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none ${
                    formData.isActive ? "bg-[#4880FF]" : "bg-slate-300 dark:bg-gray-600"
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                    formData.isActive ? "translate-x-6" : "translate-x-1"
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* ── Row 5: Agency Logo (mirrors newspaper logo upload) ── */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              Agency Logo
            </label>
            <label className="cursor-pointer block">
              <input type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
              {formData.logo ? (
                <div className="relative w-32 h-32 rounded-2xl overflow-hidden border border-slate-200 dark:border-gray-700 shadow-sm">
                  <img src={formData.logo} alt="Agency logo" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={e => { e.preventDefault(); e.stopPropagation(); handleRemoveImage(); }}
                    className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-200 dark:border-gray-700 rounded-2xl p-8 text-center hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors max-w-xs">
                  <Upload className="w-8 h-8 text-slate-300 dark:text-gray-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-700 dark:text-gray-300">Click to upload logo</p>
                  <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5 MB</p>
                </div>
              )}
            </label>
          </div>

          {/* ── Action Buttons (identical structure to PublicationDetails) ── */}
          <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-gray-800">
            {!isInitialSetup && hasChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={isSaving}
                className="px-6 py-3 bg-white dark:bg-gray-800 text-slate-700 dark:text-gray-300 border border-slate-300 dark:border-gray-700 rounded-xl font-medium hover:bg-slate-50 dark:hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <X className="w-4 h-4" />
                Discard Changes
              </button>
            )}
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3 bg-[#4880FF] hover:bg-[#386fe5] text-white rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2.5 min-w-[180px] justify-center shadow-lg shadow-[#4880FF]/25"
            >
              {isSaving ? (
                <><Loader2 className="w-5 h-5 animate-spin" /><span>Saving...</span></>
              ) : (
                <><Save className="w-5 h-5" /><span>{isInitialSetup ? "Complete Setup" : "Save Changes"}</span></>
              )}
            </button>
          </div>

        </div>
      </form>
    </motion.div>
  );
}