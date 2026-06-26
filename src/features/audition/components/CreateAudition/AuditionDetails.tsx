"use client";

import toast from "react-hot-toast";
import { useState, useEffect } from "react";
// import {
//   Calendar as CalendarIcon,
//   ChevronDown,
//   NotebookText,
// } from "lucide-react";
// import { Calendar } from "@/components/ui/calendar";
// import { format, parseISO, parse } from "date-fns";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Separator } from "@/components/ui/separator";
// import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  // Users,
  // Briefcase,
  FileText,
  Video,
  // MapPin,
  // DollarSign,
  // Shield,
  // Info,
  // Plus,
  // Trash2,
  // Edit,
  // Copy,
  // Send,
  // Save,
  // Film,
  // AlertCircle,
  // CheckCircle2,
  // Clock,
  // Camera,
  // Clapperboard,
  // Star,
  // Award,
  // Heart,
  // Zap,
  // Upload,
  // X,
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { AUDITION_FORMAT_CHOICES } from "./CreateAudition";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// import { DatePickerCalendar } from "@/components/ui/DatePickerCalendar";
import DatePicker from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";

// Component: Audition Details
export default function AuditionDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  const [previewOpen, setPreviewOpen] = useState<string | undefined>(undefined);

  // Queries
  const { data: stateList = [] } = useQuery({
    queryKey: ["state-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/hoarding/states/", {
        params: { paginate: false }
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
          paginate: false
        }
      });
      return data.results || data || [];
    },
    enabled: !!formData.auditionState,
    staleTime: 15 * 60 * 1000,
  });
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <AccordionItem
      value="audition-section"
      className="border rounded-lg px-0 shadow-sm border-b-4 border-b-emerald-500 overflow-hidden bg-white"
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
            <div className="space-y-3">
              <h4 className="text-[13px] font-bold text-[#111827]">Audition Timing</h4>
              <div className="flex items-center gap-2 mb-3">
                <Checkbox
                  id="hasAuditionTime"
                  checked={formData.has_audition_timing || false}
                  onCheckedChange={(c) => updateField("has_audition_timing", !!c)}
                  className="data-[state=checked]:bg-[#10B981] border-zinc-300"
                />
                <Label htmlFor="hasAuditionTime" className="text-[13px] font-medium text-zinc-600 cursor-pointer">
                  Specific audition time is scheduled
                </Label>
              </div>

              {formData.has_audition_timing && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">From</Label>
                    <TimePicker
                      value={formData.audition_start_time}
                      onChange={(time: string) => updateField("audition_start_time", time)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">To</Label>
                    <TimePicker
                      value={formData.audition_end_time}
                      onChange={(time: string) => updateField("audition_end_time", time)}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="text-[13px] font-bold text-[#111827]">Audition Location</h4>
              <div className="space-y-2">
                <Label htmlFor="auditionAddress" className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Address</Label>
                <Input
                  id="auditionAddress"
                  placeholder="Enter full address"
                  value={formData.auditionLocation || ""}
                  onChange={(e) => updateField("auditionLocation", e.target.value)}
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
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Pin Code</Label>
                  <Input
                    placeholder="e.g. 400001"
                    value={formData.auditionPincode || ""}
                    onChange={(e) => updateField("auditionPincode", e.target.value)}
                    className="rounded-xl border-zinc-200 mt-1"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Upload Google Map Location Link</Label>
                <Input
                  placeholder="Paste Google Maps link here"
                  value={formData.auditionMapLink || ""}
                  onChange={(e) => updateField("auditionMapLink", e.target.value)}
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
              <label className="flex items-center gap-3 p-3 border border-zinc-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                <Checkbox
                  checked={formData.selfTapeSpecs?.videoFormat || false}
                  onCheckedChange={(c) => updateField("selfTapeSpecs", { ...formData.selfTapeSpecs, videoFormat: !!c })}
                  className="data-[state=checked]:bg-[#10B981]"
                />
                <div>
                  <span className="text-[13px] font-bold text-zinc-900 block">Audition Video Required</span>
                  <span className="text-[11px] text-zinc-500">Talent must upload a video based on script (MP4, MOV)</span>
                </div>
              </label>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500">Max Video Length</Label>
                  <Input
                    placeholder="e.g. 3 minutes"
                    value={formData.selfTapeSpecs?.maxLength || ""}
                    onChange={(e) => updateField("selfTapeSpecs", { ...formData.selfTapeSpecs, maxLength: e.target.value })}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500">Background Type</Label>
                  <Input
                    placeholder="e.g. Plain neutral wall"
                    value={formData.selfTapeSpecs?.backgroundType || ""}
                    onChange={(e) => updateField("selfTapeSpecs", { ...formData.selfTapeSpecs, backgroundType: e.target.value })}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 p-3 border border-zinc-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                <Checkbox
                  checked={formData.selfTapeSpecs?.slateRequired || false}
                  onCheckedChange={(c) => updateField("selfTapeSpecs", { ...formData.selfTapeSpecs, slateRequired: !!c })}
                  className="data-[state=checked]:bg-[#10B981]"
                />
                <div>
                  <span className="text-[13px] font-bold text-zinc-900 block">Slate Required (10-20 sec intro)</span>
                  <span className="text-[11px] text-zinc-500">Name, Age, Height, and Profile turns</span>
                </div>
              </label>
            </div>
          </div>
        )}

        {isCast && (
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-[13px] font-bold text-[#111827]">Sides / Script Excerpt (if available)</Label>
              <div
                onClick={() => document.getElementById("auditionSlides")?.click()}
                className="border-2 border-dashed border-zinc-200 rounded-2xl p-4 flex flex-col items-center justify-center gap-3 bg-zinc-50/30 hover:bg-zinc-50 hover:border-blue-400 transition-all cursor-pointer group"
              >
                <div className="rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                  <FileText className="w-6 h-6 text-[#4880FF]" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-zinc-900">
                    {formData.auditionSlides ? (
                      typeof formData.auditionSlides === "string" ? (
                        <span className="flex items-center justify-center gap-2">
                          <span className="text-emerald-600 font-bold">✓ Script Uploaded:</span>
                          <a
                            href={formData.auditionSlides}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#4880FF] hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {formData.auditionSlides.split("/").pop() || "View PDF"}
                          </a>
                        </span>
                      ) : (
                        formData.auditionSlides.name
                      )
                    ) : (
                      "Click to Upload Script (Only PDF Format)"
                    )}
                  </p>
                  <p className="text-[12px] text-zinc-500">Max file size 3MB</p>
                </div>
                <Input
                  id="auditionSlides"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      // Validate file extension / type
                      if (!file.name.toLowerCase().endsWith(".pdf")) {
                        toast.error("Only PDF files are allowed");
                        return;
                      }
                      // Validate size: 3MB = 3 * 1024 * 1024 bytes
                      if (file.size > 3 * 1024 * 1024) {
                        toast.error("File size must be 3MB or less");
                        return;
                      }
                      updateField("auditionSlides", file);
                    }
                  }}
                />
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
