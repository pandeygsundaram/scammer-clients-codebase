// components/workspace/social-media/EditProfileSheet.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import {
  X, Save, Upload, Camera, Info, Globe, Share2,
  MapPin, Clock, Youtube, Instagram, CheckCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AgencyProfile,
  Language,
  City,
  SocialMediaType,
  UserPlatform,
  updateAgencyProfile,
  uploadProfileImage,
  UpdateProfilePayload,
} from "@/lib/api/socialMediaProfile";
import toast from "react-hot-toast";

interface EditProfileSheetProps {
  open: boolean;
  onClose: () => void;
  profile: AgencyProfile | null;
  userPlatforms: UserPlatform[];
  languages: Language[];
  cities: City[];
  availableSocialMedia: SocialMediaType[];
  onSaved: () => Promise<void>;
}

export function EditProfileSheet({
  open,
  onClose,
  profile,
  languages,
  cities,
  onSaved,
}: EditProfileSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form state
  const [description, setDescription] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [youtubeCategory, setYoutubeCategory] = useState("");
  const [metaRole, setMetaRole] = useState("");
  const [selectedLanguageIds, setSelectedLanguageIds] = useState<string[]>([]);
  const [selectedCityIds, setSelectedCityIds] = useState<string[]>([]);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Language search
  const [langSearch, setLangSearch] = useState("");

  useEffect(() => {
    if (open && profile) {
      setDescription(profile.description || "");
      setResponseTime(profile.response_time || "");
      setYoutubeCategory(profile.youtube_category || "");
      setMetaRole(profile.meta_role || "");
      setSelectedLanguageIds(profile.language?.map((l) => l.id) || []);
      setSelectedCityIds(profile.coverage_city?.map((c) => c.id) || []);
      setImagePreview(profile.image || null);
      setImageFile(null);
    }
  }, [open, profile]);

  const toggleLanguage = (id: string) => {
    setSelectedLanguageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleCity = (id: string) => {
    setSelectedCityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Upload image first if changed
      if (imageFile) {
        setIsUploadingImage(true);
        try {
          await uploadProfileImage(imageFile);
        } catch {
          toast.error("Failed to upload image, continuing with other changes");
        } finally {
          setIsUploadingImage(false);
        }
      }

      const payload: UpdateProfilePayload = {
        description,
        response_time: responseTime,
        youtube_category: youtubeCategory,
        meta_role: metaRole,
        coverage_city: selectedCityIds,
        language: selectedLanguageIds,
      };

      await updateAgencyProfile(payload);
      toast.success("Profile updated successfully");
      await onSaved();
      onClose();
    } catch (e) {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredLanguages = languages.filter((l) =>
    l.name.toLowerCase().includes(langSearch.toLowerCase())
  );

  const initials = profile?.name
    ? profile.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-[550px] sm:w-[720px] sm:max-w-none p-0 flex flex-col bg-[#F1F5F9] [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Edit Profile</SheetTitle>

        {/* Header */}
        <div className="px-8 py-5 border-b border-white/40 bg-white sticky top-0 z-20 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Edit Profile</h2>
              <p className="text-slate-500 text-sm mt-0.5">
                Update your social media profile details
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge
                variant="outline"
                className="text-[#4880FF] border-blue-200 bg-blue-50 text-xs font-bold uppercase"
              >
                Editing Mode
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onClose}
                disabled={isSaving}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-5">

          {/* Profile Image */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-purple-500 text-white flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Profile Image</h4>
                <p className="text-[11px] text-slate-500">JPG, PNG recommended 800×800px</p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative group shrink-0">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-slate-100 shadow-sm bg-gradient-to-br from-[#4880FF] to-[#7b6df0] flex items-center justify-center">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-white">{initials}</span>
                  )}
                </div>
                <div
                  className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-6 h-6 text-white" />
                </div>
              </div>

              <div className="space-y-2 flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs border-slate-200 gap-1.5 hover:bg-slate-50"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-3 h-3" />
                    Upload New
                  </Button>
                  {imagePreview && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => {
                        setImagePreview(null);
                        setImageFile(null);
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#4880FF] text-white flex items-center justify-center">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Channel Details</h4>
                <p className="text-[11px] text-slate-500">Platform categories and roles</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Youtube className="w-3 h-3 text-red-500" />
                    YouTube Category
                  </Label>
                  <Input
                    value={youtubeCategory}
                    onChange={(e) => setYoutubeCategory(e.target.value)}
                    placeholder="e.g. Film, OTT, Entertainment"
                    className="h-9 bg-slate-50 border-slate-200 text-sm focus:bg-white focus:border-[#4880FF]"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Instagram className="w-3 h-3 text-pink-500" />
                    Meta Role / Niche
                  </Label>
                  <Input
                    value={metaRole}
                    onChange={(e) => setMetaRole(e.target.value)}
                    placeholder="e.g. Entertainer, Educator"
                    className="h-9 bg-slate-50 border-slate-200 text-sm focus:bg-white focus:border-[#4880FF]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">About / Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell producers about your channel and audience..."
                  rows={3}
                  className="bg-slate-50 border-slate-200 text-sm focus:bg-white focus:border-[#4880FF] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Location & Response */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-violet-500 text-white flex items-center justify-center">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Location & Availability</h4>
                <p className="text-[11px] text-slate-500">Coverage area and response time</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Response Time */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  Response Time
                </Label>
                <Input
                  value={responseTime}
                  onChange={(e) => setResponseTime(e.target.value)}
                  placeholder="e.g. 2-4 hours"
                  className="h-9 bg-slate-50 border-slate-200 text-sm focus:bg-white focus:border-[#4880FF]"
                />
              </div>

              {/* Cities */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3 h-3" />
                  Coverage Cities
                </Label>
                <div className="flex flex-wrap gap-2">
                  {cities.map((city) => {
                    const selected = selectedCityIds.includes(city.id);
                    return (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => toggleCity(city.id)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          selected
                            ? "bg-[#4880FF] border-[#4880FF] text-white"
                            : "bg-white border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF]"
                        }`}
                      >
                        {selected && <CheckCircle className="w-3 h-3" />}
                        {city.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Languages */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center">
                <Share2 className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">Languages</h4>
                <p className="text-[11px] text-slate-500">Select all languages you create content in</p>
              </div>
            </div>

            <Input
              value={langSearch}
              onChange={(e) => setLangSearch(e.target.value)}
              placeholder="Search languages..."
              className="h-8 bg-slate-50 border-slate-200 text-sm mb-3"
            />

            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {filteredLanguages.map((lang) => {
                const selected = selectedLanguageIds.includes(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => toggleLanguage(lang.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      selected
                        ? "bg-[#4880FF] border-[#4880FF] text-white"
                        : "bg-white border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF]"
                    }`}
                  >
                    {selected && <CheckCircle className="w-3 h-3" />}
                    {lang.name}
                  </button>
                );
              })}
            </div>

            {selectedLanguageIds.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-2">
                {selectedLanguageIds.length} language{selectedLanguageIds.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* Bottom padding */}
          <div className="h-20" />
        </div>

        {/* Footer */}
        <div className="px-8 py-4 border-t border-slate-200 bg-white sticky bottom-0 z-20">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-400 hidden sm:flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Changes will be saved to your profile
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isSaving}
                className="border-slate-200 text-slate-600 rounded-xl h-10 px-5"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white shadow-lg shadow-blue-500/20 rounded-xl h-10 px-7 font-bold"
              >
                {isSaving
                  ? isUploadingImage
                    ? "Uploading image..."
                    : "Saving..."
                  : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}