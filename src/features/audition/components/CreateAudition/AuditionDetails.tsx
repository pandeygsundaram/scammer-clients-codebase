"use client";

import toast from "react-hot-toast";
import { useCallback, useEffect, useRef } from "react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DebouncedInput, DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FileText, Info, Video, Upload, Eye, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { AUDITION_FORMAT_CHOICES, WORK_SAMPLE_TYPES } from "./CreateAudition";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import DatePicker from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";

const MAX_PDF_BYTES = 3 * 1024 * 1024;
const MAP_URL_REGEX = /^https?:\/\/.+/i;

// Best-effort filename derivation. Signed URLs put the filename in the
// path segment and a token in the query string; strip the query so the
// user doesn't see `?token=abc123` bleed into the on-screen link text.
function fileNameFromUrl(raw: string): string {
  try {
    // Use a placeholder origin so relative paths still parse.
    const u = new URL(raw, "https://placeholder.local");
    return decodeURIComponent(u.pathname.split("/").pop() || "") || "View PDF";
  } catch {
    return raw.split("/").pop() || "View PDF";
  }
}

export default function AuditionDetails({
  formData,
  updateField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  // Sides / Script Excerpt PDF upload. Shared handler validates PDF + 3MB for
  // both the file input and drag-and-drop so the box can advertise both.
  const slidesInputRef = useRef<HTMLInputElement>(null);
  const acceptSlidesFile = (file?: File | null) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Only PDF files are allowed");
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast.error("File size must be 3MB or less");
      return;
    }
    updateField("auditionSlides", file);
  };

  const { data: stateList = [] } = useQuery({
    queryKey: ["state-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/hoarding/states/", {
        params: { paginate: false },
      });
      return data.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: cityList = [] } = useQuery({
    queryKey: ["city-list", formData.auditionState],
    queryFn: async () => {
      if (!formData.auditionState) return [];
      const { data } = await apiClient.get("/hoarding/city-list/", {
        params: {
          state: formData.auditionState,
          paginate: false,
        },
      });
      return data.results || data || [];
    },
    enabled: !!formData.auditionState,
    staleTime: 15 * 60 * 1000,
  });

  // Local yyyy-MM-dd, not UTC. toISOString() shifts a late-evening IST
  // date forward one day and blocks selecting today (finding #67).
  const todayStr = format(new Date(), "yyyy-MM-dd");

  // Finding #120: collapse the four per-keystroke {...selfTapeSpecs}
  // spreads into a single stable updater. Reads the latest value from
  // formData at call time rather than closing over a stale copy.
  const updateSelfTapeSpec = useCallback(
    (key: string, value: unknown) => {
      updateField("selfTapeSpecs", {
        ...(formData.selfTapeSpecs || {}),
        [key]: value,
      });
    },
    [formData.selfTapeSpecs, updateField],
  );

  // Work sample types are a fixed catalogue; the role stores the selected
  // codes, which the payload builder joins into `work_sample_types`.
  const toggleWorkSampleType = useCallback(
    (id: string) => {
      const current: string[] = formData.workSampleTypes || [];
      updateField(
        "workSampleTypes",
        current.includes(id)
          ? current.filter((code) => code !== id)
          : [...current, id],
      );
    },
    [formData.workSampleTypes, updateField],
  );

  // Finding #69: end-date bounded by start-date only inside the picker;
  // if the user raises start past an already-picked end, the end
  // silently becomes invalid. Clear it so the user re-picks explicitly.
  useEffect(() => {
    if (!formData.auditionStartDate || !formData.auditionEndDate) return;
    if (formData.auditionEndDate < formData.auditionStartDate) {
      updateField("auditionEndDate", "");
      updateField("callbackDate", "");
      toast("End date was cleared because it fell before the new start date.");
    }
  }, [formData.auditionStartDate]);

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Finding #72: strip anything that isn't a digit, cap at 6.
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 6);
    updateField("auditionPincode", digitsOnly);
  };

  const handleMapBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // Finding #73: reject non-http(s) links on blur so the drawer's
    // href never renders `javascript:` or `data:`.
    const val = e.target.value.trim();
    if (val && !MAP_URL_REGEX.test(val)) {
      toast.error("Enter a valid https://... link.");
    }
  };

  return (
    <AccordionItem
      value="audition-section"
      className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-emerald-500 overflow-hidden bg-white"
    >
      <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center justify-between mr-4">
          <div className="flex items-center gap-2">
            <Video className="w-5 h-5 text-emerald-600" />
            <span className="text-base font-semibold text-slate-800 text-[20px]">
              {isCast ? "Audition Details" : "Interview Details"}
            </span>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="p-4 pt-6 space-y-6">
        <div className="p-4 bg-emerald-50 border-l-4 border-l-[#10B981] rounded">
          <div className="flex gap-2">
            <Video className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-sm">
                {isCast ? "Audition Process & Requirements" : "Interview & Application Process"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Specify how talent should audition (In-person, Self-tape, Hybrid), dates, locations, and submission guidelines.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="auditionFormat" className="text-[13px] font-bold text-[#111827]">
            Audition Format <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.auditionFormat}
            onValueChange={(v) => updateField("auditionFormat", v)}
          >
            <SelectTrigger id="auditionFormat" className="rounded-xl border-zinc-200">
              <SelectValue placeholder="Select audition format" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(AUDITION_FORMAT_CHOICES).map(([key, label]) => (
                <SelectItem key={key} value={key}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DatePicker
            label="Audition Start Date"
            value={formData.auditionStartDate || ""}
            onChange={(value) => updateField("auditionStartDate", value)}
            placeholder="Select date"
            minDate={todayStr}
          />
          <DatePicker
            label="Audition End Date"
            value={formData.auditionEndDate || ""}
            onChange={(value) => updateField("auditionEndDate", value)}
            placeholder="Select date"
            minDate={formData.auditionStartDate || todayStr}
          />
          <DatePicker
            label="Callback Date"
            value={formData.callbackDate || ""}
            onChange={(value) => updateField("callbackDate", value)}
            placeholder="Select date"
            minDate={formData.auditionEndDate || formData.auditionStartDate || todayStr}
          />
        </div>

        {["in_person", "hybrid", "interview_only"].includes(formData.auditionFormat) && (
          <div className="space-y-6">
            <div>
              <h4 className="font-semibold text-[#111827] mb-3">Audition Timing</h4>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                <label
                  htmlFor="hasAuditionTime"
                  className="flex items-center space-x-2 cursor-pointer transition-all duration-150 text-sm font-medium"
                >
                  <Checkbox
                    id="hasAuditionTime"
                    checked={!!formData.has_audition_timing}
                    onCheckedChange={(c) => updateField("has_audition_timing", !!c)}
                  />
                  <span className="text-slate-700">
                    Specific audition time is scheduled
                  </span>
                </label>

                {formData.has_audition_timing && (
                  <div className="mt-3 grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Start Time</Label>
                      <TimePicker
                        value={formData.audition_start_time}
                        onChange={(time: string) => updateField("audition_start_time", time)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Time</Label>
                      <TimePicker
                        value={formData.audition_end_time}
                        onChange={(time: string) => updateField("audition_end_time", time)}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="border p-4 rounded-lg space-y-4">
              <h4 className="font-semibold text-[#111827]">Audition Location</h4>
              <div className="space-y-2">
                <Label htmlFor="auditionAddress" className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Address</Label>
                <DebouncedInput
                  id="auditionAddress"
                  placeholder="Enter full address"
                  value={formData.auditionLocation || ""}
                  onChange={(val) => updateField("auditionLocation", val)}
                  className="rounded-xl border-zinc-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">State</Label>
                  <Select
                    value={formData.auditionState ? String(formData.auditionState) : ""}
                    onValueChange={(value) => {
                      updateField("auditionState", value);
                      updateField("auditionCity", "");
                    }}
                  >
                    <SelectTrigger className="rounded-xl border-zinc-200 mt-1">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {stateList?.map((state: any) => (
                        <SelectItem key={state.id} value={String(state.id)}>
                          {state.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">City</Label>
                  <Select
                    value={formData.auditionCity ? String(formData.auditionCity) : ""}
                    disabled={!formData.auditionState}
                    onValueChange={(value) => updateField("auditionCity", value)}
                  >
                    <SelectTrigger className="rounded-xl border-zinc-200 mt-1">
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cityList?.map((city: any) => (
                        <SelectItem key={city.id} value={String(city.id)}>
                          {city.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="auditionPincode" className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Pin Code</Label>
                  <Input
                    id="auditionPincode"
                    placeholder="e.g. 400001"
                    value={formData.auditionPincode || ""}
                    onChange={handlePinChange}
                    inputMode="numeric"
                    pattern="\d{6}"
                    maxLength={6}
                    className="rounded-xl border-zinc-200 mt-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="auditionMapLink" className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Upload Google Map Location Link</Label>
                <DebouncedInput
                  id="auditionMapLink"
                  type="url"
                  inputMode="url"
                  placeholder="https://maps.google.com/..."
                  value={formData.auditionMapLink || ""}
                  onChange={(val) => updateField("auditionMapLink", val)}
                  onBlur={handleMapBlur}
                  className="rounded-xl border-zinc-200"
                />
              </div>
            </div>
          </div>
        )}

        {["self_tape", "hybrid"].includes(formData.auditionFormat) && (
          <div className="border border-zinc-100 rounded-2xl bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3.5 bg-zinc-50/50 border-b border-zinc-100">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Video className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-zinc-900">Self-Tape Specifications</h4>
                <p className="text-xs text-zinc-500">Define video submission requirements</p>
              </div>
            </div>
            <div className="p-5 space-y-4">
              {/* Video Format - selectable card that lights up blue when
                  enabled and reveals the upload-link note. */}
              <div className="space-y-2">
                <p className="text-[12px] font-bold text-zinc-500">Video Format</p>
                <div
                  className={cn(
                    "rounded-xl border transition-all",
                    formData.selfTapeSpecs?.videoFormat
                      ? "border-[#4880FF] bg-blue-50/40"
                      : "border-zinc-200 bg-white",
                  )}
                >
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <Checkbox
                      checked={!!formData.selfTapeSpecs?.videoFormat}
                      onCheckedChange={(c) => updateSelfTapeSpec("videoFormat", !!c)}
                      className="mt-0.5 data-[state=checked]:bg-[#4880FF] data-[state=checked]:border-[#4880FF]"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-bold text-zinc-900 block">Audition Video</span>
                      <span className="text-xs text-zinc-500">Talent must upload a video based on script</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {["MP4", "MOV"].map((fmt) => (
                        <span
                          key={fmt}
                          className={cn(
                            "text-[10px] font-semibold px-1.5 py-0.5 rounded",
                            formData.selfTapeSpecs?.videoFormat
                              ? "bg-blue-100 text-[#4880FF]"
                              : "bg-zinc-100 text-zinc-500",
                          )}
                        >
                          {fmt}
                        </span>
                      ))}
                    </div>
                  </label>
                  {formData.selfTapeSpecs?.videoFormat && (
                    <div className="flex items-start gap-2 px-4 pb-4">
                      <Info className="w-4 h-4 text-[#4880FF] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#4880FF] leading-relaxed">
                        Cast &amp; Crew will share upload link of MP4 or MOV format directly on the platform.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500">Max Video Length</Label>
                  <DebouncedInput
                    placeholder="e.g. 3 minutes"
                    value={formData.selfTapeSpecs?.maxLength || ""}
                    onChange={(val) => updateSelfTapeSpec("maxLength", val)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500">Background Type</Label>
                  <DebouncedInput
                    placeholder="e.g. Plain neutral wall"
                    value={formData.selfTapeSpecs?.backgroundType || ""}
                    onChange={(val) => updateSelfTapeSpec("backgroundType", val)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
              </div>

              {/* Slate - selectable card that lights up blue and reveals the
                  slate-intro requirement note. */}
              <div className="space-y-2">
                <p className="text-[12px] font-bold text-zinc-500">Slate</p>
                <div
                  className={cn(
                    "rounded-xl border transition-all",
                    formData.selfTapeSpecs?.slateRequired
                      ? "border-[#4880FF] bg-blue-50/40"
                      : "border-zinc-200 bg-white",
                  )}
                >
                  <label className="flex items-start gap-3 p-4 cursor-pointer">
                    <Checkbox
                      checked={!!formData.selfTapeSpecs?.slateRequired}
                      onCheckedChange={(c) => updateSelfTapeSpec("slateRequired", !!c)}
                      className="mt-0.5 data-[state=checked]:bg-[#4880FF] data-[state=checked]:border-[#4880FF]"
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-bold text-zinc-900 block">Slate Audition</span>
                      <span className="text-xs text-zinc-500">Brief of 10-20 Second, video Introduction</span>
                    </div>
                  </label>
                  {formData.selfTapeSpecs?.slateRequired && (
                    <div className="flex items-start gap-2 px-4 pb-4">
                      <Info className="w-4 h-4 text-[#4880FF] shrink-0 mt-0.5" />
                      <p className="text-xs text-[#4880FF] leading-relaxed">
                        Brief intro of Cast Name, Age or Age range, Height, location, Profile turns (left/right) must appear before start/performing.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {formData.auditionFormat === "portfolio_only" && (
          <div className="border border-zinc-100 rounded-2xl bg-white shadow-sm overflow-hidden">
            <div className="flex items-center gap-3 px-5 py-3.5 bg-zinc-50/50 border-b border-zinc-100">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Video className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-zinc-900">
                  Portfolio / Work Sample Specifications
                </h4>
                <p className="text-xs text-zinc-500">
                  Define what {isCast ? "talent" : "crew members"} must submit to
                  be considered
                </p>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="space-y-1">
                <Label className="text-[13px] font-bold text-[#111827]">
                  Required Work Sample Types
                </Label>
                <p className="text-xs text-zinc-500">
                  Select all that apply for this position
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {WORK_SAMPLE_TYPES.map((type) => {
                  const selected = (formData.workSampleTypes || []).includes(
                    type.id,
                  );
                  return (
                    <label
                      key={type.id}
                      className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selected
                          ? "border-blue-400 bg-blue-50/60 shadow-sm"
                          : "border-zinc-200 bg-white hover:border-zinc-300"
                      }`}
                    >
                      <Checkbox
                        checked={selected}
                        onCheckedChange={() => toggleWorkSampleType(type.id)}
                        className="mt-0.5 data-[state=checked]:bg-[#2563EB] data-[state=checked]:border-[#2563EB]"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] font-bold text-zinc-900 block">
                          {type.title}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {type.desc}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 shrink-0">
                        {type.formats.map((fmt) => (
                          <span
                            key={fmt}
                            className="px-1.5 py-0.5 rounded bg-blue-50 text-[10px] font-bold text-blue-600"
                          >
                            {fmt}
                          </span>
                        ))}
                      </div>
                    </label>
                  );
                })}
              </div>

              {(formData.workSampleTypes || []).length > 0 && (
                <div className="flex gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3">
                  <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    {isCast ? "Talent" : "Crew members"} will upload their work
                    samples directly through the platform. No external upload
                    link is required.
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-[13px] font-bold text-[#111827]">
                  Showreel / Portfolio Link Instructions
                </Label>
                <p className="text-xs text-zinc-500">
                  Tell {isCast ? "talent" : "crew"} what to include in their
                  Vimeo, YouTube, or personal site link
                </p>
                <DebouncedTextarea
                  rows={2}
                  placeholder="e.g., Share a Vimeo link to your 2-3 min cinematography reel"
                  value={formData.showreelInstructions || ""}
                  onChange={(val) => updateField("showreelInstructions", val)}
                  className="rounded-xl border-zinc-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold text-[#111827]">
                    Max Reel / Demo Duration
                  </Label>
                  {/* Shares the BE `max_length` column with the self-tape
                      block; only one of the two renders per audition format. */}
                  <DebouncedInput
                    placeholder="e.g., 5 minutes"
                    value={formData.selfTapeSpecs?.maxLength || ""}
                    onChange={(val) => updateSelfTapeSpec("maxLength", val)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[13px] font-bold text-[#111827]">
                    Additional Submission Notes
                  </Label>
                  <DebouncedInput
                    placeholder="e.g., Label files with your name"
                    value={formData.submissionNotes || ""}
                    onChange={(val) => updateField("submissionNotes", val)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {isCast && (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="auditionSlides" className="text-[13px] font-bold text-[#111827]">
                Sides / Script Excerpt (if available)
              </Label>
              {/* PDF uploader styled to the project standard (matches the crew
                  settings SingleFileUpload): dashed drop zone when empty, an
                  emerald file pill with View / Replace / Remove once set. */}
              <div
                className={cn(
                  "flex items-center gap-4 rounded-2xl border bg-white p-4 transition-all",
                  formData.auditionSlides
                    ? "border-zinc-200"
                    : "border-zinc-200 hover:border-[#007FFF] hover:bg-blue-50/20 cursor-pointer",
                )}
                onClick={() =>
                  !formData.auditionSlides && slidesInputRef.current?.click()
                }
                onDragOver={(e) => {
                  if (!formData.auditionSlides) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (formData.auditionSlides) return;
                  e.preventDefault();
                  acceptSlidesFile(e.dataTransfer.files?.[0]);
                }}
                role={!formData.auditionSlides ? "button" : undefined}
              >
                <input
                  ref={slidesInputRef}
                  id="auditionSlides"
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    // Reset so re-picking the same file still fires onChange.
                    e.target.value = "";
                    acceptSlidesFile(file);
                  }}
                />

                {/* Icon badge */}
                <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-[#2563EB]" />
                </div>

                {/* Primary + helper text */}
                <div className="flex-1 min-w-0">
                  {formData.auditionSlides ? (
                    <p className="text-sm font-bold text-zinc-900 truncate">
                      {typeof formData.auditionSlides === "string"
                        ? // Finding #121: strip query string so signed-URL
                          // tokens don't leak into the visible filename.
                          fileNameFromUrl(formData.auditionSlides)
                        : formData.auditionSlides.name}
                    </p>
                  ) : (
                    <p className="text-sm">
                      <span className="text-[#2563EB] font-semibold">
                        Click to upload
                      </span>{" "}
                      <span className="text-zinc-500">or drag and drop</span>
                    </p>
                  )}
                  <p className="text-xs text-zinc-500 mt-0.5">
                    PDF file only{formData.auditionSlides ? "" : " (max 3MB)"}
                  </p>
                </div>

                {/* Right-side actions */}
                <div className="flex items-center gap-2 shrink-0">
                  {formData.auditionSlides &&
                    typeof formData.auditionSlides === "string" && (
                      <a
                        href={formData.auditionSlides}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View File
                      </a>
                    )}
                  {formData.auditionSlides && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateField("auditionSlides", null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      Remove
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      slidesInputRef.current?.click();
                    }}
                    className="w-9 h-9 shrink-0 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 transition-colors"
                    aria-label={
                      formData.auditionSlides ? "Replace file" : "Upload file"
                    }
                  >
                    <Upload className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="prep" className="text-[13px] font-bold text-[#111827]">Note for Cast & Crew</Label>
              <DebouncedTextarea
                id="prep"
                placeholder="e.g., Prepare a 2-minute monologue, Learn the provided scene, Bring questions about the character..."
                rows={3}
                value={formData.preparationMaterial}
                onChange={(val) => updateField("preparationMaterial", val)}
                className="rounded-xl border-zinc-200"
              />
            </div>
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
