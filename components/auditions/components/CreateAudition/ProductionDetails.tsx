"use client";

import { useState, useEffect } from "react";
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
import { Checkbox } from "../ui/checkbox";
import { Separator } from "../ui/separator";
import { Calendar, Clapperboard, Clock } from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import DatePicker from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";

// Component: Production Details
export default function ProductionDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
}: any) {
  const isCast = roleFor === "Cast";

  const [travelOptions, setTravelOptions] = useState<any[]>([]);
  const [content, setContent] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch travel options
        const travelRes: any = await api.get(
          "/audition-projects/travel-option/",
        );
        setTravelOptions(travelRes.results || []);

        // Fetch content data
        const contentRes: any = await api.get(
          "/audition-projects/list-content/",
        );
        console.log("API response (content):", contentRes);
        const groupedContent: Record<string, any[]> = {};
        contentRes.forEach((item: any) => {
          groupedContent[item.category] = item.content;
        });
        console.log("Fetched content:", groupedContent);
        setContent(groupedContent);
      } catch (err) {
        console.error("Failed to load data", err);
      }
    };

    fetchData();
  }, []);

  const [cityList, setCityList] = useState<any[]>([]);
  useEffect(() => {
    async function fetchData() {
      const data1: any = await api.get("/hoarding/city-list/");
      setCityList(data1?.results);
    }
    fetchData();
  }, []);

  const filteredCities = cityList?.filter(
    (city) => city.name === formData.auditionCity,
  );

  return (
    <Accordion type="single" collapsible>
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
                <Calendar className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">
                    Production Schedule & Details
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Shooting dates, locations, and production specifics
                  </p>
                </div>
              </div>
            </div>

            {/* <Separator /> */}

            <div>
              <div className="mt-4 mb-5">
                <h4 className="font-semibold mb-3">
                  Shooting Schedule & Dates
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  {/* Shooting Start Date */}
                  <div className="mt-2">
                    <DatePicker
                      label="Start Date"
                      value={formData.shootingStartDate || ""}
                      onChange={(value) =>
                        updateField("shootingStartDate", value)
                      }
                      minDate={
                        formData.estimatedWrapDate ||
                        formData.auditionEndDate ||
                        formData.auditionStartDate ||
                        "2024-01-01"
                      }
                      placeholder="Select start date"
                    />
                  </div>

                  {/* Shooting End Date */}
                  <div className="mt-2">
                    <DatePicker
                      label="End Date"
                      value={formData.shootingEndDate || ""}
                      onChange={(value) =>
                        updateField("shootingEndDate", value)
                      }
                      minDate={
                        formData.shootingStartDate ||
                        formData.estimatedWrapDate ||
                        "2024-01-01"
                      }
                      placeholder="Select end date"
                    />
                  </div>

                  {/* Total Shoot Days */}
                  <div className="mt-2">
                    <Label htmlFor="totalShootDays" className="text-sm">
                      Total Shoot Days
                    </Label>
                    <Input
                      id="totalShootDays"
                      type="number"
                      placeholder="e.g., 30"
                      value={formData.totalShootDays || ""}
                      onChange={(e) =>
                        updateField(
                          "totalShootDays",
                          e.target.value ? parseInt(e.target.value) : "",
                        )
                      }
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
                      <Input
                        id="workDaysPerWeek"
                        placeholder="e.g., 5-6 days"
                        value={formData.workDaysPerWeek || ""}
                        onChange={(e) =>
                          updateField("workDaysPerWeek", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                    <div className="">
                      <DatePicker
                        label="Estimated Wrap Date"
                        value={formData.estimatedWrapDate || ""}
                        onChange={(value) =>
                          updateField("estimatedWrapDate", value)
                        }
                        minDate={
                          formData.auditionEndDate ||
                          formData.auditionStartDate ||
                          "2024-01-01"
                        }
                        placeholder="Select wrap date"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label htmlFor="shootingCity" className="text-sm">
                    Shooting City/Region
                  </Label>
                  <div>
                    <Select
                      value={formData.shootingCity}
                      // disabled={!formData.auditionState}
                      onValueChange={(value) =>
                        updateField("shootingCity", value)
                      }
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder={"Select city"} />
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
                    <Label htmlFor="shootingCountry" className="text-sm mt-4">
                      Country
                    </Label>
                    <Input
                      id="shootingCountry"
                      placeholder="e.g., India"
                      value={formData.shootingCountry}
                      onChange={(e) =>
                        updateField("shootingCountry", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="shootingLocation" className="text-sm">
                    Detailed Location Info
                  </Label>
                  <Textarea
                    id="shootingLocation"
                    placeholder="Specific studios, outdoor locations, or multiple location details..."
                    rows={2}
                    value={formData.shootingLocation}
                    onChange={(e) =>
                      updateField("shootingLocation", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </div> */}

              {isCast && (
                <>
                  <div>
                    <h4 className="font-semibold mb-3">
                      Shooting timing/Call Sheet
                    </h4>
                    <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <label
                        htmlFor="castDirectReport"
                        className={`
    flex items-center space-x-2 cursor-pointer
    transition-all duration-150 text-sm font-medium
    
  `}
                      >
                        <Checkbox
                          id="castDirectReport"
                          checked={formData.castDirectReport || false}
                          onCheckedChange={(c) =>
                            updateField("castDirectReport", !!c)
                          }
                        />
                        <span className="text-slate-700">
                          Cast reports directly to shooting location
                        </span>
                      </label>

                      {formData.castDirectReport && (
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
                </>
              )}

              {/* <Separator /> */}

              <div className="mt-4 mb-5 border p-4 rounded-lg">
                <h4 className="font-semibold mb-3">Shooting Location</h4>

                <div className="space-y-4">
                  {/* Address / Detailed Location */}
                  <div>
                    <Label htmlFor="shootingLocation" className="text-sm">
                      Address / Detailed Location
                    </Label>
                    <Textarea
                      id="shootingLocation"
                      placeholder="Specific studios, outdoor locations, or full address..."
                      rows={2}
                      value={formData.shootingLocation || ""}
                      onChange={(e) =>
                        updateField("shootingLocation", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>

                  {/* City, Pin Code (optional), State/Country */}
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="shootingCountry" className="text-sm">
                        State / Country
                      </Label>
                      <Input
                        id="shootingCountry"
                        placeholder="e.g., India"
                        value={formData.shootingCountry}
                        onChange={(e) =>
                          updateField("shootingCountry", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label htmlFor="shootingCity" className="text-sm">
                        City
                      </Label>
                      {/* If you want Select, swap Input with Select */}
                      <div>
                        <Select
                          value={formData.shootingCity}
                          // disabled={!formData.auditionState}
                          onValueChange={(value) =>
                            updateField("shootingCity", value)
                          }
                        >
                          <SelectTrigger className="mt-2">
                            <SelectValue placeholder={"Select city"} />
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
                    </div>

                    <div>
                      <Label htmlFor="shootingPinCode" className="text-sm">
                        Pin Code
                      </Label>
                      <Input
                        id="shootingPinCode"
                        placeholder="e.g., 400001"
                        value={formData.shootingPinCode || ""}
                        onChange={(e) =>
                          updateField("shootingPinCode", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                  </div>

                  {/* Google Maps Link (new optional field) */}
                  <div>
                    <Label htmlFor="shootingMapLink" className="text-sm">
                      Upload Google Map Location Link
                    </Label>
                    <Input
                      id="shootingMapLink"
                      placeholder="Paste Google Maps link here"
                      value={formData.shootingMapLink || ""}
                      onChange={(e) =>
                        updateField("shootingMapLink", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>

              {/* {isCast && (
                <>
                  <Separator />
                  <div className="mt-4 mb-5">
                    <h4 className="font-semibold mb-3">
                      Scene Content & Requirements
                    </h4>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <Select
                        value={formData.intimacyLevel}
                        onValueChange={(v) => updateField("intimacyLevel", v)}
                      >
                        <SelectTrigger id="intimacyLevel" className="mt-2">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          {(content["Intimacy Level"] || []).map((level) => (
                            <SelectItem key={level.id} value={level.id}>
                              {level.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select
                        value={formData.nudityLevel}
                        onValueChange={(v) => updateField("nudityLevel", v)}
                      >
                        <SelectTrigger id="nudityLevel" className="mt-2">
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          {(content["Nudity Level"] || []).map((level) => (
                            <SelectItem key={level.id} value={level.id}>
                              {level.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center space-x-2 p-3 border rounded">
                        <Checkbox
                          id="intimacyCoordinator"
                          checked={formData.intimacyCoordinator}
                          onCheckedChange={(checked) =>
                            updateField("intimacyCoordinator", checked)
                          }
                        />
                        <label
                          htmlFor="intimacyCoordinator"
                          className="text-sm cursor-pointer font-medium"
                        >
                          Intimacy Coordinator on Set
                        </label>
                      </div>

                      <div className="flex items-center space-x-2 p-3 border rounded">
                        <Checkbox
                          id="specialEffects"
                          checked={formData.specialEffects}
                          onCheckedChange={(checked) =>
                            updateField("specialEffects", checked)
                          }
                        />
                        <label
                          htmlFor="specialEffects"
                          className="text-sm cursor-pointer font-medium"
                        >
                          Special Effects / VFX
                        </label>
                      </div>
                    </div>
                    <div className="mt-4">
                      <Label htmlFor="sensitiveContent" className="text-sm">
                        Sensitive Content Warning
                      </Label>
                      <Textarea
                        id="sensitiveContent"
                        placeholder="Any triggering content, mature themes, or sensitive topics that talent should be aware of..."
                        rows={2}
                        value={formData.sensitiveContent}
                        onChange={(e) =>
                          updateField("sensitiveContent", e.target.value)
                        }
                        className="mt-2"
                      />
                    </div>
                  </div>
                </>
              )} */}
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
