"use client";

import { useState } from "react";
import {
  Label,
} from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";

import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { CustomTagInput } from "../Shared/CustomTagInput";
import {
  FileText,
  Info,
  Zap,
  Briefcase,
  Shield,
  CheckSquare,
  Square,
  X,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import CrewSoftwareSection from "./CrewSoftwareSection";
import CrewEquipmentSection from "./CrewEquipmentSection";


// Component: Crew Details
export default function CrewDetails({
  formData,
  updateField,
  toggleArrayField,
}: any) {
 
  // Queries
  const { data: skills = {} } = useQuery({
    queryKey: ["audition-skills"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-skills/");
      const groupedSkills: Record<string, any[]> = {};
      data.forEach((item: any) => {
        groupedSkills[item.category] = item.skills;
      });
      return groupedSkills;
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: experience = {} } = useQuery({
    queryKey: ["audition-experience"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-experience/");
      const groupedExp: Record<string, any[]> = {};
      data.forEach((item: any) => {
        groupedExp[item.category] = item.experience;
      });
      return groupedExp;
    },
    staleTime: 15 * 60 * 1000,
  });



  return (
    <div className="space-y-4">
      {/* HEADER */}
      <div className="p-4 bg-slate-50 border-l-4 border-l-slate-600 rounded">
        <div className="flex gap-2">
          <FileText className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Detailed Role Specifications</p>
            <p className="text-xs text-muted-foreground mt-1">
              Complete these sections to specify technical skills, professional background, and union requirements.
            </p>
          </div>
        </div>
      </div>

      <Accordion
        type="multiple"
        //defaultValue={["skills", "experience", "union", "software", "equipment"]}
        className="space-y-6 mb-6"
      >
          <CrewSoftwareSection
  formData={formData}
  updateField={updateField}
  toggleArrayField={toggleArrayField}
/>

        <CrewEquipmentSection
          formData={formData}
          toggleArrayField={toggleArrayField}
        />
        {/* SKILLS & ABILITIES */}
        <AccordionItem
          value="skills"
          className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-purple-500 overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-purple-600" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Skills & Abilities
                </span>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6 space-y-6">
            <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#9333EA] rounded">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#9333EA] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Performance & Language Skills</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    List required languages and any additional specialized talents or certifications.
                  </p>
                </div>
              </div>
            </div>

            {/* Languages */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-bold text-zinc-700 uppercase tracking-tight">Language Fluency Required</Label>
                {/* 
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => {
                    const languages = skills["Languages"] || [];
                    const allSelected = areAllSelected("languageFluency", languages);
                    handleSelectAll("languageFluency", languages, !allSelected);
                  }}
                >
                  {areAllSelected("languageFluency", skills["Languages"] || []) ? (
                    <><CheckSquare className="w-3 h-3 mr-1" /> Deselect All</>
                  ) : (
                    <><Square className="w-3 h-3 mr-1" /> Select All</>
                  )}
                </Button>
                */}
              </div>

              {/* Selected languages tags display (both standard and custom) */}
              {((formData.languageFluency || []).length > 0 || (formData.customLanguages || []).length > 0) && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {/* Standard checked languages. Same chip chrome as the
                      Key Skills section (name | x) so the two read as one
                      design system rather than pills vs. rounded chips. */}
                  {(formData.languageFluency || []).map((langId: string) => {
                    const langObj = (skills["Languages"] || []).find((l: any) => l.id === langId);
                    if (!langObj) return null;
                    return (
                      <div
                        key={`std-lang-${langId}`}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {langObj.name}
                        </span>
                        <span className="mx-2 w-px h-3.5 bg-zinc-200" />
                        <button
                          type="button"
                          onClick={() => toggleArrayField("languageFluency", langId)}
                          className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                          aria-label={`Remove ${langObj.name}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Custom languages */}
                  {(formData.customLanguages || []).map((customLang: string, idx: number) => (
                    <div
                      key={`custom-lang-${idx}`}
                      className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
                    >
                      <span className="font-medium text-zinc-900">
                        {customLang}
                      </span>
                      <span className="mx-2 w-px h-3.5 bg-zinc-200" />
                      <button
                        type="button"
                        onClick={() => {
                          const newArr = (formData.customLanguages || []).filter((s: string) => s !== customLang);
                          updateField("customLanguages", newArr);
                        }}
                        className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        aria-label={`Remove ${customLang}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(skills["Languages"] || [])
                  .filter((lang: any) => !lang.is_custom)
                  .map((lang: any) => {
                    const isChecked = formData.languageFluency?.includes(lang.id);
                    return (
                      <label key={lang.id} className={`flex items-center text-xs space-x-2 p-2 border rounded-xl cursor-pointer transition-colors ${isChecked ? "bg-purple-50 border-[#9333EA]/30" : "hover:bg-slate-50 border-zinc-100"}`}>
                        <Checkbox checked={isChecked} onCheckedChange={() => toggleArrayField("languageFluency", lang.id)} className="data-[state=checked]:bg-[#9333EA]" />
                        <span className="font-medium text-zinc-700">{lang.name}</span>
                      </label>
                    );
                  })}
              </div>
              {/* "Add other" input - shown when API has an is_custom language */}
              {(skills["Languages"] || []).some((l: any) => l.is_custom) && (
                <CustomTagInput
                  values={formData.customLanguages ?? []}
                  onChange={(vals) => updateField("customLanguages", vals)}
                  placeholder="Add other..."
                />
              )}
            </div>

            {/* Key Skills & Competencies - mirrors the Crew settings profile
                design: chips -> input + `+` -> suggested skills. */}
            {/* Key Skills & Competencies */}
<div className="space-y-3">
  <div className="flex items-center justify-between">
    <Label className="text-sm font-bold text-zinc-700 uppercase tracking-tight">
      Key Skills & Competencies
    </Label>
  </div>

  {/* Selected key skills: standard and custom */}
  {((formData.keySkills || []).length > 0 ||
    (formData.customKeySkills || []).length > 0) && (
    <div className="flex flex-wrap gap-2 mb-3">
      {/* Standard selected skills */}
      {(formData.keySkills || []).map((skillId: string) => {
        const skillObj = (skills["Key Skills"] || []).find(
          (skill: any) => skill.id === skillId,
        );

        if (!skillObj) return null;

        return (
          <div
            key={`standard-key-skill-${skillId}`}
            className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
          >
            <span className="font-medium text-zinc-900">
              {skillObj.name}
            </span>

            <span className="mx-2 w-px h-3.5 bg-zinc-200" />

            <button
              type="button"
              onClick={() => toggleArrayField("keySkills", skillId)}
              className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              aria-label={`Remove ${skillObj.name}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}

      {/* Custom selected skills */}
      {(formData.customKeySkills || []).map(
        (customSkill: string, index: number) => (
          <div
            key={`custom-key-skill-${customSkill}-${index}`}
            className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
          >
            <span className="font-medium text-zinc-900">
              {customSkill}
            </span>

            <span className="mx-2 w-px h-3.5 bg-zinc-200" />

            <button
              type="button"
              onClick={() => {
                const updatedSkills = (
                  formData.customKeySkills || []
                ).filter((skill: string) => skill !== customSkill);

                updateField("customKeySkills", updatedSkills);
              }}
              className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
              aria-label={`Remove ${customSkill}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ),
      )}
    </div>
  )}

  {/* Key skills checkbox grid */}
  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
    {(skills["Key Skills"] || [])
      .filter((skill: any) => !skill.is_custom)
      .map((skill: any) => {
        const isChecked = formData.keySkills?.includes(skill.id);

        return (
          <label
            key={skill.id}
            htmlFor={`key-skill-${skill.id}`}
            className={`flex items-center text-xs space-x-2 p-2 border rounded-xl cursor-pointer transition-colors ${
              isChecked
                ? "bg-purple-50 border-[#9333EA]/30"
                : "hover:bg-slate-50 border-zinc-100"
            }`}
          >
            <Checkbox
              id={`key-skill-${skill.id}`}
              checked={isChecked}
              onCheckedChange={() =>
                toggleArrayField("keySkills", skill.id)
              }
              className="data-[state=checked]:bg-[#9333EA]"
            />

            <span className="font-medium text-zinc-700">
              {skill.name}
            </span>
          </label>
        );
      })}
  </div>

  {/* Add custom key skill */}
  {(skills["Key Skills"] || []).some(
    (skill: any) => skill.is_custom,
  ) && (
    <CustomTagInput
      values={formData.customKeySkills ?? []}
      onChange={(values) =>
        updateField("customKeySkills", values)
      }
      placeholder="Add other..."
    />
  )}
</div>

            {/* Other Talents */}
            <div className="space-y-2 pt-2">
              <Label className="text-sm font-bold text-zinc-700 uppercase tracking-tight">
                Additional Notes / Abilities
              </Label>
              <DebouncedTextarea
                placeholder="Any other unique skills or certifications..."
                value={formData.otherSpecialTalents}
                onChange={(val) => updateField("otherSpecialTalents", val)}
                className="rounded-xl border-zinc-200"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* EXPERIENCE & TRAINING */}
        <AccordionItem
          value="experience"
          className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-emerald-500 overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-emerald-600" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Experience & Training
                </span>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6 space-y-6">
            <div className="p-4 bg-emerald-50 border-l-4 border-l-[#10B981] rounded">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#10B981] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Professional Experience</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Specify the required experience level, training background, and past work history.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Experience Level</Label>
                <Select
                  value={formData.experienceLevel}
                  onValueChange={(v) => updateField("experienceLevel", v)}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select experience" />
                  </SelectTrigger>
                  <SelectContent>
                    {(experience["Experience Level"] || []).map((item: any) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Training / Education</Label>
                <Input
                  placeholder="e.g. FTII, NSD, Film School, or Not Required"
                  value={formData.trainingEducation}
                  onChange={(e) => updateField("trainingEducation", e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            {/* Previous Work Type */}
            <div className="space-y-3">
              <Label className="text-[13px] font-bold text-[#111827]">Previous Work Type</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(experience["Previous Work Type"] || experience["Work Type"] || []).map((item: any) => {
                  const isChecked = formData.previousWorkType?.includes(item.id);
                  return (
                    <label key={item.id} className={`flex items-center text-xs space-x-2 p-2 border rounded-xl cursor-pointer transition-colors ${isChecked ? "bg-emerald-50 border-[#10B981]/30" : "hover:bg-slate-50 border-zinc-100"}`}>
                      <Checkbox checked={isChecked} onCheckedChange={() => toggleArrayField("previousWorkType", item.id)} className="data-[state=checked]:bg-[#10B981]" />
                      <span className="font-medium text-zinc-700">{item.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* UNION & REPRESENTATION */}
        <AccordionItem
          value="union"
          className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-amber-500 overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-amber-600" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Union & Representation
                </span>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6 space-y-6">
            <div className="p-4 bg-amber-50 border-l-4 border-l-[#F59E0B] rounded">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Union Requirements</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Set union affiliation requirements, jurisdiction details, and representation preferences.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Union Affiliation</Label>
                <Input
                  id="unionAffiliation"
                  placeholder="e.g. SAG-AFTRA, CINTAA, etc."
                  value={formData.unionAffiliation || ""}
                  onChange={(e) =>
                    updateField("unionAffiliation", e.target.value)
                  }
                  className="rounded-xl h-11"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Union Jurisdiction</Label>
                <Input
                  placeholder="e.g. Mumbai, National"
                  value={formData.unionJurisdiction}
                  onChange={(e) => updateField("unionJurisdiction", e.target.value)}
                  className="rounded-xl"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 p-3 border border-zinc-100 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
              <Checkbox
                checked={formData.unionWaiver}
                onCheckedChange={(checked) => updateField("unionWaiver", !!checked)}
                className="data-[state=checked]:bg-[#F59E0B]"
              />
              <span className="text-sm font-bold text-zinc-700">Open to Non-Union Members</span>
            </label>
          </AccordionContent>
        </AccordionItem>
        {/* Moved here from the Basic Info tab - rendered inside the same
            Accordion so they share the other cards' chrome and behaviour. */}

      </Accordion>
    </div>
  );
}
