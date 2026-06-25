"use client";

import { useState, useEffect } from "react";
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
import { Separator } from "@/components/ui/separator";
import { FileText, Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
// import {
//   CHARACTER_TYPE_CHOICES,
//   DIALOGUE_AMOUNT_CHOICES,
// } from "./CreateAudition";
import JuniorArtistsBasic from "./JuniorArtistsBasic";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function CastBasicInfo({
  formData,
  updateField,
  selectedParentId,
  setSelectedParentId,
  toggleArrayField,
}: any) {
  // Queries
  const { data: characterTypes = [] } = useQuery({
    queryKey: ["role-category"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/role-category/?paginate=False");
      return data.results || [];
    },
  });

  const { data: genderCategories = [] } = useQuery({
    queryKey: ["gender-categories"],
    queryFn: async () => {
      const { data } = await apiClient.get<any>(
        "/audition-projects/gender-category/?paginate=False",
      );
      return data.results || data || [];
    },
  });

  const selectedParentRole = characterTypes.find(
    (role: any) => role.id === selectedParentId,
  );

  const JUNIOR_ARTIST_ROLE_CATEGORY_ID = "72bd52ae-5853-4337-ab5f-c65632a38106";

  const isJuniorArtist =
    formData.roleFor === "Cast" &&
    formData.role_category === JUNIOR_ARTIST_ROLE_CATEGORY_ID;

  useEffect(() => {
    if (isJuniorArtist) {
      updateField("gender", "");
      updateField("ageRangeMin", 0);
      updateField("ageRangeMax", 0);
      updateField("characterType", "");
      updateField("dialogueType", "non_speaking");
      updateField("relationshipToProtagonist", "");
      updateField("characterArc", "");
    }
  }, [formData.role_category, isJuniorArtist]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Character Breakdown</p>
            <p className="text-xs text-muted-foreground mt-1">
              Provide detailed information about the character to attract the
              right talent
            </p>
          </div>
        </div>
      </div>

      {/* Shared fields */}
      <div className="grid grid-cols-2 gap-4">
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

        {!isJuniorArtist && (
          <div>
            <Label className="font-semibold">
              Character Name / Role Title{" "}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              className="mt-2"
              placeholder="e.g., Sarah Mitchell, Lead Detective, Village Elder"
              value={formData.characterName}
              onChange={(e) => updateField("characterName", e.target.value)}
              maxLength={250}
            />
          </div>
        )}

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

        {/* ACTOR ONLY */}
        {!isJuniorArtist && (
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
        )}

        {/* ACTOR ONLY */}
        {!isJuniorArtist && (
          <div className="w-full">
            <Label className="font-semibold">
              Age Range (Playing Age) <span className="text-red-500">*</span>
            </Label>
            <div className="w-full grid grid-cols-2 gap-2 mt-2">
              <Input
                type="number"
                min={0}
                max={100}
                placeholder="Min"
                value={formData.ageRangeMin}
                onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                onChange={(e) => updateField("ageRangeMin", Math.min(100, Math.max(0, +e.target.value)))}
              />
              <Input
                type="number"
                min={0}
                max={100}
                placeholder="Max"
                value={formData.ageRangeMax}
                onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                onChange={(e) => updateField("ageRangeMax", Math.min(100, Math.max(0, +e.target.value)))}
              />
            </div>
          </div>
        )}
      </div>
      <Separator />
      <div>
        <Label className="font-semibold">Character Description <span className="text-red-500">*</span></Label>

        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Detailed descriptions attract the right talent
          </p>

          <span
            className={`text-xs font-medium ${
              (formData.characterDescription?.length || 0) > 800
                ? "text-red-600"
                : (formData.characterDescription?.length || 0) < 300
                  ? "text-orange-600"
                  : "text-green-600"
            }`}
          >
            {formData.characterDescription?.length || 0} / 800 characters
          </span>
        </div>

        <Textarea
          rows={10}
          maxLength={800}
          value={formData.characterDescription}
          placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
          onChange={(e) => updateField("characterDescription", e.target.value)}
          className="mt-2 w-full"
        />
      </div>

      {!isJuniorArtist && (
        <Accordion type="single" collapsible className="w-full mt-6 mb-1">
          <AccordionItem
            value="indepth"
            className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
          >
            <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-teal-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    In-depth Role (Character) Info
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Optional details about character arc, relationships, and type
                  </p>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="p-4 pt-6">
              {/* 🔽 YOUR EXISTING CONTENT – COMPLETELY UNCHANGED 🔽 */}
              <>
                {/* 
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="characterType" className="font-semibold">
                      Character Type
                    </Label>
                    <Select
                      value={formData.characterType}
                      onValueChange={(v) => updateField("characterType", v)}
                    >
                      <SelectTrigger id="characterType" className="mt-2">
                        <SelectValue placeholder="Select character type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(CHARACTER_TYPE_CHOICES).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dialogueType" className="font-semibold">
                      Dialogue Amount
                    </Label>
                    <Select
                      value={formData.dialogueType}
                      onValueChange={(v) => updateField("dialogueType", v)}
                    >
                      <SelectTrigger id="dialogueType" className="mt-2">
                        <SelectValue placeholder="Select dialogue type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(DIALOGUE_AMOUNT_CHOICES).map(
                          ([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="mt-4">
                  <Label className="font-semibold">Scenes / Episodes</Label>
                  <Input
                    className="mt-2"
                    placeholder="e.g., 5 scenes, All episodes, 2-3 days"
                    value={formData.sceneCount}
                    onChange={(e) => updateField("sceneCount", e.target.value)}
                  />
                </div>
                <div className="mt-4">
                  <Label className="font-semibold">
                    Relationship to Main Character
                  </Label>
                  <Input
                    className="mt-2"
                    placeholder="e.g., Best friend, Mentor, Rival, Love interest, Sibling"
                    value={formData.relationshipToProtagonist}
                    onChange={(e) =>
                      updateField("relationshipToProtagonist", e.target.value)
                    }
                  />
                </div>
                */}

                <div className="mt-0">
                  <Label className="font-semibold">
                    Character Arc / Journey
                  </Label>

                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-muted-foreground">
                      Describe how the character evolves through the story
                    </p>

                    <span
                      className={`text-xs font-medium ${
                        (formData.characterArc?.length || 0) > 400
                          ? "text-red-600"
                          : (formData.characterArc?.length || 0) < 300
                            ? "text-orange-600"
                            : "text-green-600"
                      }`}
                    >
                      {formData.characterArc?.length || 0} / 400 characters
                    </span>
                  </div>

                  <Textarea
                    rows={10}
                    maxLength={400}
                    className="mt-2 w-full"
                    value={formData.characterArc}
                    placeholder="How does this character change throughout the story? What transformation do they undergo?"
                    onChange={(e) =>
                      updateField("characterArc", e.target.value)
                    }
                  />
                </div>
              </>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {/* JUNIOR ARTIST ONLY */}
      {isJuniorArtist && (
        <>
          <Separator />
          <JuniorArtistsBasic
            formData={formData}
            updateField={updateField}
            toggleArrayField={toggleArrayField}
          />
        </>
      )}
    </div>
  );
}

