"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Upload, Save, CheckCircle2, Loader2, AlertCircle, Camera, X,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { paidAdsProfileAPI, PaidAdsProfile } from "@/lib/api/PaidAds/paidAdsProfile";
import toast from "react-hot-toast";

interface ProfileSettingsProps {
  /** Called after a successful save so the parent card can refresh */
  onSave?: (profile: PaidAdsProfile) => void;
  /** Optional: initial data if parent already fetched the profile */
  initialData?: PaidAdsProfile | null;
}

export function ProfileSettings({ onSave, initialData }: ProfileSettingsProps) {
  // ── form state ──
  const [name,        setName]        = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl,    setImageUrl]    = useState<string | null>(null);
  const [previewImg,  setPreviewImg]  = useState<string | null>(null);

  // ── UI state ──
  const [isLoading,  setIsLoading]  = useState(!initialData);
  const [isSaving,   setIsSaving]   = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [isDirty,    setIsDirty]    = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── populate form ──
  const populate = (profile: PaidAdsProfile) => {
    setName(profile.name || "");
    setDescription(profile.description || "");
    setImageUrl(profile.image || null);
    setPreviewImg(profile.image || null);
  };

  useEffect(() => {
    if (initialData) {
      populate(initialData);
      setIsLoading(false);
      return;
    }

    // fetch fresh
    (async () => {
      setIsLoading(true);
      setError(null);
      try {
        const profile = await paidAdsProfileAPI.getProfile();
        if (profile) populate(profile);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load profile");
      } finally {
        setIsLoading(false);
      }
    })();
  }, [initialData]);

  // ── image handling ──
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be under 2 MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target?.result as string;
      setPreviewImg(base64);
      setImageUrl(base64);
      setIsDirty(true);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreviewImg(null);
    setImageUrl(null);
    setIsDirty(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── save ──
  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("Agency name is required");
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const updated = await paidAdsProfileAPI.updateProfile({
        name:        name.trim(),
        description: description.trim(),
        image:       imageUrl || null,
      });

      toast.success("Profile saved successfully!");
      setIsDirty(false);
      onSave?.(updated);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to save profile";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  // ── loading skeleton ──
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-40" />
        <div className="flex gap-4">
          <div className="w-24 h-24 rounded-xl bg-gray-200 dark:bg-gray-700" />
          <div className="space-y-2 flex-1 pt-1">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-36" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32" />
          </div>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {[1,2].map(i => <div key={i} className="h-10 bg-gray-200 dark:bg-gray-700 rounded" />)}
        </div>
        <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* ── header ── */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Profile Settings</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Manage your agency&paos;s public profile on the CineArtery marketplace.
        </p>
      </div>

      {/* ── API error ── */}
      {error && (
        <Alert className="border-l-4 border-[#dc2626] bg-red-50 dark:bg-red-900/10">
          <AlertCircle className="h-4 w-4 text-[#dc2626]" />
          <AlertDescription className="ml-2 text-sm text-red-700 dark:text-red-400">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {/* ── Logo ── */}
      <div className="space-y-3">
        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Agency Logo
        </Label>
        <div className="flex items-start gap-4">
          {/* Preview */}
          <div className="relative w-24 h-24 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 overflow-hidden shrink-0 group">
            {previewImg ? (
              <>
                <img
                  src={previewImg}
                  alt="Agency Logo"
                  className="w-full h-full object-cover"
                />
                {/* remove overlay */}
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 dark:text-gray-600 gap-1">
                <Camera className="w-7 h-7" />
                <span className="text-[10px] font-medium text-gray-400">No logo</span>
              </div>
            )}
          </div>

          {/* Upload button */}
          <div className="space-y-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif"
              className="hidden"
              onChange={handleImageChange}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-4 h-4 mr-2" /> Upload New Logo
            </Button>
            <p className="text-xs text-gray-400 dark:text-gray-500">JPG, PNG or GIF. Max 2 MB.</p>
          </div>
        </div>
      </div>

      {/* ── Name + Type ── */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pa-name" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Agency Name <span className="text-[#dc2626]">*</span>
          </Label>
          <Input
            id="pa-name"
            value={name}
            onChange={e => { setName(e.target.value); setIsDirty(true); }}
            placeholder="e.g. Daily Karnataka"
            className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:border-[#4880FF] focus:ring-[#4880FF]/20"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pa-type" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
            Agency Type
          </Label>
          <Input
            id="pa-type"
            value="Paid Ads Agency"
            disabled
            className="bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
          />
        </div>
      </div>

      {/* ── Description ── */}
      <div className="space-y-2">
        <Label htmlFor="pa-description" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Description
        </Label>
        <Textarea
          id="pa-description"
          value={description}
          onChange={e => { setDescription(e.target.value); setIsDirty(true); }}
          placeholder="Describe your agency's expertise, platforms, and specializations..."
          className="min-h-[100px] bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 resize-none focus:border-[#4880FF] focus:ring-[#4880FF]/20"
        />
        <p className="text-xs text-gray-400">{description.length}/500 characters</p>
      </div>

      {/* ── Verification Badge ── */}
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Verification Status
        </Label>
        <div className="flex items-center gap-3 p-3 bg-[#4880FF]/5 dark:bg-[#4880FF]/10 border border-[#4880FF]/20 rounded-xl">
          <CheckCircle2 className="w-5 h-5 text-[#4880FF] shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#4880FF]">Verified Agency</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your account is verified and trusted on the marketplace.
            </p>
          </div>
        </div>
      </div>

      {/* ── Social Links ── */}
      {/* <div className="space-y-3">
        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Social & Web Presence
        </Label>
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { label: "Website",    placeholder: "https://youragency.com"    },
            { label: "Twitter/X",  placeholder: "@youragency"               },
            { label: "Facebook",   placeholder: "facebook.com/youragency"   },
            { label: "Instagram",  placeholder: "@youragency"               },
            { label: "LinkedIn",   placeholder: "linkedin.com/company/..."  },
            { label: "YouTube",    placeholder: "youtube.com/@youragency"   },
          ].map(f => (
            <div key={f.label} className="space-y-1.5">
              <Label className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {f.label}
              </Label>
              <Input
                placeholder={f.placeholder}
                className="bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-sm focus:border-[#4880FF]"
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-gray-400">Social links are stored locally and not yet synced to the API.</p>
      </div> */}

      {/* ── Save ── */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
        {isDirty && (
          <p className="text-xs text-amber-500 font-medium flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
            Unsaved changes
          </p>
        )}
        <div className="ml-auto">
          <Button
            onClick={handleSave}
            disabled={isSaving || !isDirty}
            className="bg-[#4880FF] hover:bg-[#386fe5] text-white px-6 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving…
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" /> Save Changes
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
