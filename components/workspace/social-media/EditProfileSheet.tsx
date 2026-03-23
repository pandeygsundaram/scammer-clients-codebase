// components/workspace/social-media/EditProfileSheet.tsx

"use client";

import { useState, useEffect, useRef } from "react";
import {
  X, Upload, Camera, Info, Globe, Share2, MapPin, Clock,
  Youtube, Instagram, CheckCircle, Plus, Trash2, AtSign,
  LayoutGrid, Layers, MessageCircle, Pencil,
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
  createUserPlatform,
  updateUserPlatform,
  deleteUserPlatform,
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

// ── Platform icon helper ────────────────────────────────────────────────────
function getPlatformConfig(name: string) {
  const n = name.toLowerCase();
  if (n === "youtube")   return { icon: "Youtube",   bgColor: "bg-red-50",   textColor: "text-red-600"   };
  if (n === "instagram") return { icon: "Instagram", bgColor: "bg-pink-50",  textColor: "text-pink-600"  };
  if (n === "facebook")  return { icon: "Facebook",  bgColor: "bg-blue-50",  textColor: "text-blue-600"  };
  if (n === "twitter" || n === "x") return { icon: "AtSign", bgColor: "bg-slate-100", textColor: "text-slate-800" };
  if (n === "linkedin")  return { icon: "AtSign",   bgColor: "bg-blue-50",  textColor: "text-blue-700"  };
  return { icon: "Globe", bgColor: "bg-slate-50", textColor: "text-slate-600" };
}

function PlatformIcon({ name, className }: { name: string; className?: string }) {
  const n = name.toLowerCase();
  if (n === "youtube")   return <Youtube   className={className} />;
  if (n === "instagram") return <Instagram className={className} />;
  if (n === "facebook")  return <AtSign    className={className} />;
  if (n === "twitter" || n === "x") return <AtSign className={className} />;
  if (n === "linkedin")  return <AtSign    className={className} />;
  return <Globe className={className} />;
}

// ── Deliverable section sub-component (from mock) ──────────────────────────
function DeliverableSection({
  section,
  onUpdate,
  onDelete,
}: {
  section: { id: string; title: string; items: string[] };
  onUpdate: (updated: { id: string; title: string; items: string[] }) => void;
  onDelete: () => void;
}) {
  const handleItemChange = (index: number, value: string) => {
    const newItems = [...section.items];
    newItems[index] = value;
    onUpdate({ ...section, items: newItems });
  };
  const handleItemDelete = (index: number) => {
    onUpdate({ ...section, items: section.items.filter((_, i) => i !== index) });
  };
  const handleItemAdd = () => {
    onUpdate({ ...section, items: [...section.items, ""] });
  };

  return (
    <div className="bg-white p-6 rounded-[20px] border border-slate-100 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 border border-slate-100">
          <Layers className="w-5 h-5" />
        </div>
        <Input
          value={section.title}
          onChange={(e) => onUpdate({ ...section, title: e.target.value })}
          className="font-bold text-lg text-slate-900 border-transparent bg-transparent hover:bg-slate-50 focus:bg-white focus:border-[#4880FF] px-2 h-10 flex-1 rounded-lg transition-all"
        />
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="text-slate-400 hover:text-red-500 hover:bg-red-50 ml-auto shrink-0 rounded-full w-8 h-8"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="space-y-0 divide-y divide-slate-50">
        {section.items.map((item, index) => (
          <div key={index} className="flex gap-3 group py-3 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-200 group-hover:bg-[#4880FF] transition-colors shrink-0" />
            <Input
              value={item}
              onChange={(e) => handleItemChange(index, e.target.value)}
              placeholder="Enter deliverable..."
              className="bg-transparent border-transparent focus:bg-slate-50 focus:border-slate-200 focus:ring-0 transition-all h-8 text-sm text-slate-600 font-medium px-2 flex-1"
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => handleItemDelete(index)}
              className="text-slate-300 hover:text-red-500 hover:bg-red-50 h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleItemAdd}
          className="text-slate-400 hover:text-[#4880FF] hover:bg-blue-50 text-xs h-8 font-medium w-full justify-start mt-2 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5 mr-2" /> Add Item
        </Button>
      </div>
    </div>
  );
}

// ── Main Component ──────────────────────────────────────────────────────────
export function EditProfileSheet({
  open,
  onClose,
  profile,
  languages,
  cities,
  availableSocialMedia,
  onSaved,
}: EditProfileSheetProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // API-backed fields
  const [description, setDescription]       = useState("");
  const [responseTime, setResponseTime]     = useState("");
  const [youtubeCategory, setYoutubeCategory] = useState("");
  const [metaRole, setMetaRole]             = useState("");
  const [selectedLanguageIds, setSelectedLanguageIds] = useState<string[]>([]);
  const [selectedCityIds, setSelectedCityIds]         = useState<string[]>([]);
  const [imagePreview, setImagePreview]     = useState<string | null>(null);
  const [imageFile, setImageFile]           = useState<File | null>(null);
  const [isSaving, setIsSaving]             = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Frontend-only fields (not in API, displayed for UX)
  const [creatorType, setCreatorType]       = useState("");
  const [category, setCategory]             = useState("");
  const [location, setLocation]             = useState("");
  const [langSearch, setLangSearch]         = useState("");

  // Social platforms — include socialmediaId for API calls
  const [platforms, setPlatforms] = useState<Array<{
    id: string;             // local temp id OR existing platform UUID
    isExisting: boolean;    // true = already in API, false = new
    socialmediaId: string;  // UUID from platform-list (for POST body)
    name: string;
    handle: string;
    engagement: string;
    icon: string;
    bgColor: string;
    textColor: string;
    stats: Array<{ label: string; value: string; trend?: string; trendColor?: string }>;
  }>>([]);

  // Core deliverables (frontend-only, from mock design)
  const [deliverables, setDeliverables] = useState<Array<{
    id: string;
    title: string;
    items: string[];
  }>>([]);

  // Hydrate from profile on open
  useEffect(() => {
    if (!open || !profile) return;
    setDescription(profile.description || "");
    setResponseTime(profile.response_time || "");
    setYoutubeCategory(profile.youtube_category || "");
    setMetaRole(profile.meta_role || "");
    setSelectedLanguageIds(profile.language?.map((l) => l.id) || []);
    setSelectedCityIds(profile.coverage_city?.map((c) => c.id) || []);
    setImagePreview(profile.image || null);
    setImageFile(null);
    setLangSearch("");

    // Hydrate existing platforms from API into local editable state
    if (profile.platforms && profile.platforms.length > 0) {
      setPlatforms(profile.platforms.map((p) => {
        const smName = p.socialmedia?.name || "";
        const cfg = getPlatformConfig(smName);
        const extraStats = Object.entries(p.extra_fields || {}).map(([label, value]) => ({
          label,
          value: String(value),
        }));
        return {
          id: p.id,
          isExisting: true,
          socialmediaId: p.socialmedia?.id || "",
          name: smName,
          handle: p.profile_link || "",
          engagement: "",
          icon: cfg.icon,
          bgColor: cfg.bgColor,
          textColor: cfg.textColor,
          stats: extraStats.length > 0 ? extraStats : [{ label: "Followers", value: "0" }],
        };
      }));
    } else {
      setPlatforms([]);
    }
  }, [open, profile]);

  const toggleLanguage = (id: string) =>
    setSelectedLanguageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleCity = (id: string) =>
    setSelectedCityIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleAddSection = () => {
    setDeliverables((prev) => [
      ...prev,
      { id: Date.now().toString(), title: "New Section", items: [""] },
    ]);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // 1. Upload image if changed
      if (imageFile) {
        setIsUploadingImage(true);
        try { await uploadProfileImage(imageFile); }
        catch { toast.error("Failed to upload image, continuing with other changes"); }
        finally { setIsUploadingImage(false); }
      }

      // 2. Update profile (POST = create/update on this endpoint)
      const payload: UpdateProfilePayload = {
        description,
        response_time: responseTime,
        youtube_category: youtubeCategory,
        meta_role: metaRole,
        coverage_city: selectedCityIds,
        language: selectedLanguageIds,
      };
      await updateAgencyProfile(payload);

      // 3. Save platforms — new ones POST, existing ones PATCH
      for (const p of platforms) {
        // Build extra_fields from stats array
        const extra_fields: Record<string, string | number> = {};
        for (const stat of p.stats) {
          if (stat.label.trim()) {
            const numVal = Number(stat.value);
            extra_fields[stat.label.trim()] = isNaN(numVal) ? stat.value : numVal;
          }
        }

        if (p.isExisting) {
          // PATCH existing platform
          try {
            await updateUserPlatform(p.id, {
              profile_link: p.handle || undefined,
              extra_fields,
            });
          } catch {
            toast.error(`Failed to update ${p.name} platform`);
          }
        } else if (p.socialmediaId) {
          // POST new platform
          try {
            await createUserPlatform({
              socialmedia: p.socialmediaId,
              profile_link: p.handle || undefined,
              extra_fields,
            });
          } catch {
            toast.error(`Failed to create ${p.name} platform`);
          }
        }
      }

      toast.success("Profile updated successfully");
      await onSaved();
      onClose();
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredLanguages = languages.filter((l) =>
    l.name.toLowerCase().includes(langSearch.toLowerCase())
  );

  const initials = profile?.name
    ? profile.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent
        side="right"
        className="w-[550px] sm:w-[720px] sm:max-w-none p-0 flex flex-col bg-[#F1F5F9] [&>button]:hidden"
      >
        <SheetTitle className="sr-only">Edit Profile</SheetTitle>

        {/* ── Header ── */}
        <div className="px-8 py-6 border-b border-white/40 bg-white sticky top-0 z-20 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Edit Profile</h2>
              <p className="text-slate-500 text-sm mt-1">
                Update details for{" "}
                <span className="font-semibold text-[#4880FF]">{profile?.name || "your profile"}</span>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-blue-50 text-[#4880FF] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Editing Mode
              </div>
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

        {/* ── Scrollable content ── */}
        <div className="flex-1 overflow-y-auto px-8 py-8 space-y-8">

          {/* ── Basic Info (from mock) ── */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-[#4880FF] text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
                <Info className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Basic Info</h4>
                <p className="text-[11px] text-slate-500">Identity and categorization</p>
              </div>
            </div>

            <div className="grid gap-4">
              {/* Profile picture upload */}
              <div className="flex items-center gap-4">
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-slate-100 shadow-sm bg-gradient-to-br from-[#4880FF] to-[#7b6df0] flex items-center justify-center">
                    {imagePreview ? (
                      <img src={imagePreview} alt="Profile" className="w-full h-full object-cover" />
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
                  <div className="absolute bottom-0 right-0 bg-[#4880FF] text-white p-1 rounded-full border-2 border-white shadow-sm">
                    <Pencil className="w-3 h-3" />
                  </div>
                </div>
                <div className="space-y-2 flex-1">
                  <div>
                    <h5 className="font-semibold text-slate-900 text-sm">Profile Picture</h5>
                    <p className="text-[11px] text-slate-500">Recommended 800×800px. JPG, PNG supported.</p>
                  </div>
                  <div className="flex gap-2">
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                    <Button
                      variant="outline"
                      className="h-8 text-[11px] border-slate-200 gap-1.5 hover:bg-slate-50 px-3"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-3 h-3" /> Upload New
                    </Button>
                    {imagePreview && (
                      <Button
                        variant="ghost"
                        className="h-8 text-[11px] text-red-500 hover:text-red-600 hover:bg-red-50 px-3"
                        onClick={() => { setImagePreview(null); setImageFile(null); }}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Channel Name (read-only from API) */}
              <div className="grid gap-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-slate-700">Channel Name</Label>
                <Input
                  id="name"
                  value={profile?.name || ""}
                  readOnly
                  placeholder="e.g. TV9 Kannada"
                  className="h-10 text-sm bg-slate-50 border-slate-200 rounded-lg text-slate-500 cursor-not-allowed"
                />
              </div>

              {/* Creator Type & Category */}
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="type" className="text-xs font-semibold text-slate-700">Creator Type</Label>
                  <Select value={creatorType} onValueChange={setCreatorType}>
                    <SelectTrigger className="h-10 text-sm bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] rounded-lg">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Individual">Individual</SelectItem>
                      <SelectItem value="Brand">Brand</SelectItem>
                      <SelectItem value="Agency">Agency</SelectItem>
                      <SelectItem value="Founder-led">Founder-led</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="category" className="text-xs font-semibold text-slate-700">Category</Label>
                  <Input
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. News Channel"
                    className="h-10 text-sm bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-lg"
                  />
                </div>
              </div>

              {/* Meta Role & YouTube Categories */}
              <div className="grid gap-3">
                <div className="grid gap-1.5">
                  <Label htmlFor="metaRole" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Instagram className="w-3 h-3 text-pink-600" />
                    Meta Role / Niche
                  </Label>
                  <Input
                    id="metaRole"
                    value={metaRole}
                    onChange={(e) => setMetaRole(e.target.value)}
                    placeholder="e.g. Entertainer, Educator, Influencer"
                    className="h-10 text-sm bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-lg"
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="youtubeCategories" className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                    <Youtube className="w-3 h-3 text-red-600" />
                    YouTube Categories
                  </Label>
                  <Input
                    id="youtubeCategories"
                    value={youtubeCategory}
                    onChange={(e) => setYoutubeCategory(e.target.value)}
                    placeholder="e.g. Film, OTT, Food"
                    className="h-10 text-sm bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-lg"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* ── Languages — standalone card matching screenshot ── */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-900">Languages</h4>
                <p className="text-[11px] text-slate-500">Select all languages you create content in</p>
              </div>
            </div>

            {/* Search — no wrapping form field, just a plain input */}
            <Input
              value={langSearch}
              onChange={(e) => setLangSearch(e.target.value)}
              placeholder="Search languages..."
              className="h-10 bg-slate-50 border-slate-200 text-sm mb-3 focus:bg-white focus:border-[#4880FF]"
            />

            {/* Pills — no enclosing box, just the pills directly */}
            <div className="flex flex-wrap gap-2">
              {filteredLanguages.map((lang) => {
                const selected = selectedLanguageIds.includes(lang.id);
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => toggleLanguage(lang.id)}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                      selected
                        ? "bg-[#4880FF] border-[#4880FF] text-white"
                        : "bg-white border-slate-200 text-slate-700 hover:border-[#4880FF] hover:text-[#4880FF]"
                    }`}
                  >
                    {selected && <CheckCircle className="w-3.5 h-3.5" />}
                    {lang.name}
                  </button>
                );
              })}
            </div>

            {selectedLanguageIds.length > 0 && (
              <p className="text-[11px] text-slate-400 mt-3">
                {selectedLanguageIds.length} language{selectedLanguageIds.length > 1 ? "s" : ""} selected
              </p>
            )}
          </div>

          {/* ── Details & Location (from mock) ── */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-slate-900">Details & Location</h4>
                <p className="text-xs text-slate-500">Where you are and what you do</p>
              </div>
            </div>

            <div className="grid gap-5">
              <div className="grid grid-cols-2 gap-5">
                {/* Location (frontend-only) */}
                <div className="grid gap-2">
                  <Label htmlFor="location" className="text-sm font-semibold text-slate-700">Location</Label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      id="location"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Mumbai, India"
                      className="pl-11 h-12 bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-xl"
                    />
                  </div>
                </div>
                {/* Response Time (API backed) */}
                <div className="grid gap-2">
                  <Label htmlFor="response" className="text-sm font-semibold text-slate-700">Response Time</Label>
                  <div className="relative">
                    <Clock className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                    <Input
                      id="response"
                      value={responseTime}
                      onChange={(e) => setResponseTime(e.target.value)}
                      placeholder="e.g. 2-4 hours"
                      className="pl-11 h-12 bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-xl"
                    />
                  </div>
                </div>
              </div>

              {/* Coverage Cities (API backed) */}
              <div className="grid gap-2">
                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Coverage Cities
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

              {/* About (API backed) */}
              <div className="grid gap-2">
                <Label htmlFor="description" className="text-sm font-semibold text-slate-700">About</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Describe your channel and audience..."
                  className="resize-none bg-slate-50 border-slate-200 focus:bg-white focus:border-[#4880FF] transition-all rounded-xl leading-relaxed p-4"
                />
              </div>
            </div>
          </div>

          {/* ── Social Platforms (from mock — inline editable) ── */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-pink-500 text-white flex items-center justify-center shadow-lg shadow-pink-500/20">
                  <Share2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Social Platforms</h4>
                  <p className="text-[11px] text-slate-500">Manual data entry</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Use first available platform from API, or fallback to Instagram
                  const firstSm = availableSocialMedia[0];
                  const defaultName = firstSm?.name || "Instagram";
                  const defaultId   = firstSm?.id || "";
                  const cfg = getPlatformConfig(defaultName);
                  setPlatforms((prev) => [
                    ...prev,
                    {
                      id: Date.now().toString(),
                      isExisting: false,
                      socialmediaId: defaultId,
                      name: defaultName,
                      handle: "",
                      engagement: "0%",
                      icon: cfg.icon,
                      bgColor: cfg.bgColor,
                      textColor: cfg.textColor,
                      stats: [
                        { label: "Followers", value: "0", trend: "--" },
                        { label: "Reach", value: "0" },
                        { label: "Engagement", value: "0%" },
                      ],
                    },
                  ]);
                }}
                className="h-8 px-3 text-[11px] font-bold text-[#4880FF] bg-blue-50 hover:bg-[#4880FF] hover:text-white rounded-lg transition-all"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> ADD
              </Button>
            </div>

            <div className="space-y-4">
              {platforms.map((platform, platformIndex) => (
                <div
                  key={platform.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 overflow-hidden transition-all hover:shadow-md hover:border-blue-200/60"
                >
                  {/* Platform header row */}
                  <div className="flex items-center justify-between p-3 bg-white border-b border-slate-100 gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className={`p-2 rounded-lg ${platform.bgColor} shrink-0`}>
                        <PlatformIcon name={platform.name} className={`w-4 h-4 ${platform.textColor}`} />
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                        <select
                          value={platform.socialmediaId || platform.name}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            const sm = availableSocialMedia.find((s) => s.id === selectedId);
                            const displayName = sm?.name || selectedId;
                            const config = getPlatformConfig(displayName);
                            const newPlatforms = [...platforms];
                            newPlatforms[platformIndex] = {
                              ...newPlatforms[platformIndex],
                              socialmediaId: selectedId,
                              name: displayName,
                              icon: config.icon,
                              bgColor: config.bgColor,
                              textColor: config.textColor,
                            };
                            setPlatforms(newPlatforms);
                          }}
                          className="text-xs font-bold text-slate-900 uppercase tracking-wider bg-transparent border-none p-0 focus:ring-0 cursor-pointer hover:text-blue-600 w-fit"
                        >
                          {availableSocialMedia.length > 0 ? (
                            availableSocialMedia.map((sm) => (
                              <option key={sm.id} value={sm.id}>
                                {sm.name}
                              </option>
                            ))
                          ) : (
                            ["YouTube", "Instagram", "Facebook", "Twitter", "LinkedIn"].map((p) => (
                              <option key={p} value={p}>{p}</option>
                            ))
                          )}
                        </select>
                        <div className="flex items-center gap-2">
                          <AtSign className="w-3 h-3 text-slate-400 shrink-0" />
                          <Input
                            value={platform.handle}
                            onChange={(e) => {
                              const newPlatforms = [...platforms];
                              newPlatforms[platformIndex].handle = e.target.value;
                              setPlatforms(newPlatforms);
                            }}
                            className="h-6 text-xs bg-transparent border-none p-0 focus-visible:ring-0 text-slate-600 placeholder-slate-400 font-medium w-full"
                            placeholder="username"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 pl-3 border-l border-slate-100">
                      <div className="text-right shrink-0">
                        <p className="text-[10px] text-slate-400 font-bold uppercase mb-0.5">Engagement</p>
                        <Input
                          value={platform.engagement}
                          onChange={(e) => {
                            const newPlatforms = [...platforms];
                            newPlatforms[platformIndex].engagement = e.target.value;
                            setPlatforms(newPlatforms);
                          }}
                          className="h-6 text-xs text-right font-bold text-slate-900 bg-transparent border-none p-0 focus-visible:ring-0 w-16"
                          placeholder="0%"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setPlatforms((prev) => prev.filter((_, i) => i !== platformIndex))}
                        className="text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg h-7 w-7 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Stats grid */}
                  <div className="p-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {platform.stats.map((stat, statIndex) => (
                        <div
                          key={statIndex}
                          className="bg-white p-2 rounded-lg border border-slate-100 shadow-sm flex flex-col gap-1 hover:border-blue-100 transition-colors"
                        >
                          <Input
                            value={stat.label}
                            onChange={(e) => {
                              const newPlatforms = [...platforms];
                              newPlatforms[platformIndex].stats[statIndex].label = e.target.value;
                              setPlatforms(newPlatforms);
                            }}
                            className="h-4 text-[10px] text-slate-400 font-bold uppercase tracking-wide bg-transparent border-none p-0 focus-visible:ring-0 w-full"
                            placeholder="LABEL"
                          />
                          <div className="flex items-center justify-between gap-1">
                            <Input
                              value={stat.value}
                              onChange={(e) => {
                                const newPlatforms = [...platforms];
                                newPlatforms[platformIndex].stats[statIndex].value = e.target.value;
                                setPlatforms(newPlatforms);
                              }}
                              className="h-5 text-sm font-bold text-slate-900 bg-transparent border-none p-0 focus-visible:ring-0 w-full"
                              placeholder="0"
                            />
                            {stat.trend !== undefined && (
                              <Input
                                value={stat.trend}
                                onChange={(e) => {
                                  const newPlatforms = [...platforms];
                                  newPlatforms[platformIndex].stats[statIndex].trend = e.target.value;
                                  setPlatforms(newPlatforms);
                                }}
                                className={`h-5 text-[10px] font-bold text-right bg-transparent border-none p-0 focus-visible:ring-0 w-12 shrink-0 ${(stat.trend || "").includes("↗") ? "text-green-600" : "text-slate-400"}`}
                                placeholder="+0%"
                              />
                            )}
                          </div>
                        </div>
                      ))}
                      {/* Add stat cell */}
                      <div
                        className="border border-dashed border-slate-200 rounded-lg flex items-center justify-center p-2 cursor-pointer hover:bg-slate-100 hover:border-slate-300 transition-all group/add"
                        onClick={() => {
                          const newPlatforms = [...platforms];
                          newPlatforms[platformIndex].stats.push({ label: "", value: "", trend: "" });
                          setPlatforms(newPlatforms);
                        }}
                      >
                        <Plus className="w-4 h-4 text-slate-300 group-hover/add:text-slate-500" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {platforms.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-slate-400 mb-3">No platforms added yet</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const firstSm = availableSocialMedia[0];
                      const defaultName = firstSm?.name || "Instagram";
                      const defaultId   = firstSm?.id || "";
                      const cfg = getPlatformConfig(defaultName);
                      setPlatforms([{
                        id: Date.now().toString(),
                        isExisting: false,
                        socialmediaId: defaultId,
                        name: defaultName,
                        handle: "",
                        engagement: "0%",
                        icon: cfg.icon,
                        bgColor: cfg.bgColor,
                        textColor: cfg.textColor,
                        stats: [
                          { label: "Followers", value: "0", trend: "--" },
                          { label: "Reach", value: "0" },
                          { label: "Engagement", value: "0%" },
                        ],
                      }]);
                    }}
                    className="text-[#4880FF] hover:bg-blue-50 text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Platform
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* ── Core Deliverables (from mock) ── */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/60 pb-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <LayoutGrid className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">Core Deliverables</h4>
                  <p className="text-[11px] text-slate-500">Service offerings</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleAddSection}
                className="h-8 px-3 text-[11px] font-bold text-[#4880FF] bg-blue-50 hover:bg-[#4880FF] hover:text-white rounded-lg transition-all"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> SECTION
              </Button>
            </div>

            <div className="grid gap-4">
              {deliverables.map((section, index) => (
                <DeliverableSection
                  key={section.id}
                  section={section}
                  onUpdate={(updated) => {
                    const newDeliverables = [...deliverables];
                    newDeliverables[index] = updated;
                    setDeliverables(newDeliverables);
                  }}
                  onDelete={() => setDeliverables((prev) => prev.filter((_, i) => i !== index))}
                />
              ))}
              {deliverables.length === 0 && (
                <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center">
                  <p className="text-sm text-slate-400 mb-3">No deliverable sections yet</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleAddSection}
                    className="text-[#4880FF] hover:bg-blue-50 text-xs font-bold"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Section
                  </Button>
                </div>
              )}
            </div>
          </div>

        </div>

        {/* ── Footer ── */}
        <div className="px-8 py-5 border-t border-slate-200 bg-white sticky bottom-0 z-20 flex sm:justify-between items-center">
          <p className="text-xs text-slate-400 hidden sm:block font-medium">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 mr-2" />
            All changes saved
          </p>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
              className="flex-1 sm:flex-none border-slate-200 hover:bg-slate-50 text-slate-600 rounded-xl h-11 px-6 font-medium"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 sm:flex-none bg-[#4880FF] hover:bg-[#3b6ed6] text-white shadow-lg shadow-blue-500/30 rounded-xl h-11 px-8 font-bold tracking-wide transition-all hover:scale-105 active:scale-95"
            >
              {isSaving
                ? isUploadingImage ? "Uploading image…" : "Saving…"
                : "Save Changes"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}