"use client";

import { Label } from "../ui/label";
import { Input } from "../ui/input";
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
import { Info, Users, Plus, Trash2, FileText, Star, Award } from "lucide-react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import JuniorArtistsRequirements from "./JuniorArtistRequirements";
import { useEffect, useState } from "react";
import { api } from "@/shared/lib/api/client";

export default function JuniorArtistsBasic({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const juniorArtistGroups = formData.juniorArtistGroups || [];
  const [backgroundExperienceLevels, setBackgroundExperienceLevels] = useState<
    any[]
  >([]);
  const [previousBackgroundWork, setPreviousBackgroundWork] = useState<any[]>(
    [],
  );

  useEffect(() => {
    const fetchExperienceData = async () => {
      try {
        // Background Acting Experience (SELECT)
        const bgExperienceRes: any = await api.get(
          "/audition-projects/list-experience/?category=Background Experience",
        );
        setBackgroundExperienceLevels(bgExperienceRes[0].experience || []);
        const prevWorkRes: any = await api.get(
          "/audition-projects/list-experience/?category=Previous Background Work",
        );
        setPreviousBackgroundWork(prevWorkRes[0].experience || []);
      } catch (err) {
        console.error("Failed to fetch junior artist experience data", err);
      }
    };

    fetchExperienceData();
  }, []);

  return (
    <Tabs defaultValue="requirements">
      {/* Info Box */}
      <TabsList className="grid grid-cols-2 w-full rounded-md mb-4 bg-slate-100/80">
        <TabsTrigger
          value="requirements"
          className="text-xs lg:text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm rounded-sm transition-all"
        >
          <Star className="w-4 h-4 mr-2" />
          Requirements
        </TabsTrigger>
        <TabsTrigger
          value="experience"
          className="text-xs lg:text-sm font-medium data-[state=active]:bg-white data-[state=active]:text-blue-700 data-[state=active]:shadow-sm rounded-sm transition-all"
        >
          <Award className="w-4 h-4 mr-2" />
          Experience
        </TabsTrigger>
      </TabsList>

      <TabsContent value="experience" className="mt-0 space-y-6">
        <p className="text-sm font-semibold text-blue-600 mb-3">
          Specify experience level and portfolio requirements
        </p>

        {/* MODELS EXPERIENCE */}
        {formData.talentType === "Models" && (
          <>
            <div>
              <Label htmlFor="experienceLevel" className="font-semibold">
                Modeling Experience Level
              </Label>
              <Select
                value={formData.experienceLevel || ""}
                onValueChange={(v) => updateField("experienceLevel", v)}
              >
                <SelectTrigger id="experienceLevel" className="mt-2">
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Aspiring">Aspiring / New Face</SelectItem>
                  <SelectItem value="Some Experience">
                    Some Experience
                  </SelectItem>
                  <SelectItem value="Experienced">Experienced</SelectItem>
                  <SelectItem value="Professional">
                    Professional / Signed Model
                  </SelectItem>
                  <SelectItem value="All Levels">All Levels Welcome</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm mb-2 block">
                Previous Modeling Work
              </Label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  "Runway",
                  "Print/Editorial",
                  "E-commerce",
                  "Catalog",
                  "Commercial/Ad Campaigns",
                  "Fashion Shows",
                  "Lookbooks",
                  "Brand Campaigns",
                  "Fitness Shoots",
                  "Lifestyle Shoots",
                ].map((type) => (
                  <div
                    key={type}
                    className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                  >
                    <Checkbox
                      id={`prev-model-${type}`}
                      checked={formData.previousWorkType?.includes(type)}
                      onCheckedChange={() =>
                        toggleArrayField("previousWorkType", type)
                      }
                    />
                    <label
                      htmlFor={`prev-model-${type}`}
                      className="text-sm cursor-pointer text-xs"
                    >
                      {type}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="portfolioShowreelRequired"
                  checked={formData.portfolioShowreelRequired}
                  onCheckedChange={(checked) =>
                    updateField("portfolioShowreelRequired", checked)
                  }
                />
                <label
                  htmlFor="portfolioShowreelRequired"
                  className="text-sm cursor-pointer font-medium"
                >
                  Portfolio / Comp Card Required
                </label>
              </div>
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="agencyRepresented"
                  checked={formData.agencyRepresented}
                  onCheckedChange={(checked) =>
                    updateField("agencyRepresented", checked)
                  }
                />
                <label
                  htmlFor="agencyRepresented"
                  className="text-sm cursor-pointer font-medium"
                >
                  Agency Represented Required
                </label>
              </div>
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="socialMediaRequired"
                  checked={formData.socialMediaRequired}
                  onCheckedChange={(checked) =>
                    updateField("socialMediaRequired", checked)
                  }
                />
                <label
                  htmlFor="socialMediaRequired"
                  className="text-sm cursor-pointer font-medium"
                >
                  Social Media / Instagram Required
                </label>
              </div>
            </div>

            <div>
              <Label htmlFor="representationStatus" className="font-semibold">
                Agency / Representation Status
              </Label>
              <Select
                value={formData.representationStatus || ""}
                onValueChange={(v) => updateField("representationStatus", v)}
              >
                <SelectTrigger id="representationStatus" className="mt-2">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Any">Any / No Preference</SelectItem>
                  <SelectItem value="Signed Model">
                    Signed with Agency Required
                  </SelectItem>
                  <SelectItem value="Independent">
                    Independent Models Only
                  </SelectItem>
                  <SelectItem value="Mother Agency">
                    Mother Agency Preferred
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {/* JUNIOR ARTISTS EXPERIENCE */}
        <>
          <div>
            <Label htmlFor="experienceLevel" className="font-semibold">
              Background Acting Experience
            </Label>

            <Select
              value={formData.experienceLevel || ""}
              onValueChange={(v) => updateField("experienceLevel", v)}
            >
              <SelectTrigger id="experienceLevel" className="mt-2">
                <SelectValue placeholder="Select experience level" />
              </SelectTrigger>

              <SelectContent>
                {(backgroundExperienceLevels || []).map((item: any) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm mb-2 block">
              Previous Background Work
            </Label>

            <div className="grid grid-cols-4 gap-2">
              {(previousBackgroundWork || []).map((item: any) => (
                <div
                  key={item.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`prev-junior-${item.id}`}
                    checked={formData.previousWorkType?.includes(item.id)}
                    onCheckedChange={() =>
                      toggleArrayField("previousWorkType", item.id)
                    }
                  />
                  <label
                    htmlFor={`prev-junior-${item.id}`}
                    className="text-sm cursor-pointer"
                  >
                    {item.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </>
      </TabsContent>

      <TabsContent value="requirements" className="mt-0 space-y-6">
        <JuniorArtistsRequirements
          formData={formData}
          updateField={updateField}
          toggleArrayField={toggleArrayField}
        />
      </TabsContent>
    </Tabs>
  );
}
