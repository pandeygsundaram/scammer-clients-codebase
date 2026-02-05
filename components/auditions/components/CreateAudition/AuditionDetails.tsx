"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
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
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { api } from "@/shared/lib/api/client";
import { AUDITION_FORMAT_CHOICES } from "./CreateAudition";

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

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="auditionFormat" className="font-semibold">
            Audition Format <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.auditionFormat}
            onValueChange={(v) => updateField("auditionFormat", v)}
          >
            <SelectTrigger id="auditionFormat" className="mt-2">
              <SelectValue placeholder={"Select audition format"} />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(AUDITION_FORMAT_CHOICES).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="auditionTime" className="font-semibold">
            Audition Time
          </Label>
          <Input
            id="auditionTime"
            placeholder="Audition start time"
            type="time"
            value={formData.auditionTime}
            onChange={(e) => updateField("auditionTime", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="auditionLocation" className="font-semibold">
            Audition Location
          </Label>
          <Input
            id="auditionLocation"
            placeholder="Studio address, or Platform name"
            value={formData.auditionLocation}
            onChange={(e) => updateField("auditionLocation", e.target.value)}
            className="mt-2"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label htmlFor="auditionStartDate" className="text-sm">
            Audition Start Date
          </Label>
          <Input
            id="auditionStartDate"
            type="date"
            value={formData.auditionStartDate}
            onChange={(e) => updateField("auditionStartDate", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="auditionEndDate" className="text-sm">
            Audition End Date
          </Label>
          <Input
            id="auditionEndDate"
            type="date"
            value={formData.auditionEndDate}
            onChange={(e) => updateField("auditionEndDate", e.target.value)}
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

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label className="font-semibold">Audition City</Label>

          <Select
            value={formData.auditionCity}
            // disabled={!formData.auditionState}
            onValueChange={(value) => updateField("auditionCity", value)}
          >
            <SelectTrigger className="mt-2">
              <SelectValue
                placeholder={
                  formData.auditionState ? "Select city" : "Select state first"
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
          <Label htmlFor="auditionPinCode" className="font-semibold">
            Audition Pin code
          </Label>
          <Input
            id="auditionPinCode"
            placeholder="Pin code"
            value={formData.auditionPinCode}
            onChange={(e) => updateField("auditionPinCode", e.target.value)}
            className="mt-2"
          />
        </div>
        <div>
          <Label className="font-semibold">Audition State</Label>

          <Select
            value={formData.auditionState}
            onValueChange={(value) => {
              updateField("auditionState", value);
              updateField("auditionCity", ""); // reset city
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
      </div>

      {(formData.auditionFormat === "self_tape" ||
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
      )}

      {isCast && (
        <>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="auditionSlides" className="font-semibold">
              Slides / Script Excerpt (if available)
            </Label>

            <label
              htmlFor="auditionSlides"
              className={`group relative flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 transition-all ${
                formData.auditionSlides?.length
                  ? "border-emerald-300 bg-emerald-50"
                  : "border-dashed border-zinc-300 bg-zinc-50 hover:border-zinc-400 hover:bg-zinc-100"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm bg-white">
                  {formData.auditionSlides?.length ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Upload className="h-4 w-4 text-zinc-500 group-hover:text-zinc-700 transition-colors" />
                  )}
                </div>

                <div className="leading-tight">
                  <p className="text-sm font-medium text-zinc-800">
                    {formData.auditionSlides?.length
                      ? `${formData.auditionSlides.length} file(s) uploaded`
                      : "Click to upload"}
                  </p>
                  <p className="text-xs text-zinc-500">
                    PDF, DOC, DOCX, TXT (max 5MB each)
                  </p>
                </div>
              </div>

              <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-600 transition-colors">
                Browse
              </span>

              <Input
                id="auditionSlides"
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  updateField("auditionSlides", files);
                }}
              />
            </label>

            {/* Uploaded files list */}
            {Array.isArray(formData.auditionSlides) &&
              formData.auditionSlides.length > 0 && (
                <ul className="space-y-1">
                  {formData.auditionSlides.map((file: File, idx: number) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-zinc-500" />
                        <span className="truncate max-w-[240px]">
                          {file.name}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const next = formData.auditionSlides.filter(
                            (_: File, i: number) => i !== idx,
                          );
                          updateField("auditionSlides", next);
                        }}
                        className="text-zinc-400 hover:text-zinc-700 transition-colors"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

            <p className="text-xs text-muted-foreground">
              Accepted formats: PDF, DOC, DOCX, TXT
            </p>
          </div>
          <div>
            <Label htmlFor="preparationMaterial" className="font-semibold">
              What to Prepare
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="whatToWear" className="text-sm">
                What to Wear
              </Label>
              <Input
                id="whatToWear"
                placeholder="e.g., Casual, Business attire, Period costume"
                value={formData.whatToWear}
                onChange={(e) => updateField("whatToWear", e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="parkingInfo" className="text-sm">
                Parking Information
              </Label>
              <Input
                id="parkingInfo"
                placeholder="e.g., Free parking available, Street parking only"
                value={formData.parkingInfo}
                onChange={(e) => updateField("parkingInfo", e.target.value)}
                className="mt-2"
              />
            </div>
          </div>
          <div>
            <Label className="text-sm mb-2 block">Materials to Bring</Label>
            <div className="grid grid-cols-3 gap-2">
              {[
                "Headshot (8x10)",
                "Resume/CV",
                "Portfolio",
                "ID Proof",
                "Work Permit",
                "Medical Certificate",
                "Recent Photos",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`bring-${item}`}
                    checked={formData.whatToBring?.includes(item)}
                    onCheckedChange={() =>
                      toggleArrayField("whatToBring", item)
                    }
                  />
                  <label
                    htmlFor={`bring-${item}`}
                    className="text-sm cursor-pointer text-xs"
                  >
                    {item}
                  </label>
                </div>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="accessibilityInfo" className="text-sm">
              Accessibility Information
            </Label>
            <Input
              id="accessibilityInfo"
              placeholder="e.g., Wheelchair accessible, Elevator available"
              value={formData.accessibilityInfo}
              onChange={(e) => updateField("accessibilityInfo", e.target.value)}
              className="mt-2"
            />
          </div>
          <Separator />
          <div>
            <h4 className="font-semibold mb-3">Submission Details</h4>

            <div>
              <Label className="text-sm mb-2 block">Submission Method</Label>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  "Email",
                  "Online Portal",
                  "In-Person Drop-off",
                  "Casting Platform",
                  "Agent Submission",
                ].map((method) => (
                  <div
                    key={method}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`method-${method}`}
                      checked={formData.submissionMethod?.includes(method)}
                      onCheckedChange={() =>
                        toggleArrayField("submissionMethod", method)
                      }
                    />
                    <label
                      htmlFor={`method-${method}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {method}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="submissionEmail" className="text-sm">
                  Submission Email
                </Label>
                <Input
                  id="submissionEmail"
                  type="email"
                  placeholder="casting@production.com"
                  value={formData.submissionEmail}
                  onChange={(e) =>
                    updateField("submissionEmail", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="submissionPortal" className="text-sm">
                  Submission Portal URL
                </Label>
                <Input
                  id="submissionPortal"
                  placeholder="https://..."
                  value={formData.submissionPortal}
                  onChange={(e) =>
                    updateField("submissionPortal", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <Label htmlFor="submissionDeadline" className="text-sm">
                  Application Deadline
                </Label>
                <Input
                  id="submissionDeadline"
                  type="date"
                  value={formData.submissionDeadline}
                  onChange={(e) =>
                    updateField("submissionDeadline", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="directSubmissionsAccepted"
                  checked={formData.directSubmissionsAccepted}
                  onCheckedChange={(checked) =>
                    updateField("directSubmissionsAccepted", checked)
                  }
                />
                <label
                  htmlFor="directSubmissionsAccepted"
                  className="text-sm cursor-pointer font-medium"
                >
                  Direct Submissions Accepted
                </label>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
