"use client";

import { format } from "date-fns";
import toast from "react-hot-toast";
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
import { Calendar, Clapperboard } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import DatePicker from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";

const MAX_SHOOT_DAYS = 365;
const MAP_URL_REGEX = /^https?:\/\/.+/i;
const BLOCKED_NUMERIC_KEYS = new Set(["-", "+", "e", "E", "."]);

export default function ProductionDetails({
  formData,
  updateField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";
  // Finding #67: local yyyy-MM-dd, not UTC. toISOString() rolls forward
  // by a day for IST users after 6:30 PM UTC and blocks selecting today.
  const todayStr = format(new Date(), "yyyy-MM-dd");

  const { data: stateList = [] } = useQuery({
    queryKey: ["state-list-paginate-false"],
    queryFn: async () => {
      const { data } = await apiClient.get("/hoarding/states/", {
        params: { paginate: false },
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: cityList = [] } = useQuery({
    queryKey: ["city-list", formData.shootingState],
    queryFn: async () => {
      if (!formData.shootingState) return [];
      const { data } = await apiClient.get("/hoarding/city-list/", {
        params: {
          state: formData.shootingState,
          paginate: false,
        },
      });
      return data?.results || data || [];
    },
    enabled: !!formData.shootingState,
    staleTime: 15 * 60 * 1000,
  });

  // Finding #71: totalShootDays accepted decimals via '.', negative
  // steps via arrow keys, 'e'/'+' via keydown. Block those keys and
  // clamp to [0, MAX_SHOOT_DAYS] on commit.
  const handleShootDaysChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === "") {
      updateField("totalShootDays", "");
      return;
    }
    const n = Math.floor(Number(raw));
    if (!Number.isFinite(n)) return;
    updateField("totalShootDays", Math.min(MAX_SHOOT_DAYS, Math.max(0, n)));
  };

  const handleShootDaysKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (BLOCKED_NUMERIC_KEYS.has(e.key)) e.preventDefault();
  };

  // Finding #72: filter non-digits, cap at 6 chars.
  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
    updateField("shootingPinCode", digits);
  };

  // Finding #73: reject non-http(s) links on blur.
  const handleMapBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = e.target.value.trim();
    if (val && !MAP_URL_REGEX.test(val)) {
      toast.error("Enter a valid https://... link.");
    }
  };

  return (
    <AccordionItem
      value="production-section"
      className="border rounded-lg px-0 shadow-sm border-b-4 border-b-orange-500 overflow-hidden bg-white"
    >
      <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center justify-between mr-4">
          <div className="flex items-center gap-2">
            <Clapperboard className="w-5 h-5 text-orange-600" />
            <span className="text-base font-semibold text-slate-800 text-[20px]">
              Production Details
            </span>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="p-4 pt-6">
        <div className="space-y-6">
          <div className="p-4 bg-orange-50 border-l-4 border-l-orange-600 rounded">
            <div className="flex gap-2">
              <Calendar className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Production Schedule & Details</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Shooting dates, locations, and production specifics
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="mt-4 mb-5">
              <h4 className="font-semibold mb-3">Shooting Schedule & Dates</h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="mt-2">
                  <DatePicker
                    label="Start Date"
                    value={formData.shootingStartDate || ""}
                    onChange={(value) => updateField("shootingStartDate", value)}
                    minDate={
                      formData.callbackDate ||
                      formData.auditionEndDate ||
                      formData.auditionStartDate ||
                      todayStr
                    }
                    placeholder="Select start date"
                  />
                </div>

                <div className="mt-2">
                  <DatePicker
                    label="End Date"
                    value={formData.shootingEndDate || ""}
                    onChange={(value) => updateField("shootingEndDate", value)}
                    minDate={formData.shootingStartDate || todayStr}
                    placeholder="Select end date"
                  />
                </div>

                <div className="mt-2">
                  <Label htmlFor="totalShootDays" className="text-sm">
                    Total Shoot Days
                  </Label>
                  <Input
                    id="totalShootDays"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={MAX_SHOOT_DAYS}
                    step={1}
                    placeholder="e.g., 30"
                    value={formData.totalShootDays ?? ""}
                    onKeyDown={handleShootDaysKeyDown}
                    onChange={handleShootDaysChange}
                    className="mt-2"
                  />
                </div>
              </div>

              {isCast ? (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="workDaysPerWeek" className="text-sm">
                      Work Days Per Week
                    </Label>
                    <DebouncedInput
                      id="workDaysPerWeek"
                      placeholder="e.g., 5-6 days"
                      value={formData.workDaysPerWeek || ""}
                      onChange={(val) => updateField("workDaysPerWeek", val)}
                      maxLength={50}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <DatePicker
                      label="Estimated Wrap Date"
                      value={formData.estimatedWrapDate || ""}
                      onChange={(value) => updateField("estimatedWrapDate", value)}
                      minDate={
                        formData.shootingEndDate ||
                        formData.shootingStartDate ||
                        todayStr
                      }
                      placeholder="Select wrap date"
                    />
                  </div>
                </div>
              ) : null}
            </div>

            {isCast && (
              <div>
                <h4 className="font-semibold mb-3">Shooting timing/Call Sheet</h4>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <label
                    htmlFor="castDirectReport"
                    className="flex items-center space-x-2 cursor-pointer transition-all duration-150 text-sm font-medium"
                  >
                    <Checkbox
                      id="castDirectReport"
                      checked={!!formData.hasReportToLocation}
                      onCheckedChange={(c) => updateField("hasReportToLocation", !!c)}
                    />
                    <span className="text-slate-700">
                      Cast reports directly to shooting location
                    </span>
                  </label>

                  {formData.hasReportToLocation && (
                    <div className="mt-3 grid grid-cols-1 gap-4">
                      <div className="grid grid-cols-2 gap-4 mt-3">
                        <div className="space-y-2">
                          <Label>Start Time</Label>
                          <TimePicker
                            value={formData.callSheetStartTime}
                            onChange={(time: string) =>
                              updateField("callSheetStartTime", time)
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>End Time</Label>
                          <TimePicker
                            value={formData.callSheetEndTime}
                            onChange={(time: string) =>
                              updateField("callSheetEndTime", time)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 mb-5 border p-4 rounded-lg">
              <h4 className="font-semibold mb-3">Shooting Location</h4>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="shootingLocation" className="text-sm">
                    Address / Detailed Location
                  </Label>
                  <DebouncedTextarea
                    id="shootingLocation"
                    placeholder="Specific studios, outdoor locations, or full address..."
                    rows={2}
                    value={formData.shootingLocation || ""}
                    onChange={(val) => updateField("shootingLocation", val)}
                    maxLength={400}
                    className="mt-2"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="shootingState" className="text-sm">
                      State
                    </Label>
                    <Select
                      value={formData.shootingState}
                      onValueChange={(value) => {
                        updateField("shootingState", value);
                        updateField("shootingCity", "");
                      }}
                    >
                      <SelectTrigger id="shootingState" className="mt-2">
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

                  <div>
                    <Label htmlFor="shootingCity" className="text-sm">
                      City
                    </Label>
                    <Select
                      value={formData.shootingCity}
                      disabled={!formData.shootingState}
                      onValueChange={(value) => updateField("shootingCity", value)}
                    >
                      <SelectTrigger id="shootingCity" className="mt-2">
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

                  <div>
                    <Label htmlFor="shootingPinCode" className="text-sm">
                      Pin Code
                    </Label>
                    <Input
                      id="shootingPinCode"
                      placeholder="e.g., 400001"
                      value={formData.shootingPinCode || ""}
                      onChange={handlePinChange}
                      inputMode="numeric"
                      pattern="\d{6}"
                      maxLength={6}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="shootingMapLink" className="text-sm">
                    Upload Google Map Location Link
                  </Label>
                  <DebouncedInput
                    id="shootingMapLink"
                    type="url"
                    inputMode="url"
                    placeholder="https://maps.google.com/..."
                    value={formData.shootingMapLink || ""}
                    onChange={(val) => updateField("shootingMapLink", val)}
                    onBlur={handleMapBlur}
                    className="mt-2"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
