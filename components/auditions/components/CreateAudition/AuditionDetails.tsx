"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { format, parse } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Alert, AlertDescription } from "../ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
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
  ChevronDown,
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { api } from "@/shared/lib/api/client";
import { AUDITION_FORMAT_CHOICES } from "./CreateAudition";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { DatePickerCalendar } from "../ui/DatePickerCalendar";

// Component: Audition Details
export default function AuditionDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  const [cityList, setCityList] = useState<any[]>([]);
  const [stateList, setStateList] = useState<any[]>([]);

  useEffect(() => {
    async function fetchData() {
      const data1: any = await api.get("/hoarding/state-list/");
      const data2: any = await api.get("/hoarding/city-list/");
      setStateList(data1?.results);
      setCityList(data2?.results);
    }
    fetchData();
  }, []);

  const filteredCities = cityList?.filter(
    (city) => city.name === formData.auditionCity,
  );

  return (
    <Accordion type="single" defaultValue="audition-section" collapsible>
      <AccordionItem
        value="audition-section"
        className="border rounded-lg px-0 shadow-sm border-b-4 border-b-green-500 overflow-hidden bg-white"
      >
        <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
          <div className="flex flex-1 items-center justify-between mr-4">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-green-600" />
              <span className="text-base font-semibold text-slate-800 text-[20px]">
                {isCast ? "Audition Details" : "Interview Details"}
              </span>
            </div>
          </div>
        </AccordionTrigger>

        <AccordionContent className="p-4 pt-6">
          <div className="space-y-6">
            <div className="p-4 bg-green-50 border-l-4 border-l-green-600 rounded">
              <div className="flex gap-2">
                <Video className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">
                    {isCast
                      ? "Audition Process & Requirements"
                      : "Interview & Application Process"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {isCast
                      ? "How, when, and where auditions will take place"
                      : "How, when, and where interviews/meetings will take place"}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="auditionFormat" className="">
                Audition Format <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.auditionFormat || undefined}
                onValueChange={(v) => updateField("auditionFormat", v)}
              >
                <SelectTrigger id="auditionFormat" className="mt-2">
                  <SelectValue placeholder={"Select audition format"} />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AUDITION_FORMAT_CHOICES).map(
                    ([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="auditionStartDate" className="text-sm">
                  Audition Start Date
                </Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <button
                      type="button"
                      className={`
                  mt-2 flex items-center gap-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm
                  hover:border-slate-300 hover:bg-slate-50/50 transition-colors duration-150
                  focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400
                  ${formData.auditionStartDate ? "text-slate-900" : "text-slate-400"}
                `}
                    >
                      <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
                      <span className="flex-1 text-left">
                        {formData.auditionStartDate
                          ? format(
                              parse(
                                formData.auditionStartDate,
                                "yyyy-MM-dd",
                                new Date(),
                              ),
                              "MMM dd, yyyy",
                            )
                          : "Select date"}
                      </span>
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    </button>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-auto p-0 bg-white border border-slate-200 shadow-lg shadow-slate-200/50 rounded-xl"
                    align="start"
                    sideOffset={6}
                  >
                    <DatePickerCalendar
                      value={formData.auditionStartDate}
                      onChange={(val) => updateField("auditionStartDate", val)}
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <Label htmlFor="auditionEndDate" className="text-sm">
                  Audition End Date
                </Label>
                <Input
                  id="auditionEndDate"
                  type="date"
                  value={formData.auditionEndDate}
                  onChange={(e) =>
                    updateField("auditionEndDate", e.target.value)
                  }
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="callbackDate" className="text-sm">
                  Callback Date
                </Label>
                <Input
                  id="callbackDate"
                  type="date"
                  value={formData.callbackDate}
                  onChange={(e) => updateField("callbackDate", e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>

            {/* <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Audition City</Label>

                <Select
                  value={formData.auditionCity}
                  disabled={!formData.auditionState}
                  onValueChange={(value) => updateField("auditionCity", value)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue
                      placeholder={
                        formData.auditionState
                          ? "Select city"
                          : "Select state first"
                      }
                    />
                  </SelectTrigger>

                  <SelectContent>
                    {cityList?.map((city) => (
                      <SelectItem key={city.name} value={city.name}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="auditionPinCode">Audition Pin code</Label>
                <Input
                  id="auditionPinCode"
                  placeholder="Pin code"
                  value={formData.auditionPinCode}
                  onChange={(e) =>
                    updateField("auditionPinCode", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label>Audition State</Label>

                <Select
                  value={formData.auditionState}
                  onValueChange={(value) => {
                    updateField("auditionState", value);
                    updateField("auditionCity", "");
                  }}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select state" />
                  </SelectTrigger>

                  <SelectContent>
                    {stateList.map((state) => (
                      <SelectItem key={state.name} value={state.name}>
                        {state.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div> */}

            {/* {(formData.auditionFormat === "self_tape" ||
              formData.auditionFormat === "hybrid") && (
              <div className="p-4 border rounded-lg bg-slate-50">
                <h4 className="font-semibold mb-3">Self-Tape Specifications</h4>

                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <Label htmlFor="selfTapeDeadline" className="text-sm">
                      Self-Tape Deadline
                    </Label>
                    <Input
                      id="selfTapeDeadline"
                      type="date"
                      value={formData.selfTapeDeadline}
                      onChange={(e) =>
                        updateField("selfTapeDeadline", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="videoFormat" className="text-sm">
                      Video Format
                    </Label>
                    <Input
                      id="videoFormat"
                      placeholder="e.g., MP4, MOV"
                      value={formData.selfTapeSpecs?.videoFormat}
                      onChange={(e) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          videoFormat: e.target.value,
                        })
                      }
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="maxLength" className="text-sm">
                      Max Video Length
                    </Label>
                    <Input
                      id="maxLength"
                      placeholder="e.g., 3 minutes"
                      value={formData.selfTapeSpecs?.maxLength}
                      onChange={(e) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          maxLength: e.target.value,
                        })
                      }
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="backgroundType" className="text-sm">
                      Background Type
                    </Label>
                    <Input
                      id="backgroundType"
                      placeholder="e.g., Plain wall, neutral"
                      value={formData.selfTapeSpecs?.backgroundType}
                      onChange={(e) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          backgroundType: e.target.value,
                        })
                      }
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="uploadPlatform" className="text-sm">
                      Upload Platform
                    </Label>
                    <Input
                      id="uploadPlatform"
                      placeholder="e.g., Google Drive, WeTransfer"
                      value={formData.selfTapeSpecs?.uploadPlatform}
                      onChange={(e) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          uploadPlatform: e.target.value,
                        })
                      }
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex items-center space-x-2 p-2 border rounded bg-white">
                    <Checkbox
                      id="slateRequired"
                      checked={formData.selfTapeSpecs?.slateRequired}
                      onCheckedChange={(checked) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          slateRequired: checked,
                        })
                      }
                    />
                    <label
                      htmlFor="slateRequired"
                      className="text-sm cursor-pointer font-medium"
                    >
                      Slate Required (Name, role, location at start of video)
                    </label>
                  </div>
                </div>
              </div>
            )} */}

            {["self_tape", "hybrid"].includes(formData.auditionFormat) && (
              <div className="border border-slate-200 rounded-xl bg-white shadow-sm overflow-hidden">
                {/* Section Header */}
                <div className="flex items-center gap-3 px-5 py-3.5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Video className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">
                      Self-Tape Specifications
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Define video submission requirements for talent
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-5">
                  {/* Video Format Selection */}
                  <div>
                    <Label className="text-sm font-semibold text-slate-900">
                      Video Format
                    </Label>
                    <div
                      onClick={() => {
                        const current =
                          formData.selfTapeSpecs?.videoFormat || "";
                        const hasFormat =
                          current.includes("MP4") || current.includes("MOV");
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          videoFormat: hasFormat ? "" : "MP4, MOV",
                        });
                      }}
                      className={`
                    mt-2 rounded-xl border cursor-pointer transition-all duration-200 overflow-hidden
                    ${
                      formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                      formData.selfTapeSpecs?.videoFormat?.includes("MOV")
                        ? "border-blue-400 shadow-sm shadow-blue-100"
                        : "border-slate-200 hover:border-slate-300"
                    }
                  `}
                    >
                      {/* Main Toggle Row */}
                      <div
                        className={`flex items-center gap-3 px-3.5 py-3 transition-colors duration-200 ${
                          formData.selfTapeSpecs?.videoFormat?.includes(
                            "MP4",
                          ) ||
                          formData.selfTapeSpecs?.videoFormat?.includes("MOV")
                            ? "bg-gradient-to-r from-blue-50 to-blue-50/30"
                            : "bg-white hover:bg-slate-50/60"
                        }`}
                      >
                        <div
                          className={`
                      w-[18px] h-[18px] rounded flex items-center justify-center transition-all duration-200 border-2 flex-shrink-0
                      ${
                        formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                        formData.selfTapeSpecs?.videoFormat?.includes("MOV")
                          ? "bg-blue-600 border-blue-600 text-white"
                          : "border-slate-300 bg-white"
                      }
                    `}
                        >
                          {(formData.selfTapeSpecs?.videoFormat?.includes(
                            "MP4",
                          ) ||
                            formData.selfTapeSpecs?.videoFormat?.includes(
                              "MOV",
                            )) && (
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-semibold text-slate-900">
                            Audition Video
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            Talent must upload a video based on script
                          </div>
                        </div>
                        <div className="flex items-center gap-1 flex-shrink-0">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                              formData.selfTapeSpecs?.videoFormat?.includes(
                                "MP4",
                              ) ||
                              formData.selfTapeSpecs?.videoFormat?.includes(
                                "MOV",
                              )
                                ? "bg-blue-100 text-blue-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            MP4
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                              formData.selfTapeSpecs?.videoFormat?.includes(
                                "MP4",
                              ) ||
                              formData.selfTapeSpecs?.videoFormat?.includes(
                                "MOV",
                              )
                                ? "bg-blue-100 text-blue-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            MOV
                          </span>
                        </div>
                      </div>

                      {/* Info Note - appears when checked */}
                      {(formData.selfTapeSpecs?.videoFormat?.includes("MP4") ||
                        formData.selfTapeSpecs?.videoFormat?.includes(
                          "MOV",
                        )) && (
                        <div className="px-3.5 py-2.5 bg-blue-50/50 border-t border-blue-100 flex items-start gap-2">
                          <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
                          <p className="text-[11px] text-blue-600/90 leading-relaxed">
                            Cast & Crew will upload in{" "}
                            <span className="font-semibold text-blue-700">
                              MP4
                            </span>{" "}
                            or{" "}
                            <span className="font-semibold text-blue-700">
                              MOV
                            </span>{" "}
                            format directly through the platform. No separate
                            upload link is required.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Video Details Grid */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label
                        htmlFor="maxLength"
                        className="text-sm font-semibold text-slate-700"
                      >
                        Max Video Length
                      </Label>
                      <Input
                        id="maxLength"
                        placeholder="e.g., 3 minutes"
                        value={formData.selfTapeSpecs?.maxLength || ""}
                        onChange={(e) =>
                          updateField("selfTapeSpecs", {
                            ...formData.selfTapeSpecs,
                            maxLength: e.target.value,
                          })
                        }
                        className="mt-1.5"
                      />
                    </div>
                    <div>
                      <Label
                        htmlFor="backgroundType"
                        className="text-sm font-semibold text-slate-700"
                      >
                        Background Type
                      </Label>
                      <Input
                        id="backgroundType"
                        placeholder="e.g., Plain wall, neutral"
                        value={formData.selfTapeSpecs?.backgroundType || ""}
                        onChange={(e) =>
                          updateField("selfTapeSpecs", {
                            ...formData.selfTapeSpecs,
                            backgroundType: e.target.value,
                          })
                        }
                        className="mt-1.5"
                      />
                    </div>
                  </div>

                  {/* Slate Required */}
                  <div
                    className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 bg-white transition-all duration-200 cursor-pointer hover:bg-slate-50/40"
                    onClick={() =>
                      updateField("selfTapeSpecs", {
                        ...formData.selfTapeSpecs,
                        slateRequired: !formData.selfTapeSpecs?.slateRequired,
                      })
                    }
                  >
                    <Checkbox
                      id="slateRequired"
                      checked={formData.selfTapeSpecs?.slateRequired || false}
                      onCheckedChange={(checked) =>
                        updateField("selfTapeSpecs", {
                          ...formData.selfTapeSpecs,
                          slateRequired: checked,
                        })
                      }
                      className="data-[state=checked]:bg-blue-500 data-[state=checked]:border-blue-500"
                    />
                    <div className="flex-1">
                      <label
                        htmlFor="slateRequired"
                        className="text-sm cursor-pointer font-semibold text-slate-900"
                      >
                        Audition Video
                      </label>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Brief intro of Cast Name, Age or age range, Height,
                        Location, Profile turns (left/right) must appear before
                        start/performing
                      </p>
                    </div>
                    {formData.selfTapeSpecs?.slateRequired && null}
                  </div>
                </div>
              </div>
            )}

            {["in_person", "hybrid"].includes(formData.auditionFormat) && (
              <>
                <div>
                  <Separator className="mb-4" />
                  <h4 className="font-semibold mb-3">Audition Timing</h4>
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="hasAuditionTime"
                        checked={(formData as any).has_audition_timing || false}
                        onCheckedChange={(c) =>
                          updateField("has_audition_timing" as any, c)
                        }
                      />
                      <Label
                        htmlFor="hasAuditionTime"
                        className="text-sm font-medium text-slate-700 cursor-pointer"
                      >
                        Specific audition time is scheduled
                      </Label>
                    </div>

                    {(formData as any).has_audition_timing && (
                      <div className="mt-3 grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="auditionTimeFrom" className="text-sm">
                            From
                          </Label>
                          <div className="relative mt-1">
                            {/* <Clock className="w-4 h-4 absolute left-3 top-3 text-slate-400" /> */}
                            <Input
                              id="auditionTime"
                              placeholder="Audition start time"
                              type="time"
                              value={formData.audition_start_time}
                              onChange={(e) =>
                                updateField(
                                  "audition_start_time",
                                  e.target.value,
                                )
                              }
                              className="mt-2"
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="auditionTimeTo" className="text-sm">
                            To
                          </Label>
                          <div className="relative mt-1">
                            {/* <Clock className="w-4 h-4 absolute left-3 top-3 text-slate-400" /> */}
                            <Input
                              id="auditionTime"
                              placeholder="Audition start time"
                              type="time"
                              value={formData.audition_end_time}
                              onChange={(e) =>
                                updateField("audition_end_time", e.target.value)
                              }
                              className="mt-2"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <Separator className="mt-4" />
                </div>

                <div className="p-4 border rounded-lg bg-slate-50">
                  <h4 className="font-semibold mb-3">Audition Location</h4>

                  <div className="mb-4">
                    <Label htmlFor="auditionAddress" className="text-sm">
                      Address
                    </Label>
                    <Input
                      id="auditionAddress"
                      placeholder="Enter full address"
                      value={formData.auditionAddress || ""}
                      onChange={(e) =>
                        updateField("auditionLocation", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <Label htmlFor="auditionCity" className="text-sm">
                        City
                      </Label>
                      <Input
                        id="auditionCity"
                        placeholder="e.g., Mumbai"
                        value={formData.auditionCity || ""}
                        onChange={(e) =>
                          updateField("auditionCity", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="auditionPincode" className="text-sm">
                        Pin Code
                      </Label>
                      <Input
                        id="auditionPincode"
                        placeholder="e.g., 400001"
                        value={formData.auditionPincode || ""}
                        onChange={(e) =>
                          updateField("auditionPincode", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="auditionState" className="text-sm">
                        State
                      </Label>
                      <Input
                        id="auditionState"
                        placeholder="e.g., Maharashtra"
                        value={formData.auditionState || ""}
                        onChange={(e) =>
                          updateField("auditionState", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="auditionMapLink" className="text-sm">
                      Upload Google Map Location Link
                    </Label>
                    <Input
                      id="auditionMapLink"
                      placeholder="Paste Google Maps link here"
                      value={(formData as any).auditionMapLink || ""}
                      onChange={(e) =>
                        updateField("auditionMapLink" as any, e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>
                </div>
              </>
            )}

            {isCast && (
              <>
                <Separator />
                <div className="space-y-2">
                  <Label htmlFor="auditionSlides" className="font-semibold">
                    Sides / Script Excerpt (if available)
                  </Label>

                  <label
                    htmlFor="auditionSlides"
                    className={`group relative flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                      formData.auditionSlides
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-dashed border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm bg-white">
                        {formData.auditionSlides ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        ) : (
                          <Upload className="h-4 w-4 text-zinc-500 group-hover:text-zinc-700 transition-colors" />
                        )}
                      </div>

                      <div className="leading-tight">
                        <p className="text-sm font-medium text-zinc-800">
                          {formData.auditionSlides
                            ? "1 file selected"
                            : "Click to upload"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          PDF, TXT (max 5MB)
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-600 transition-colors">
                      Browse
                    </span>

                    <Input
                      id="auditionSlides"
                      type="file"
                      accept=".pdf,.txt"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        if (file.size > 5 * 1024 * 1024) {
                          alert("File must be under 5MB");
                          return;
                        }

                        updateField("auditionSlides", file);
                      }}
                    />
                  </label>

                  {/* COLLAPSIBLE PREVIEW */}
                  {formData.auditionSlides && (
                    <Accordion type="single" collapsible className="mt-3">
                      <AccordionItem
                        value="preview"
                        className="border-t bg-white"
                      >
                        <AccordionTrigger className="px-3 py-2 hover:no-underline">
                          <div className="flex items-center gap-2 text-sm">
                            <FileText className="w-4 h-4 text-zinc-500" />
                            <span className="truncate max-w-[220px]">
                              {formData.auditionSlides.name}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              (Preview)
                            </span>
                          </div>
                        </AccordionTrigger>

                        <AccordionContent className="p-3 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium truncate max-w-[260px]">
                              {formData.auditionSlides.name}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                updateField("auditionSlides", null)
                              }
                              className="text-zinc-400 hover:text-zinc-700 transition-colors"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </div>

                          {/* PDF Preview */}
                          {formData.auditionSlides.type ===
                            "application/pdf" && (
                            <iframe
                              src={URL.createObjectURL(formData.auditionSlides)}
                              className="w-full h-64 rounded border"
                            />
                          )}

                          {/* Non-PDF files */}
                          {formData.auditionSlides.type !==
                            "application/pdf" && (
                            <a
                              href={URL.createObjectURL(
                                formData.auditionSlides,
                              )}
                              target="_blank"
                              className="text-xs text-blue-600 hover:underline inline-flex items-center gap-1"
                            >
                              <Upload className="w-3 h-3" />
                              Open file
                            </a>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Accepted formats: PDF, TXT
                  </p>
                </div>
                <div>
                  <Label
                    htmlFor="preparationMaterial"
                    className="font-semibold"
                  >
                    Note for Cast & Crew
                  </Label>
                  <Textarea
                    id="preparationMaterial"
                    placeholder="e.g., Prepare a 2-minute monologue, Learn the provided scene, Bring questions about the character..."
                    rows={3}
                    value={formData.preparationMaterial}
                    onChange={(e) =>
                      updateField("preparationMaterial", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </>
            )}
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
