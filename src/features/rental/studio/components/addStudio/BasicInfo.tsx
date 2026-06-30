"use client";

import toast from "react-hot-toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { Calendar, Check, MapPin, Plus, Trash2, Upload, X } from "lucide-react";
import { integrationOptions, suggestions } from "../../config/addStudio";
import { Dispatch } from "react";
import { GalleryPhoto, StudioForm, StudioType } from "../../types/addStudio";
import { useGetCities, useGetStates } from "../../api/queries";

interface BasicInfoProps {
  currentTab: string;
  form: StudioForm;
  setForm: Dispatch<React.SetStateAction<StudioForm>>;
  featureInput: string;
  setFeatureInput: (input: string) => void;
  features: string[];
  setFeatures: Dispatch<React.SetStateAction<string[]>>;
  selectedIntegrations: string[];
  photos: { id: string; url: string; name: string }[];
  setPhotos: Dispatch<React.SetStateAction<GalleryPhoto[]>>;
  studioType: StudioType;
  setSelectedIntegrations: Dispatch<React.SetStateAction<string[]>>;
}

export const BasicInfo = ({
  currentTab,
  form,
  setForm,
  featureInput,
  setFeatureInput,
  features,
  setFeatures,
  selectedIntegrations,
  photos,
  setPhotos,
  studioType,
  setSelectedIntegrations,
}: BasicInfoProps) => {
  const { data: states } = useGetStates();

  const statesData = Array.isArray(states) ? states : (states?.data?.results || states?.data || []);
  const selectedStateObj = statesData.find((s: any) => s.id === form?.studioState);
  const availableCities = selectedStateObj?.cities || [];

  const toggleIntegration = (val: string) => {
    setSelectedIntegrations((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val],
    );
  };

  const addFeature = () => {
    const trimmed = featureInput.trim();
    if (trimmed && !features.includes(trimmed)) {
      setFeatures((f) => [...f, trimmed]);
    }
    setFeatureInput("");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remainingSlots = 12 - photos.length;

    if (remainingSlots <= 0) {
      toast.error("Gallery is full - limit is 12 photos.");
      return;
    }

    if (files.length > remainingSlots) {
      toast.error(`${files.length - remainingSlots} image(s) skipped - gallery is limited to 12 photos.`);
    }

    const allowedFiles = files.slice(0, remainingSlots);

    const newPhotos = allowedFiles.map((file) => ({
      id: crypto.randomUUID(),
      name: file.name,
      url: URL.createObjectURL(file),
      file,
    }));

    setPhotos((prev) => [...prev, ...newPhotos]);
  };

  return (
    <>
      {currentTab === "details" && (
        <section id="section-details">
          <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[14px]">
                  Studio Name <span className="text-red-400">*</span>
                </Label>
                <Input
                  placeholder="e.g. Harmony Sound Lab"
                  value={form?.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-9 text-[13px] focus-visible:ring-[#007FFF]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[14px]">
                    State <span className="text-red-400">*</span>
                  </Label>
                  <Select
                    value={form?.studioState}
                    onValueChange={(value) =>
                      setForm({ ...form, studioState: value, location: "" })
                    }
                  >
                    <SelectTrigger className="h-9 text-[13px] focus:ring-[#007FFF]">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent className="z-[200]">
                      {statesData?.map(
                        (item: { id: string; name: string }) => {
                          return (
                            <SelectItem key={item?.id} value={item?.id}>
                              {item?.name}
                            </SelectItem>
                          );
                        },
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[14px]">
                    City <span className="text-red-400">*</span>
                  </Label>
                  <Select
                    value={form?.location}
                    onValueChange={(value) =>
                      setForm({ ...form, location: value })
                    }
                    disabled={!form?.studioState}
                  >
                    <SelectTrigger className="h-9 text-[13px] focus:ring-[#007FFF]">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent className="z-[200]">
                      {availableCities?.map(
                        (item: { id: string; name: string }) => {
                          return (
                            <SelectItem key={item?.id} value={item?.id}>
                              {item?.name}
                            </SelectItem>
                          );
                        },
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[14px]">
                Map Link
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
                <Input
                  placeholder="e.g. https://..."
                  value={form?.mapLink}
                  onChange={(e) =>
                    setForm({ ...form, mapLink: e.target.value })
                  }
                  className="h-9 text-[13px] pl-9 focus-visible:ring-[#007FFF]"
                />
              </div>
              <p className="text-[11px] text-zinc-400">
                Please enter a valid HTTP/HTTPS link to the studio's map location
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-[14px]">Response Time</Label>
                <Select
                  value={form?.responseTime}
                  onValueChange={(value) =>
                    setForm({ ...form, responseTime: value })
                  }
                >
                  <SelectTrigger className="h-9 text-[13px] focus:ring-[#007FFF]">
                    <SelectValue placeholder="Select response time" />
                  </SelectTrigger>
                  <SelectContent className="z-[200]">
                    <SelectItem value="Within 30min">Within 30min</SelectItem>
                    <SelectItem value="1-2 Hrs">1-2 Hrs</SelectItem>
                    <SelectItem value="Within 24Hrs">Within 24Hrs</SelectItem>
                    <SelectItem value="After 1 Day">After 1 Day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[14px]">Established Year</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
                  <Input
                    placeholder="e.g. 2018"
                    type="number"
                    value={form?.establishedYear}
                    onChange={(e) =>
                      setForm({ ...form, establishedYear: e.target.value })
                    }
                    className="h-9 text-[13px] pl-9 focus-visible:ring-[#007FFF]"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-[14px]">About Studio</Label>
                <span
                  className={`text-[12px] tabular-nums ${form?.about.length > 300 ? "text-red-500" : form?.about.length >= 150 && form?.about.length <= 160 ? "text-emerald-500" : "text-zinc-400"}`}
                >
                  {form?.about.length}/300
                </span>
              </div>
              <Textarea
                placeholder="Describe your studio's capabilities, unique features, and what makes it special..."
                value={form?.about}
                onChange={(e) => {
                  if (e.target.value.length <= 300)
                    setForm({ ...form, about: e.target.value });
                }}
                maxLength={300}
                className="min-h-[120px] resize-none rounded-xl border border-zinc-200 bg-white p-4 text-[13px] shadow-sm transition-all placeholder:text-zinc-400 focus-visible:border-[#007FFF] focus-visible:ring-1 focus-visible:ring-[#007FFF]"
              />
              {form?.about.length > 0 && form?.about.length < 150 && (
                <p className="text-[11px] text-zinc-400 text-right">
                  Aim for 150–160 characters for best results
                </p>
              )}
            </div>

            {/* Features & Amenities */}
            <div className="space-y-1.5">
              <Label className="text-[14px]">Features & Amenities</Label>
              {features.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {features.map((f) => (
                    <Badge
                      key={f}
                      variant="secondary"
                      className="text-[14px] px-2.5 py-0.5 gap-1.5 bg-zinc-100 hover:bg-zinc-200"
                    >
                      {f}
                      <button
                        onClick={() =>
                          setFeatures((prev) => prev.filter((x) => x !== f))
                        }
                        className="hover:text-red-500 transition-colors"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              <div className="flex gap-2">
                <Input
                  placeholder="Type a custom feature and press Enter..."
                  value={featureInput}
                  onChange={(e) => setFeatureInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addFeature();
                    }
                  }}
                  className="h-9 text-[13px] flex-1 focus-visible:ring-[#007FFF]"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 text-[12px]"
                  onClick={addFeature}
                >
                  Add
                </Button>
              </div>

              {/* Quick-pick suggestions */}
              {(() => {
                const available = suggestions.filter(
                  (s) => !features.includes(s),
                );
                return available.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    <span className="text-[10px] text-zinc-400 uppercase tracking-wider mr-0.5 self-center">
                      Suggestions:
                    </span>
                    {available.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setFeatureInput(s)}
                        className="inline-flex items-center gap-1 rounded-full border border-dashed border-zinc-300 bg-white px-2.5 py-1 text-[10px] text-zinc-500 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-[#007FFF]/5 transition-colors"
                      >
                        <Plus className="h-2.5 w-2.5" />
                        {s}
                      </button>
                    ))}
                  </div>
                ) : null;
              })()}
            </div>

            {/* Integrations Section */}
            <div className="pt-6 border-t border-zinc-100 space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-[14px]">Integrations</Label>
              </div>
              <div>
                <div className="flex flex-wrap gap-2">
                  {integrationOptions[studioType].map((opt) => {
                    const isSelected = selectedIntegrations.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleIntegration(opt)}
                        className={cn(
                          "rounded-lg border px-2 py-1 text-[12px] font-medium transition-all",
                          isSelected
                            ? "border border-[#007FFF] bg-[#007FFF] text-white shadow-sm"
                            : "border border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:bg-zinc-50",
                        )}
                      >
                        {isSelected && (
                          <Check className="h-3 w-3 inline mr-1.5" />
                        )}
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {selectedIntegrations.length > 0 && (
                  <p className="text-[11px] text-zinc-400 mt-3">
                    {selectedIntegrations.length} workflow(s) selected
                  </p>
                )}
              </div>
            </div>

            {/* Gallery Section */}
            <div>
              <div className="pt-6 border-t border-zinc-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <h3 className="text-[15px] font-semibold text-[#1B242D]">
                      Professional Gallery
                    </h3>
                    <p className="text-[13px] text-slate-500">
                      Showcase your best headshots and production stills.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] font-semibold text-slate-500 tracking-wider uppercase">
                      COUNT
                    </span>
                    <div className="flex items-center gap-1 text-[13px] font-medium text-slate-500 bg-[#F3F4F6] px-3 py-1.5 rounded-full">
                      <span className="text-[#1B242D] font-bold text-[15px]">{photos.length}</span>
                      <span>/ 12</span>
                    </div>
                  </div>
                </div>

                <div>
                  <input
                    id="gallery-upload"
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                    disabled={photos.length >= 12}
                  />

                  <button
                    type="button"
                    disabled={photos.length >= 12}
                    onClick={() =>
                      document.getElementById("gallery-upload")?.click()
                    }
                    className={cn(
                      "group relative flex w-full items-center justify-center gap-4 rounded-xl border border-dashed border-zinc-300 bg-white py-6 px-4 transition-all hover:border-[#007FFF] hover:bg-[#007FFF]/[0.02] hover:shadow-sm",
                      photos.length >= 12 ? "opacity-50 cursor-not-allowed pointer-events-none" : ""
                    )}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-50 text-zinc-400 ring-1 ring-zinc-200/50 group-hover:bg-[#007FFF]/10 group-hover:text-[#007FFF] group-hover:ring-[#007FFF]/20 transition-all">
                      <Upload className="h-5 w-5" />
                    </div>

                    <div className="text-left">
                      <p className="text-[13px] font-semibold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                        Upload studio images
                      </p>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        Drag & drop or click to browse (Max 10MB)
                      </p>
                    </div>
                  </button>
                </div>
              </div>
              {photos.length > 0 && (
                <div className="grid grid-cols-4 gap-3 mt-4">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      className="relative group/photo rounded-lg overflow-hidden border border-zinc-200"
                    >
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="w-full h-24 object-cover"
                      />

                      <div className="absolute inset-0 bg-black/0 group-hover/photo:bg-black/30 transition-all flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) =>
                              prev.filter((x) => x.id !== photo.id),
                            )
                          }
                          className="opacity-0 group-hover/photo:opacity-100 h-7 w-7 rounded-full bg-white/90 flex items-center justify-center transition-opacity hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        </button>
                      </div>

                      <p className="text-[10px] text-zinc-500 px-2 py-1 truncate">
                        {photo.name}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
