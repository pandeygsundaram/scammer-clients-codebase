"use client";

import { useState } from "react";
import {
  Label,
} from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  FileText,
  Info,
  Zap,
  Briefcase,
  Shield,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

// Component: Crew Details
export default function CrewDetails({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const [skillInput, setSkillInput] = useState("");

  const SUGGESTED_SKILLS = [
    "Steadicam",
    "Underwater Filming",
    "High Speed",
    "360 Video",
    "Virtual Production",
    "Color Grading",
  ];

  const handleAddSkill = (skill: string) => {
    const trimmedSkill = skill.trim();
    if (!trimmedSkill) return;
    if (!formData.keySkills?.includes(trimmedSkill)) {
      toggleArrayField("keySkills", trimmedSkill);
    }
    setSkillInput("");
  };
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
  });

  // Helper functions
  const areAllSelected = (fieldName: string, items: any[]): boolean => {
    const fieldValue = (formData[fieldName] as string[]) || [];
    return items.length > 0 && items.every((item) => fieldValue.includes(item.id));
  };

  const handleSelectAll = (fieldName: string, items: any[], selectAll: boolean) => {
    updateField(fieldName, selectAll ? items.map((item) => item.id) : []);
  };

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
        defaultValue={["skills", "experience", "union"]}
        className="space-y-6 mb-6"
      >
        {/* SKILLS & ABILITIES */}
        <AccordionItem
          value="skills"
          className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
        >
          <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-purple-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    Skills & Abilities
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Technical proficiencies and specialized talents
                  </p>
                </div>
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {(skills["Languages"] || []).map((lang: any) => {
                  const isChecked = formData.languageFluency?.includes(lang.id);
                  return (
                    <label key={lang.id} className={`flex items-center text-xs space-x-2 p-2 border rounded-xl cursor-pointer transition-colors ${isChecked ? "bg-purple-50 border-[#9333EA]/30" : "hover:bg-slate-50 border-zinc-100"}`}>
                      <Checkbox checked={isChecked} onCheckedChange={() => toggleArrayField("languageFluency", lang.id)} className="data-[state=checked]:bg-[#9333EA]" />
                      <span className="font-medium text-zinc-700">{lang.name}</span>
                    </label>
                  );
                })}
              </div>
              {/* {formData.languageFluency?.some((id: string) => 
                (skills["Languages"] || []).find((l: any) => l.id === id)?.is_custom
              ) && (
                <div className="mt-4">
                  <Label className="text-[14px] font-semibold text-slate-800 mb-2 block">
                    Specify Other Language
                  </Label>
                  <Input
                    type="text"
                    placeholder="Enter custom language"
                    value={formData.customLanguages?.[0] || ""}
                    onChange={(e) => updateField("customLanguages", [e.target.value])}
                  />
                </div>
              )} */}
            </div>

            {/* Key Skills & Competencies */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm font-bold text-zinc-700 uppercase tracking-tight">
                  Key Skills & Competencies
                </Label>
                
                {/* Selected Skills Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.keySkills?.map((skill: string) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="pl-3 pr-1 py-1.5 bg-white border-zinc-200 text-zinc-900 rounded-full flex items-center gap-1.5 shadow-sm"
                    >
                      {skill}
                      <button
                        onClick={() => toggleArrayField("keySkills", skill)}
                        className="hover:bg-zinc-100 rounded-full p-0.5"
                      >
                        <X className="w-3.5 h-3.5 text-zinc-400" />
                      </button>
                    </Badge>
                  ))}
                </div>

                {/* Skill Input */}
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g., Steadicam, Underwater, High Speed, Virtual Production..."
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddSkill(skillInput)}
                    className="rounded-xl border-zinc-200"
                  />
                  <Button
                    onClick={() => handleAddSkill(skillInput)}
                    className="shrink-0 w-11 h-11 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 shadow-sm"
                  >
                    <Plus className="w-5 h-5 text-zinc-400" />
                  </Button>
                </div>
              </div>

              {/* Suggested Skills */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Suggested Skills:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_SKILLS.filter(s => !formData.keySkills?.includes(s)).map((skill) => (
                    <button
                      key={skill}
                      onClick={() => handleAddSkill(skill)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-zinc-200 rounded-full text-[12px] font-medium text-zinc-600 hover:bg-zinc-50 transition-colors shadow-sm"
                    >
                      <Plus className="w-3 h-3 text-zinc-400" />
                      {skill}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Other Talents */}
            <div className="space-y-2 pt-2">
              <Label className="text-sm font-bold text-zinc-700 uppercase tracking-tight">
                Additional Notes / Abilities
              </Label>
              <Textarea
                placeholder="Any other unique skills or certifications..."
                value={formData.otherSpecialTalents}
                onChange={(e) => updateField("otherSpecialTalents", e.target.value)}
                className="rounded-xl border-zinc-200"
              />
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* EXPERIENCE & TRAINING */}
        <AccordionItem
          value="experience"
          className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
        >
          <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                  <Briefcase className="w-5 h-5 text-emerald-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    Experience & Training
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Professional background and educational history
                  </p>
                </div>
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
                {(experience["Work Type"] || []).map((item: any) => {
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
          className="border border-zinc-300 rounded-xl shadow-sm overflow-hidden bg-white transition-all"
        >
          <AccordionTrigger className="hover:no-underline px-5 py-4 bg-zinc-50/50 border-b border-zinc-200">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-amber-600" />
                </div>
                <div className="text-left">
                  <span className="text-base font-bold text-slate-900 block">
                    Union & Representation
                  </span>
                  <p className="text-[11px] text-zinc-500 font-normal">
                    Affiliations and jurisdictional requirements
                  </p>
                </div>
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
                <Select
                  value={formData.unionAffiliation}
                  onValueChange={(v) => updateField("unionAffiliation", v)}
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select union status" />
                  </SelectTrigger>
                  <SelectContent>
                    {(experience["Union Affiliation"] || []).map((item: any) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                checked={formData.openToNonUnion}
                onCheckedChange={(checked) => updateField("openToNonUnion", !!checked)}
                className="data-[state=checked]:bg-[#F59E0B]"
              />
              <span className="text-sm font-bold text-zinc-700">Open to Non-Union Members</span>
            </label>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
