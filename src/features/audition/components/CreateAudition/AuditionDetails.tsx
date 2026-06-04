"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronDown,
  NotebookText,
} from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO, parse } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  MapPin,
  DollarSign,
  Shield,
  Info,
  Plus,
  Trash2,
  Edit,
  Copy,
  Send,
  Save,
  Film,
  AlertCircle,
  CheckCircle2,
  Clock,
  Camera,
  Clapperboard,
  Star,
  Award,
  Heart,
  Zap,
  Upload,
  X,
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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DatePickerCalendar } from "@/components/ui/DatePickerCalendar";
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
      const { data } = await apiClient.get("/hoarding/state-list/");
      return data.results || [];
    },
  });

  const { data: cityList = [] } = useQuery({
    queryKey: ["city-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/hoarding/city-list/");
      return data.results || [];
    },
  });

  const filteredCities = cityList?.filter(
    (city) => city.name === formData.auditionCity,
  );

  return (
    <div className="space-y-4">
      {/* OVERALL HEADER */}
  

      <Accordion type="multiple" defaultValue={["audition-section", "production-section"]} className="space-y-6">
        {/* AUDITION DETAILS SECTION */}
        <AccordionItem
          value="audition-section"
          className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
        >
          <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                  <Video className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    {isCast ? "Audition Details" : "Interview Details"}
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Format, schedule, and submission guidelines
                  </p>
                </div>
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
                className="rounded-xl"
              />
              <DatePicker
                label="Audition End Date"
                value={formData.auditionEndDate || ""}
                onChange={(value) => updateField("auditionEndDate", value)}
                placeholder="Select date"
                className="rounded-xl"
              />
              <DatePicker
                label="Callback Date"
                value={formData.callbackDate || ""}
                onChange={(value) => updateField("callbackDate", value)}
                placeholder="Select date"
                className="rounded-xl"
              />
            </div>

            {["in_person", "hybrid"].includes(formData.auditionFormat) && (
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
                      <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">City</Label>
                      <Input
                        placeholder="e.g. Mumbai"
                        value={formData.auditionCity || ""}
                        onChange={(e) => updateField("auditionCity", e.target.value)}
                        className="rounded-xl border-zinc-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Pin Code</Label>
                      <Input
                        placeholder="e.g. 400001"
                        value={formData.auditionPincode || ""}
                        onChange={(e) => updateField("auditionPincode", e.target.value)}
                        className="rounded-xl border-zinc-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">State</Label>
                      <Input
                        placeholder="e.g. Maharashtra"
                        value={formData.auditionState || ""}
                        onChange={(e) => updateField("auditionState", e.target.value)}
                        className="rounded-xl border-zinc-200"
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
                    className="border-2 border-dashed border-zinc-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 bg-zinc-50/30 hover:bg-zinc-50 hover:border-blue-400 transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                      <FileText className="w-6 h-6 text-[#4880FF]" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold text-zinc-900">
                        {formData.auditionSlides ? formData.auditionSlides.name : "Click to Upload Script (Only PDF Format)"}
                      </p>
                      <p className="text-[12px] text-zinc-500">Max file size 5MB</p>
                    </div>
                    <Input
                      id="auditionSlides"
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) updateField("auditionSlides", file);
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prep" className="text-[13px] font-bold text-[#111827]">Note for Cast & Crew</Label>
                  <Textarea
                    id="prep"
                    placeholder="e.g., Prepare a 2-minute monologue, Learn the provided scene, Bring questions about the character..."
                    rows={3}
                    value={formData.preparationMaterial}
                    onChange={(e) => updateField("preparationMaterial", e.target.value)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* PRODUCTION DETAILS SECTION */}
        <AccordionItem
          value="production-section"
          className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
        >
          <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                  <Clapperboard className="w-5 h-5 text-amber-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    Production Details
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Shooting dates, location, and requirements
                  </p>
                </div>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="p-4 pt-6 space-y-6">
            <div className="p-4 bg-amber-50 border-l-4 border-l-[#F59E0B] rounded">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Production Schedule & Details</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Provide shooting dates, location, schedule, and production-specific requirements for this role.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[13px] font-bold text-[#111827]">Shooting Schedule & Dates</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <DatePicker
                  label="Start Date"
                  value={formData.shootingStartDate || ""}
                  onChange={(value) => updateField("shootingStartDate", value)}
                  placeholder="Select date"
                  className="rounded-xl"
                />
                <DatePicker
                  label="End Date"
                  value={formData.shootingEndDate || ""}
                  onChange={(value) => updateField("shootingEndDate", value)}
                  placeholder="Select date"
                  className="rounded-xl"
                />
                <div className="space-y-1.5 pt-0.5">
                  <Label className="text-[13px] font-bold text-zinc-700">Total Shoot Days</Label>
                  <Input
                    type="number"
                    placeholder="e.g. 14"
                    value={formData.totalShootDays || ""}
                    onChange={(e) => updateField("totalShootDays", parseInt(e.target.value) || 0)}
                    className="rounded-xl h-[44px]"
                  />
                  <p className="text-[10px] text-zinc-400">Number of days this cast/crew will be on set</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Work Days Per Week</Label>
                  <Input
                    placeholder="e.g. 5-6 days"
                    value={formData.workDaysPerWeek || ""}
                    onChange={(e) => updateField("workDaysPerWeek", e.target.value)}
                    className="rounded-xl"
                  />
                  <p className="text-[10px] text-zinc-400">How many days per week this role is expected to work</p>
                </div>
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Estimated Wrap Date</Label>
                  <DatePicker
                    value={formData.estimatedWrapDate || ""}
                    onChange={(value) => updateField("estimatedWrapDate", value)}
                    placeholder="Select date"
                    className="rounded-xl"
                  />
                  <p className="text-[10px] text-zinc-400">Expected last day for this cast member on set (may differ from overall end date)</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[13px] font-bold text-[#111827]">Shooting Timing/Call Sheet</h4>
              <div className="flex items-center gap-2 mb-3">
                <Checkbox
                  id="reportsLocation"
                  checked={formData.reportsDirectlyToLocation || false}
                  onCheckedChange={(c) => updateField("reportsDirectlyToLocation", !!c)}
                  className="data-[state=checked]:bg-[#F59E0B] border-zinc-300"
                />
                <Label htmlFor="reportsLocation" className="text-[13px] font-medium text-zinc-600 cursor-pointer">
                  Cast reports directly to shooting location
                </Label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Call Sheet Start Time</Label>
                  <TimePicker
                    value={formData.callSheetStartTime}
                    onChange={(time: string) => updateField("callSheetStartTime", time)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Call Sheet End Time</Label>
                  <TimePicker
                    value={formData.callSheetEndTime}
                    onChange={(time: string) => updateField("callSheetEndTime", time)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-[13px] font-bold text-[#111827]">Shooting Location</h4>
              <div className="space-y-2">
                <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Address</Label>
                <Input
                  placeholder="Enter full address"
                  value={formData.shootingAddress || ""}
                  onChange={(e) => updateField("shootingAddress", e.target.value)}
                  className="rounded-xl border-zinc-200"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">City</Label>
                  <Input
                    placeholder="e.g. Mumbai"
                    value={formData.shootingCity || ""}
                    onChange={(e) => updateField("shootingCity", e.target.value)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Pin Code</Label>
                  <Input
                    placeholder="e.g. 400001"
                    value={formData.shootingPinCode || ""}
                    onChange={(e) => updateField("shootingPinCode", e.target.value)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">State</Label>
                  <Input
                    placeholder="e.g. Maharashtra"
                    value={formData.shootingState || ""}
                    onChange={(e) => updateField("shootingState", e.target.value)}
                    className="rounded-xl border-zinc-200"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[12px] font-bold text-zinc-500 uppercase tracking-wider">Upload Google Map Location Link</Label>
                <Input
                  placeholder="Paste Google Maps link here"
                  value={formData.shootingMapLink || ""}
                  onChange={(e) => updateField("shootingMapLink", e.target.value)}
                  className="rounded-xl border-zinc-200"
                />
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
