"use client";

import { useEffect } from "react";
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
import { Separator } from "@/components/ui/separator";
import { FileText, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { isOtherOption } from "./isOtherOption";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Finding #101: pull magic numbers out of the JSX so they read as intent
// (max chars, char-count thresholds) instead of drifting constants.
const NAME_MAX = 250;
const SCENE_MAX = 150;
const RELATION_MAX = 150;
const DESC_MAX = 800;
const DESC_MIN_GOOD = 300;
const ARC_MAX = 400;
const ARC_MIN_GOOD = 300;
const AGE_MAX = 100;
// Keys that must not survive into a numeric age input. onKeyDown was
// only blocking '-' and 'e'; the review flagged '.', '+', 'E' bypasses.
const BLOCKED_NUMERIC_KEYS = new Set(["-", "+", "e", "E", "."]);

// Finding #70: clamp only when a value is present. Number("") is 0, so
// clearing the field silently stored 0 (the minimum) - impossible to
// leave age blank in the UI.
function clampAge(raw: string): number | "" {
  if (raw === "") return "";
  const n = Math.floor(Number(raw));
  if (!Number.isFinite(n)) return "";
  return Math.min(AGE_MAX, Math.max(0, n));
}

export default function CastBasicInfo({
  formData,
  updateField,
  selectedParentId,
  setSelectedParentId,
}: any) {
  const { data: characterTypes = [] } = useQuery({
    queryKey: ["role-category", "cast"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/role-category/?paginate=False&role_type=cast");
      return data.results || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: genderCategories = [] } = useQuery({
    queryKey: ["gender-categories"],
    queryFn: async () => {
      const { data } = await apiClient.get<any>(
        "/audition-projects/gender-category/?paginate=False",
      );
      return data.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const selectedParentRole = characterTypes.find(
    (role: any) => role.id === selectedParentId,
  );

  useEffect(() => {
    if (!formData.role_category) {
      setSelectedParentId("");
      return;
    }
    if (formData.role_category && !selectedParentId && characterTypes.length > 0) {
      const isParent = characterTypes.some((r: any) => r.id === formData.role_category);
      if (isParent) {
        setSelectedParentId(formData.role_category);
      } else {
        const parent = characterTypes.find((r: any) =>
          r.children?.some((child: any) => child.id === formData.role_category)
        );
        if (parent) setSelectedParentId(parent.id);
      }
    }
  }, [formData.role_category, characterTypes, selectedParentId, setSelectedParentId]);

  const handleAgeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (BLOCKED_NUMERIC_KEYS.has(e.key)) e.preventDefault();
  };

  const descLen = formData.characterDescription?.length || 0;
  const arcLen = formData.characterArc?.length || 0;

  const descCountClass =
    descLen > DESC_MAX
      ? "text-red-600"
      : descLen < DESC_MIN_GOOD
        ? "text-orange-600"
        : "text-green-600";
  const arcCountClass =
    arcLen > ARC_MAX
      ? "text-red-600"
      : arcLen < ARC_MIN_GOOD
        ? "text-orange-600"
        : "text-green-600";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Character Breakdown</p>
            <p className="text-xs text-muted-foreground mt-1">
              Provide detailed information about the character to attract the right talent
            </p>
          </div>
        </div>
      </div>

      {/* Main fields */}
      <div className="grid grid-cols-2 gap-4">
        {/* Role Category */}
        <div>
          <Label className="font-semibold">
            Role Category <span className="text-red-500">*</span>
          </Label>
          <Select
            value={selectedParentId}
            onValueChange={(v) => {
              setSelectedParentId(v);
              const parent = characterTypes.find((r: any) => r.id === v);
              updateField("role_category", parent?.children?.length ? "" : v);
            }}
          >
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select role category" />
            </SelectTrigger>
            <SelectContent>
              {characterTypes.map((cat: any) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Other Role Category free-text - shown when the "Others" category is
            picked (detected by name, same as crew's Other Department). */}
        {isOtherOption(selectedParentRole?.name) && (
          <div>
            <Label htmlFor="otherRoleCategory" className="font-semibold">
              Specify Role Category <span className="text-red-500">*</span>
            </Label>
            <Input
              id="otherRoleCategory"
              className="mt-2"
              placeholder="Enter role category"
              value={formData.other_role_category || ""}
              onChange={(e) =>
                updateField("other_role_category", e.target.value)
              }
            />
          </div>
        )}

        {/* Character Name */}
        <div>
          <Label htmlFor="characterName" className="font-semibold">
            Character Name / Role Title <span className="text-red-500">*</span>
          </Label>
          <DebouncedInput
            id="characterName"
            className="mt-2"
            placeholder="e.g., Sarah Mitchell, Lead Detective, Village Elder"
            value={formData.characterName || ""}
            onChange={(val) => updateField("characterName", val)}
            maxLength={NAME_MAX}
          />
        </div>

        {/* Sub Role Category */}
        {selectedParentRole?.children?.length > 0 && (
          <div>
            <Label className="font-semibold">
              Sub Role Category <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.role_category}
              onValueChange={(v) => updateField("role_category", v)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select sub role" />
              </SelectTrigger>
              <SelectContent>
                {selectedParentRole.children.map((child: any) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Gender */}
        <div>
          <Label className="font-semibold">
            Gender <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.gender}
            onValueChange={(v) => updateField("gender", v)}
          >
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              {genderCategories.map((gender: any) => (
                <SelectItem key={gender.id} value={gender.id}>
                  {gender.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Age Range */}
        <div className="w-full">
          <Label className="font-semibold">
            Age Range (Playing Age) <span className="text-red-500">*</span>
          </Label>
          <div className="w-full grid grid-cols-2 gap-2 mt-2">
            <Input
              type="number"
              min={0}
              max={AGE_MAX}
              step={1}
              inputMode="numeric"
              placeholder="Min"
              value={formData.ageRangeMin ?? ""}
              onKeyDown={handleAgeKeyDown}
              onChange={(e) => updateField("ageRangeMin", clampAge(e.target.value))}
              aria-label="Minimum age"
            />
            <Input
              type="number"
              min={0}
              max={AGE_MAX}
              step={1}
              inputMode="numeric"
              placeholder="Max"
              value={formData.ageRangeMax ?? ""}
              onKeyDown={handleAgeKeyDown}
              onChange={(e) => updateField("ageRangeMax", clampAge(e.target.value))}
              aria-label="Maximum age"
            />
          </div>
        </div>
      </div>

      <Separator />

      {/* Character Description */}
      <div>
        <Label htmlFor="characterDescription" className="font-semibold">
          Character Description <span className="text-red-500">*</span>
        </Label>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Detailed descriptions attract the right talent
          </p>
          <span className={`text-xs font-medium ${descCountClass}`}>
            {descLen} / {DESC_MAX} characters
          </span>
        </div>
        <DebouncedTextarea
          id="characterDescription"
          rows={10}
          maxLength={DESC_MAX}
          value={formData.characterDescription}
          placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
          onChange={(val) => updateField("characterDescription", val)}
          className="mt-2 w-full"
        />
      </div>

      {/* In-depth Character Info */}
      <Accordion type="single" collapsible className="w-full mt-6 mb-1">
        <AccordionItem
          value="indepth"
          className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-teal-500 overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  In-depth Role (Character) Info
                </span>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="p-5 pt-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              {/* Character Type */}
              <div>
                <Label className="font-semibold">Character Type</Label>
                <Select
                  value={formData.characterType || ""}
                  onValueChange={(v) => updateField("characterType", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select character type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realistic">Realistic / Natural</SelectItem>
                    <SelectItem value="comedic">Comedic</SelectItem>
                    <SelectItem value="dramatic">Dramatic / Intense</SelectItem>
                    <SelectItem value="action">Action / Physical</SelectItem>
                    <SelectItem value="romantic">Romantic</SelectItem>
                    <SelectItem value="villain">Villain / Antagonist</SelectItem>
                    <SelectItem value="quirky">Quirky / Eccentric</SelectItem>
                    <SelectItem value="historical">Historical / Period</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Dialogue Amount */}
              <div>
                <Label className="font-semibold">Dialogue Amount</Label>
                <Select
                  value={formData.dialogueType || ""}
                  onValueChange={(v) => updateField("dialogueType", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select dialogue amount" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="heavy">Heavy Dialogue</SelectItem>
                    <SelectItem value="moderate">Moderate Dialogue</SelectItem>
                    <SelectItem value="light">Light Dialogue</SelectItem>
                    <SelectItem value="minimal">Minimal / Few Lines</SelectItem>
                    <SelectItem value="non_speaking">Non-Speaking Role</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Scenes */}
              <div>
                <Label htmlFor="sceneCount" className="font-semibold">Scenes</Label>
                <DebouncedInput
                  id="sceneCount"
                  className="mt-2"
                  placeholder="e.g., 5 Scenes"
                  value={formData.sceneCount || ""}
                  onChange={(val) => updateField("sceneCount", val)}
                  maxLength={SCENE_MAX}
                />
              </div>

              {/* Relation to Main Character */}
              <div>
                <Label htmlFor="relationshipToProtagonist" className="font-semibold">Relation to Main Character</Label>
                <DebouncedInput
                  id="relationshipToProtagonist"
                  className="mt-2"
                  placeholder="e.g., Father"
                  value={formData.relationshipToProtagonist || ""}
                  onChange={(val) => updateField("relationshipToProtagonist", val)}
                  maxLength={RELATION_MAX}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="characterArc" className="font-semibold">Character Arc</Label>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-muted-foreground">
                  Describe how the character evolves through the story
                </p>
                <span className={`text-xs font-medium ${arcCountClass}`}>
                  {arcLen} / {ARC_MAX} characters
                </span>
              </div>
              <DebouncedTextarea
                id="characterArc"
                rows={5}
                maxLength={ARC_MAX}
                className="mt-2 w-full"
                value={formData.characterArc || ""}
                placeholder="How does this character change throughout the story? What transformation do they undergo?"
                onChange={(val) => updateField("characterArc", val)}
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
