"use client";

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
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";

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

      {/* {isCast && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="productionType" className="font-semibold">
                Production Type
              </Label>
              <Select
                value={formData.productionType}
                onValueChange={(v) => updateField("productionType", v)}
              >
                <SelectTrigger id="productionType" className="mt-2">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Feature Film">Feature Film</SelectItem>
                  <SelectItem value="Short Film">Short Film</SelectItem>
                  <SelectItem value="Web Series">Web Series</SelectItem>
                  <SelectItem value="TV Series">TV Series</SelectItem>
                  <SelectItem value="TV Movie">TV Movie</SelectItem>
                  <SelectItem value="Commercial">Commercial / Ad</SelectItem>
                  <SelectItem value="Music Video">Music Video</SelectItem>
                  <SelectItem value="Documentary">Documentary</SelectItem>
                  <SelectItem value="Student Film">Student Film</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="productionBudget" className="font-semibold">
                Production Budget Range
              </Label>
              <Select
                value={formData.productionBudget}
                onValueChange={(v) => updateField("productionBudget", v)}
              >
                <SelectTrigger id="productionBudget" className="mt-2">
                  <SelectValue placeholder="Select budget" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Micro Budget">
                    Micro Budget (&lt; ₹50L)
                  </SelectItem>
                  <SelectItem value="Low Budget">
                    Low Budget (₹50L - ₹5Cr)
                  </SelectItem>
                  <SelectItem value="Medium Budget">
                    Medium Budget (₹5Cr - ₹25Cr)
                  </SelectItem>
                  <SelectItem value="High Budget">
                    High Budget (&gt; ₹25Cr)
                  </SelectItem>
                  <SelectItem value="Studio">Studio Production</SelectItem>
                  <SelectItem value="Undisclosed">Undisclosed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="shootingFormat" className="font-semibold">
              Shooting Format
            </Label>
            <Input
              id="shootingFormat"
              placeholder="e.g., Digital (RED, ARRI), Film (35mm), 4K"
              value={formData.shootingFormat}
              onChange={(e) => updateField("shootingFormat", e.target.value)}
              className="mt-2"
            />
          </div>
        </>
      )} */}

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Shooting Location & Dates</h4>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label htmlFor="shootingCity" className="text-sm">
              Shooting City/Region
            </Label>
            <div>
              <Select
                value={formData.shootingCity}
                // disabled={!formData.auditionState}
                onValueChange={(value) => updateField("shootingCity", value)}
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
              <Label htmlFor="shootingCountry" className="text-sm">
                Country
              </Label>
              <Input
                id="shootingCountry"
                placeholder="e.g., India"
                value={formData.shootingCountry}
                onChange={(e) => updateField("shootingCountry", e.target.value)}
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
              onChange={(e) => updateField("shootingLocation", e.target.value)}
              className="mt-2"
            />
          </div>

          <div className="mt-4">
            <Label className="text-sm mb-2 block">Travel Required To</Label>

            <div className="grid grid-cols-4 gap-2">
              {travelOptions.map((option) => (
                <div
                  key={option.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`travel-${option.id}`}
                    checked={formData.travelRequired?.includes(option.id)}
                    onCheckedChange={() =>
                      toggleArrayField("travelRequired", option.id)
                    }
                  />
                  <label
                    htmlFor={`travel-${option.id}`}
                    className="text-sm cursor-pointer text-xs"
                  >
                    {option.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h4 className="font-semibold mb-3">Shooting Schedule</h4>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <Label htmlFor="shootingStartDate" className="text-sm">
                Start Date
              </Label>
              <Input
                id="shootingStartDate"
                type="date"
                value={formData.shootingStartDate}
                onChange={(e) =>
                  updateField("shootingStartDate", e.target.value)
                }
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="shootingEndDate" className="text-sm">
                End Date
              </Label>
              <Input
                id="shootingEndDate"
                type="date"
                value={formData.shootingEndDate}
                onChange={(e) => updateField("shootingEndDate", e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="totalShootDays" className="text-sm">
                Total Shoot Days
              </Label>
              <Input
                id="totalShootDays"
                type="number"
                placeholder="e.g., 30"
                value={formData.totalShootDays || ""}
                onChange={(e) =>
                  updateField("totalShootDays", parseInt(e.target.value))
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
              <div>
                <Label htmlFor="estimatedWrapDate" className="text-sm">
                  Estimated Wrap Date
                </Label>
                <Input
                  id="estimatedWrapDate"
                  type="date"
                  value={formData.estimatedWrapDate || ""}
                  onChange={(e) =>
                    updateField("estimatedWrapDate", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>
          ) : null}
        </div>

        {isCast && (
          <>
            <Separator />
            <div>
              <h4 className="font-semibold mb-3">
                Scene Content & Requirements
              </h4>

              <div className="grid grid-cols-2 gap-4 mb-4">
                {/* Intimacy Level and Nudity Level Selectors */}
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

              {/* Intimacy Coordinator and Stunt Work */}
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

                {/* <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="stuntWork"
                  checked={formData.stuntWork}
                  onCheckedChange={(checked) =>
                    updateField("stuntWork", checked)
                  }
                />
                <label
                  htmlFor="stuntWork"
                  className="text-sm cursor-pointer font-medium"
                >
                  Stunt Work Required
                </label>
              </div> */}

                {/* <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="stuntCoordinator"
                  checked={formData.stuntCoordinator}
                  onCheckedChange={(checked) =>
                    updateField("stuntCoordinator", checked)
                  }
                />
                <label
                  htmlFor="stuntCoordinator"
                  className="text-sm cursor-pointer font-medium"
                >
                  Stunt Coordinator Available
                </label>
              </div> */}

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

                {/* <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="workingWithAnimals"
                  checked={formData.workingWithAnimals}
                  onCheckedChange={(checked) =>
                    updateField("workingWithAnimals", checked)
                  }
                />
                <label
                  htmlFor="workingWithAnimals"
                  className="text-sm cursor-pointer font-medium"
                >
                  Working with Animals
                </label>
              </div> */}

                {/* <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="workingWithChildren"
                  checked={formData.workingWithChildren}
                  onCheckedChange={(checked) =>
                    updateField("workingWithChildren", checked)
                  }
                />
                <label
                  htmlFor="workingWithChildren"
                  className="text-sm cursor-pointer font-medium"
                >
                  Working with Children
                </label>
              </div> */}
              </div>

              {/* Violence Level Selector */}
              {/* <div className="mt-4">
              <Label htmlFor="violenceLevel" className="text-sm">
                Violence Level
              </Label>
              <Select
                value={formData.violenceLevel}
                onValueChange={(v) => updateField("violenceLevel", v)}
              >
                <SelectTrigger id="violenceLevel" className="mt-2">
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  {(content["Violence Level"] || []).map((level) => (
                    <SelectItem key={level.id} value={level.value}>
                      {level.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div> */}

              {/* Sensitive Content Warning */}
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
        )}
      </div>
    </div>
  );
}
