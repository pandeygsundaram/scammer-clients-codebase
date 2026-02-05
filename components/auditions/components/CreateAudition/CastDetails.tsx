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
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";
// Component: Cast Details
export default function CastDetails({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const [attr, setAttr] = useState<Record<string, any[]>>({});
  const [skills, setSkills] = useState<Record<string, any[]>>({});
  const [experience, setExperience] = useState<Record<string, any[]>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch attributes
        const attrRes: any = await api.get(
          "/audition-projects/list-attributes/",
        );
        console.log("API response (attributes):", attrRes);
        const groupedAttr: Record<string, any[]> = {};
        attrRes.forEach((item: any) => {
          groupedAttr[item.category] = item.attributes;
        });
        console.log("Fetched attributes:", groupedAttr);
        setAttr(groupedAttr);

        // Fetch skills
        const skillsRes: any = await api.get("/audition-projects/list-skills/");
        console.log("API response (skills):", skillsRes);
        const groupedSkills: Record<string, any[]> = {};
        skillsRes.forEach((item: any) => {
          groupedSkills[item.category] = item.skills;
        });
        console.log("Fetched skills:", groupedSkills);
        setSkills(groupedSkills);

        // Fetch experience
        const expRes: any = await api.get(
          "/audition-projects/list-experience/",
        );
        console.log("API response (experience):", expRes);
        const groupedExp: Record<string, any[]> = {};
        expRes.forEach((item: any) => {
          groupedExp[item.category] = item.experience;
        });
        console.log("Fetched experience:", groupedExp);
        setExperience(groupedExp);
      } catch (e) {
        console.error("Failed to load data", e);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-4">
      <div className="p-4 bg-purple-50 border-l-4 border-l-purple-600 rounded">
        <div className="flex gap-2">
          <Star className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Physical Requirements & Skills
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Specify physical attributes, skills, and experience needed
            </p>
          </div>
        </div>
      </div>

      {/* Physical Attributes */}
      <div>
        <h3 className="font-semibold mb-3">Physical Attributes</h3>

        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* Height Range */}
          <div>
            <Label className="text-sm">Height Range</Label>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <Input
                placeholder="Min (ft)"
                value={formData.heightMin}
                onChange={(e) => updateField("heightMin", e.target.value)}
              />
              <Input
                placeholder="Max (ft)"
                value={formData.heightMax}
                onChange={(e) => updateField("heightMax", e.target.value)}
              />
            </div>
          </div>

          {/* Weight Requirement */}
          <div>
            <Label htmlFor="weightRequirement" className="text-sm">
              Weight / Build Requirement
            </Label>
            <Input
              id="weightRequirement"
              placeholder="e.g., Athletic build, Any, 60-70kg"
              value={formData.weightRequirement}
              onChange={(e) => updateField("weightRequirement", e.target.value)}
              className="mt-2"
            />
          </div>
        </div>

        {/* Body Type / Build */}
        <div className="mb-4">
          <Label className="text-sm mb-2 block">Body Type / Build</Label>
          <div className="grid grid-cols-4 gap-2">
            {(attr["Body Type"] || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center text-xs space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`build-${item.name}`}
                  checked={formData.build?.includes(item.id)}
                  onCheckedChange={() => toggleArrayField("build", item.id)}
                />
                <label
                  htmlFor={`build-${item.name}`}
                  className=" cursor-pointer"
                >
                  {item.name}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Skin Tone / Complexion */}
        <div className="mb-4">
          <Label className="text-sm mb-2 block">Skin Tone / Complexion</Label>
          <div className="grid text-xs grid-cols-5 gap-2">
            {(attr["Skin Tone"] || []).map((item) => (
              <div
                key={item.id}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`tone-${item.name}`}
                  checked={formData.skinTone?.includes(item.id)}
                  onCheckedChange={() => toggleArrayField("skinTone", item.id)}
                />
                <label htmlFor={`tone-${item.name}`} className="cursor-pointer">
                  {item.name}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* Ethnicity / Look */}
        <div className="mb-4">
          <Label className="text-sm mb-2 block">Ethnicity / Look</Label>

          <div className="grid grid-cols-3 gap-2">
            {(attr["Ethnicity / Origin"] || []).map((option) => {
              const isChecked =
                formData.ethnicity?.some(
                  (selected: any) => selected.id === option.id,
                ) ?? false;

              return (
                <div
                  key={option.id}
                  className="flex text-xs items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`eth-${option.id}`}
                    checked={isChecked}
                    onCheckedChange={() =>
                      toggleArrayField("ethnicity", option)
                    }
                  />
                  <label
                    htmlFor={`eth-${option.id}`}
                    className="cursor-pointer"
                  >
                    {option.name}
                  </label>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Hair Type */}
          <div className="mb-2">
            <Label className="text-sm mb-2 block">Hair Type</Label>
            <Select
              value={formData.hairType}
              onValueChange={(v) => updateField("hairType", v)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {(attr["Hair Type"] || []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Facial Hair */}
          <div className="mb-2">
            <Label className="text-sm mb-2 block">Facial Hair</Label>
            <Select
              value={formData.facialHair}
              onValueChange={(v) => updateField("facialHair", v)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {(attr["Facial Hair"] || []).map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Distinctive Features */}
          <div>
            <Label htmlFor="distinctiveFeatures" className="text-sm">
              Distinctive Features
            </Label>
            <Input
              id="distinctiveFeatures"
              placeholder="Scars, tattoos, etc."
              value={formData.distinctiveFeatures}
              onChange={(e) =>
                updateField("distinctiveFeatures", e.target.value)
              }
              className="mt-2"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Skills & Abilities */}
      {skills && (
        <div className="mb-6">
          <h3 className="font-semibold mb-3">Skills & Abilities</h3>

          <div className="mb-4">
            {/* Language Fluency */}
            <Label className="text-sm mb-2 block">Language Fluency</Label>

            <div className="grid grid-cols-4 gap-2">
              {(skills["Languages"] || []).map((lang) => (
                <div
                  key={lang.id}
                  className="flex text-xs items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`lang-${lang.name}`}
                    checked={formData.languageFluency?.includes(lang.id)}
                    onCheckedChange={() =>
                      toggleArrayField("languageFluency", lang.id)
                    }
                  />
                  <label
                    htmlFor={`lang-${lang.name}`}
                    className="cursor-pointer"
                  >
                    {lang.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* <Separator className="bg-zinc-100" /> */}

          {/* Dialect / Accent */}
          {/* <h1>Dialect / Accent</h1>
        <div className="grid grid-cols-3 gap-2">
          {(skills["Dialect / Accent"] || []).map((acc) => (
            <div
              key={acc.id}
              className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
            >
              <Checkbox
                id={`acc-${acc.name}`}
                checked={formData.dialectAccent?.includes(acc.name)}
                onCheckedChange={() =>
                  toggleArrayField("dialectAccent", acc.name)
                }
              />
              <label
                htmlFor={`acc-${acc.name}`}
                className="text-sm cursor-pointer"
              >
                {acc.name}
              </label>
            </div>
          ))}
        </div> */}
          {/* <Separator className="bg-zinc-100" /> */}

          {/* Acting Skills */}
          <div className="mb-4">
            <Label className="text-sm mb-2 block">
              Acting Skills / Techniques
            </Label>

            <div className="grid grid-cols-3 gap-2">
              {(skills["Acting Skills/Techniques"] || []).map((skill) => (
                <div
                  key={skill.id}
                  className="flex text-xs items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`acting-${skill.name}`}
                    checked={formData.actingSkills?.includes(skill.id)}
                    onCheckedChange={() =>
                      toggleArrayField("actingSkills", skill.id)
                    }
                  />
                  <label
                    htmlFor={`acting-${skill.name}`}
                    className="cursor-pointer text-xs"
                  >
                    {skill.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
          {/* <Separator className="bg-zinc-100" /> */}

          {/* Physical Skills */}
          <div className="mb-4">
            <Label className="text-sm mb-2 block">Physical Skills</Label>

            <div className="grid grid-cols-4 gap-2">
              {(skills["Physical Skills"] || []).map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`physical-${skill.name}`}
                    checked={formData.physicalSkills?.includes(skill.id)}
                    onCheckedChange={() =>
                      toggleArrayField("physicalSkills", skill.id)
                    }
                  />
                  <label
                    htmlFor={`physical-${skill.name}`}
                    className="cursor-pointer text-xs"
                  >
                    {skill.name}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Musical Skills */}
          <div className="mb-4">
            <Label className="text-sm mb-2 block">Music / Performance</Label>

            <div className="grid grid-cols-4 gap-2">
              {(skills["Music / Performance"] || []).map((skill) => (
                <div
                  key={skill.id}
                  className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
                >
                  <Checkbox
                    id={`music-${skill.name}`}
                    checked={formData.musicalSkills?.includes(skill.id)}
                    onCheckedChange={() =>
                      toggleArrayField("musicalSkills", skill.id)
                    }
                  />
                  <label
                    htmlFor={`music-${skill.name}`}
                    className="cursor-pointer text-xs"
                  >
                    {skill.name}
                  </label>
                </div>
              ))}
            </div>
          </div>
          {/* <Separator className="bg-zinc-100" /> */}

          {/* Other Special Talents / Abilities */}
          <div className="mb-4">
            <Label htmlFor="otherTalents" className="text-sm">
              Other Special Talents / Abilities
            </Label>
            <Textarea
              id="otherTalents"
              placeholder="Any unique skills or talents that would be valuable for this role..."
              rows={2}
              value={formData.otherTalents}
              onChange={(e) => updateField("otherTalents", e.target.value)}
              className="mt-2"
            />
          </div>
        </div>
      )}

      <Separator />
      {/* Experience & Training */}
      <div>
        <h3 className="font-semibold mb-3">Experience & Training</h3>

        {/* Experience Level */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="experienceLevel" className="text-sm">
              Experience Level
            </Label>
            <Select
              value={formData.experienceLevel}
              onValueChange={(v) => updateField("experienceLevel", v)}
            >
              <SelectTrigger id="experienceLevel" className="mt-2">
                <SelectValue placeholder={"Select experience level"} />
              </SelectTrigger>
              <SelectContent>
                {(experience["Experience Level"] || []).map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {/* <div>
            <Label htmlFor="trainingRequired" className="text-sm">
              Training / Education
            </Label>
            <Input
              id="trainingRequired"
              placeholder="e.g., FTII, NSD, Drama school, or not required"
              value={formData.trainingRequired}
              onChange={(e) => updateField("trainingRequired", e.target.value)}
              className="mt-2"
            />
          </div> */}
        </div>

        {/* Previous Work Type */}
        <div className="mt-4">
          <Label className="text-sm mb-2 block">Previous Work Type</Label>
          <div className="grid grid-cols-4 gap-2">
            {(experience["Previous Work Type"] || []).map((type) => (
              <div
                key={type.id}
                className="flex items-center text-xs space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`prev-${type.name}`}
                  checked={formData.previousWorkType?.includes(type.id)}
                  onCheckedChange={() =>
                    toggleArrayField("previousWorkType", type.id)
                  }
                />
                <label htmlFor={`prev-${type.name}`} className="cursor-pointer">
                  {type.name}
                </label>
              </div>
            ))}
          </div>
        </div>

        {/* <div className="grid grid-cols-3 gap-4 mt-4">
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
              Showreel Required
            </label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="imdbRequired"
              checked={formData.imdbRequired}
              onCheckedChange={(checked) =>
                updateField("imdbRequired", checked)
              }
            />
            <label
              htmlFor="imdbRequired"
              className="text-sm cursor-pointer font-medium"
            >
              IMDB Profile Required
            </label>
          </div>
          <div>
            <Label htmlFor="representationStatus" className="text-sm">
              Representation
            </Label>
            <Select
              value={formData.representationStatus}
              onValueChange={(v) => updateField("representationStatus", v)}
            >
              <SelectTrigger id="representationStatus" className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Any">Any</SelectItem>
                <SelectItem value="Must Have Agent">Must Have Agent</SelectItem>
                <SelectItem value="Manager OK">Manager OK</SelectItem>
                <SelectItem value="No Rep Needed">
                  No Representation Needed
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div> */}
      </div>

      {/* <Separator /> */}

      {/* Wardrobe & Appearance */}
      {/* <div>
        <h3 className="font-semibold mb-3">Wardrobe & Appearance</h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="wardrobeProvided"
              checked={formData.wardrobeProvided}
              onCheckedChange={(checked) =>
                updateField("wardrobeProvided", checked)
              }
            />
            <label
              htmlFor="wardrobeProvided"
              className="text-sm cursor-pointer font-medium"
            >
              Wardrobe/Costume Provided
            </label>
          </div>
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="makeupHairProvided"
              checked={formData.makeupHairProvided}
              onCheckedChange={(checked) =>
                updateField("makeupHairProvided", checked)
              }
            />
            <label
              htmlFor="makeupHairProvided"
              className="text-sm cursor-pointer font-medium"
            >
              Makeup & Hair Provided
            </label>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <Label htmlFor="wardrobePeriod" className="text-sm">
              Wardrobe Period / Style
            </Label>
            <Input
              id="wardrobePeriod"
              placeholder="e.g., Contemporary, 1980s, Traditional, Business"
              value={formData.wardrobePeriod}
              onChange={(e) => updateField("wardrobePeriod", e.target.value)}
              className="mt-2"
            />
          </div>
          <div>
            <Label htmlFor="mustProvideOwnWardrobe" className="text-sm">
              Must Provide Own Wardrobe
            </Label>
            <Input
              id="mustProvideOwnWardrobe"
              placeholder="e.g., Business suits, Casual wear"
              value={formData.mustProvideOwnWardrobe}
              onChange={(e) =>
                updateField("mustProvideOwnWardrobe", e.target.value)
              }
              className="mt-2"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center space-x-2 p-3 border rounded bg-amber-50">
            <Checkbox
              id="willingToChangeAppearance"
              checked={formData.willingToChangeAppearance}
              onCheckedChange={(checked) =>
                updateField("willingToChangeAppearance", checked)
              }
            />
            <label
              htmlFor="willingToChangeAppearance"
              className="text-sm cursor-pointer flex-1"
            >
              <span className="font-medium">Willing to Alter Appearance</span>
              <span className="text-xs text-muted-foreground block mt-0.5">
                Hair color/cut, weight change, grow/shave facial hair, etc.
              </span>
            </label>
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="appearanceNotes" className="text-sm">
            Appearance Notes
          </Label>
          <Textarea
            id="appearanceNotes"
            placeholder="Any other appearance requirements or notes..."
            rows={2}
            value={formData.appearanceNotes}
            onChange={(e) => updateField("appearanceNotes", e.target.value)}
            className="mt-2"
          />
        </div>
      </div> */}
    </div>
  );
}
