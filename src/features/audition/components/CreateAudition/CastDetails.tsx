"use client";

// import { Shield } from "lucide-react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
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
// import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Separator } from "@/components/ui/separator";
// import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  // Video,
  // Calendar,
  // MapPin,
  // DollarSign,
  Shield,
  Info,
  // Plus,
  // Trash2,
  // Edit,
  // Copy,
  // Send,
  // Save,
  // Film,
  AlertCircle,
  // CheckCircle2,
  // Clock,
  // Camera,
  // Clapperboard,
  Star,
  // Award,
  // Heart,
  Zap,
  // CheckSquare,
  // Square,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Component: Cast Details
export default function CastDetails({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  // Queries
  const { data: content = {} } = useQuery({
    queryKey: ["audition-content"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-content/");
      const groupedContent: Record<string, any[]> = {};
      data.forEach((item: any) => {
        groupedContent[item.category] = item.content;
      });
      return groupedContent;
    },
  });

  const { data: attr = {} } = useQuery({
    queryKey: ["audition-attributes"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-attributes/");
      const groupedAttr: Record<string, any[]> = {};
      data.forEach((item: any) => {
        groupedAttr[item.category] = item.attributes;
      });
      return groupedAttr;
    },
  });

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

  // Helper function to check if all items in a field are selected
  const areAllSelected = (fieldName: string, items: any[]): boolean => {
    const fieldValue = (formData[fieldName] as string[]) || [];
    return (
      items.length > 0 && items.every((item) => fieldValue.includes(item.id))
    );
  };

  // Helper function to select/deselect all items in a field
  const handleSelectAll = (
    fieldName: string,
    items: any[],
    selectAll: boolean,
  ) => {
    updateField(fieldName, selectAll ? items.map((item) => item.id) : []);
  };

  const selectedExperienceName = (experience["Experience Level"] || []).find(
    (level) => level.id === formData.experienceLevel,
  )?.name;

  const selectedIntimacyName = (content["Intimacy Level"] || []).find(
    (level) => level.id === formData.intimacyLevel,
  )?.name;

  const selectedNudityName = (content["Nudity Level"] || []).find(
    (level) => level.id === formData.nudityLevel,
  )?.name;

  return (
    <div className="space-y-4">
      <div className="p-4 bg-slate-50 border-l-4 border-l-slate-600 rounded">
        <div className="flex gap-2">
          <FileText className="w-5 h-5 text-slate-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Detailed Role Specifications
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Complete these sections to specify physical attributes, skills,
              experience, union requirements, and scene content details
            </p>
          </div>
        </div>
      </div>

      <Accordion
        type="multiple"
        defaultValue={["physical", "skills", "experience"]}
        className="space-y-4 mb-6"
      >
        <AccordionItem
          value="physical"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#0891B2] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#0891B2]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Physical Attributes
                </span>
              </div>

              {/* Right side badges (optional, purely visual) */}
              <div className="flex gap-2 hidden sm:flex">
                {formData.ethnicity?.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-[#0891B2]/10 text-[#0891B2] hover:bg-[#0891B2]/20 border-cyan-200"
                  >
                    {formData.ethnicity.length} Ethnicities
                  </Badge>
                )}

                {formData.build?.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-[#0891B2]/10 text-[#0891B2] hover:bg-[#0891B2]/20 border-cyan-200"
                  >
                    {formData.build.length} Builds
                  </Badge>
                )}

                {(formData.heightMin || formData.heightMax) && (
                  <Badge
                    variant="outline"
                    className="text-slate-600 border-slate-300"
                  >
                    Height Set
                  </Badge>
                )}
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="p-4 pt-6">
            {/* 🔽 YOUR EXISTING CODE – UNCHANGED 🔽 */}
            <div>
              <div className="p-4 bg-cyan-50 border-l-4 border-l-cyan-600 rounded mb-6">
                <div className="flex gap-2">
                  <Star className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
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
                        onChange={(e) =>
                          updateField("heightMin", e.target.value)
                        }
                      />
                      <Input
                        placeholder="Max (ft)"
                        value={formData.heightMax}
                        onChange={(e) =>
                          updateField("heightMax", e.target.value)
                        }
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
                      onChange={(e) =>
                        updateField("weightRequirement", e.target.value)
                      }
                      className="mt-2"
                    />
                  </div>
                </div>

                {/* Body Type / Build */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Body Type / Build</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const bodyTypes = attr["Body Type"] || [];
                        const allSelected = areAllSelected("build", bodyTypes);
                        handleSelectAll("build", bodyTypes, !allSelected);
                      }}
                    >
                      {areAllSelected("build", attr["Body Type"] || []) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {(attr["Body Type"] || []).map((item) => {
                      const isChecked = formData.build?.includes(item.id);

                      return (
                        <label
                          key={item.id}
                          htmlFor={`build-${item.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`build-${item.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("build", item.id)
                            }
                          />

                          <span>{item.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Skin Tone */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Skin Tone / Complexion</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const skinTones = attr["Skin Tone"] || [];
                        const allSelected = areAllSelected(
                          "skinTone",
                          skinTones,
                        );
                        handleSelectAll("skinTone", skinTones, !allSelected);
                      }}
                    >
                      {areAllSelected("skinTone", attr["Skin Tone"] || []) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>
                  <div className="grid text-xs grid-cols-5 gap-2">
                    {(attr["Skin Tone"] || []).map((item) => {
                      const isChecked = formData.skinTone?.includes(item.id);

                      return (
                        <label
                          key={item.id}
                          htmlFor={`skin-${item.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`skin-${item.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("skinTone", item.id)
                            }
                          />

                          <span>{item.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Ethnicity */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Ethnicity / Look</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const ethnicities = attr["Ethnicity / Origin"] || [];
                        const allSelected = areAllSelected(
                          "ethnicity",
                          ethnicities,
                        );
                        handleSelectAll("ethnicity", ethnicities, !allSelected);
                      }}
                    >
                      {areAllSelected(
                        "ethnicity",
                        attr["Ethnicity / Origin"] || [],
                      ) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(attr["Ethnicity / Origin"] || []).map((option) => {
                      const isChecked = formData.ethnicity?.includes(option.id);

                      return (
                        <label
                          key={option.id}
                          htmlFor={`ethnicity-${option.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`ethnicity-${option.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("ethnicity", option.id)
                            }
                          />

                          <span>{option.name}</span>
                        </label>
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
                      <SelectTrigger>
                        <SelectValue placeholder="Select hair type" />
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
                      <SelectTrigger>
                        <SelectValue placeholder="Select facial hair" />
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
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Skills & Abilities */}
        {skills && (
          <AccordionItem
            value="skills"
            className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#9333EA] overflow-hidden bg-white"
          >
            <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
              <div className="flex flex-1 items-center justify-between mr-4">
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#9333EA]" />
                  <span className="text-base font-semibold text-slate-800 text-[20px]">
                    Skills & Abilities
                  </span>
                </div>

                {/* Right side badges (purely visual, no logic touched) */}
                <div className="flex gap-2 hidden sm:flex">
                  {formData.languageFluency?.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="bg-[#9333EA]/10 text-[#9333EA] hover:bg-[#9333EA]/20 border-purple-200"
                    >
                      {formData.languageFluency.length} Languages
                    </Badge>
                  )}

                  {(formData.actingSkills?.length || 0) +
                    (formData.physicalSkills?.length || 0) >
                    0 && (
                    <Badge
                      variant="secondary"
                      className="bg-[#9333EA]/10 text-[#9333EA] hover:bg-[#9333EA]/20 border-purple-200"
                    >
                      {(formData.actingSkills?.length || 0) +
                        (formData.physicalSkills?.length || 0)}{" "}
                      Skills
                    </Badge>
                  )}
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="p-4 pt-6">
              {/* 🔽 YOUR EXISTING CONTENT – COMPLETELY UNCHANGED 🔽 */}
              <div>
                <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#9333EA] rounded mb-6">
                  <div className="flex gap-2">
                    <Info className="w-5 h-5 text-[#9333EA] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm">
                        Skills & Abilities
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Specify the skills, languages, and special talents
                        needed
                      </p>
                    </div>
                  </div>
                </div>
                <h3 className="font-semibold mb-3">Skills & Abilities</h3>

                <div className="mb-4">
                  {/* Language Fluency */}
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Language Fluency</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const languages = skills["Languages"] || [];
                        const allSelected = areAllSelected(
                          "languageFluency",
                          languages,
                        );
                        handleSelectAll(
                          "languageFluency",
                          languages,
                          !allSelected,
                        );
                      }}
                    >
                      {areAllSelected(
                        "languageFluency",
                        skills["Languages"] || [],
                      ) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {(skills["Languages"] || []).map((lang) => {
                      const isChecked = formData.languageFluency?.includes(
                        lang.id,
                      );

                      return (
                        <label
                          key={lang.id}
                          htmlFor={`lang-${lang.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`lang-${lang.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("languageFluency", lang.id)
                            }
                          />

                          <span>{lang.name}</span>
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

                {/* Acting Skills */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">
                      Acting Skills / Techniques
                    </Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const actingSkillsItems =
                          skills["Acting Skills/Techniques"] || [];
                        const allSelected = areAllSelected(
                          "actingSkills",
                          actingSkillsItems,
                        );
                        handleSelectAll(
                          "actingSkills",
                          actingSkillsItems,
                          !allSelected,
                        );
                      }}
                    >
                      {areAllSelected(
                        "actingSkills",
                        skills["Acting Skills/Techniques"] || [],
                      ) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {(skills["Acting Skills/Techniques"] || []).map((skill) => {
                      const isChecked = formData.actingSkills?.includes(
                        skill.id,
                      );

                      return (
                        <label
                          key={skill.id}
                          htmlFor={`acting-${skill.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`acting-${skill.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("actingSkills", skill.id)
                            }
                          />

                          <span>{skill.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Physical Skills */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Physical Skills</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const physicalSkillsItems =
                          skills["Physical Skills"] || [];
                        const allSelected = areAllSelected(
                          "physicalSkills",
                          physicalSkillsItems,
                        );
                        handleSelectAll(
                          "physicalSkills",
                          physicalSkillsItems,
                          !allSelected,
                        );
                      }}
                    >
                      {areAllSelected(
                        "physicalSkills",
                        skills["Physical Skills"] || [],
                      ) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {(skills["Physical Skills"] || []).map((skill) => {
                      const isChecked = formData.physicalSkills?.includes(
                        skill.id,
                      );

                      return (
                        <label
                          key={skill.id}
                          htmlFor={`physical-${skill.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`physical-${skill.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("physicalSkills", skill.id)
                            }
                          />

                          <span>{skill.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Musical Skills */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-sm">Music / Performance</Label>
                    {/* 
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs"
                      onClick={() => {
                        const musicalSkillsItems =
                          skills["Music / Performance"] || [];
                        const allSelected = areAllSelected(
                          "musicalSkills",
                          musicalSkillsItems,
                        );
                        handleSelectAll(
                          "musicalSkills",
                          musicalSkillsItems,
                          !allSelected,
                        );
                      }}
                    >
                      {areAllSelected(
                        "musicalSkills",
                        skills["Music / Performance"] || [],
                      ) ? (
                        <>
                          <CheckSquare className="w-3 h-3 mr-1" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <Square className="w-3 h-3 mr-1" />
                          Select All
                        </>
                      )}
                    </Button>
                    */}
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {(skills["Music / Performance"] || []).map((skill) => {
                      const isChecked = formData.musicalSkills?.includes(
                        skill.id,
                      );

                      return (
                        <label
                          key={skill.id}
                          htmlFor={`music-${skill.id}`}
                          className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                        >
                          <Checkbox
                            id={`music-${skill.id}`}
                            checked={isChecked}
                            onCheckedChange={() =>
                              toggleArrayField("musicalSkills", skill.id)
                            }
                          />

                          <span>{skill.name}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Other Special Talents */}
                <div className="mb-4">
                  <Label htmlFor="otherTalents" className="text-sm">
                    Other Special Talents / Abilities
                  </Label>
                  <Textarea
                    id="otherTalents"
                    placeholder="Any unique skills or talents that would be valuable for this role..."
                    rows={2}
                    value={formData.otherTalents}
                    onChange={(e) =>
                      updateField("otherTalents", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Experience & Training */}
        <AccordionItem
          value="experience"
          className="border rounded-lg px-0 shadow-sm border-b-6 border-b-[#059669] bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#059669]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Experience & Training
                </span>
              </div>

              {/* Right side badges (purely visual, no logic touched) */}
              <div className="flex gap-2 hidden sm:flex">
                {formData.experienceLevel &&
                  formData.experienceLevel !== "All Levels" && (
                    <Badge
                      variant="secondary"
                      className="bg-[#059669]/10 text-[#059669] hover:bg-[#059669]/20 border-emerald-200"
                    >
                      {selectedExperienceName}
                    </Badge>
                  )}

                {formData.previousWorkType?.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="bg-[#059669]/10 text-[#059669] hover:bg-[#059669]/20 border-emerald-200"
                  >
                    {formData.previousWorkType.length} Work Types
                  </Badge>
                )}
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="p-4 pt-6">
            <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#059669] rounded mb-6">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#059669] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">
                    Professional Experience
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Specify the required experience level, training background,
                    and past work history
                  </p>
                </div>
              </div>
            </div>
            {/* 🔽 YOUR EXISTING CONTENT – COMPLETELY UNCHANGED 🔽 */}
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

                <div>
                  <Label htmlFor="trainingRequired" className="text-sm">Training / Education</Label>
                  <Input
                    id="trainingRequired"
                    placeholder="e.g., FTII, NSD, Drama school, or not required"
                    value={formData.trainingRequired || ""}
                    onChange={(e) => updateField('trainingRequired', e.target.value)}
                    className="mt-2"
                  />
                </div>
              </div>

              {/* Previous Work Type */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-sm">Previous Work Type</Label>
                  {/* 
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => {
                      const workTypes = experience["Previous Work Type"] || [];
                      const allSelected = areAllSelected(
                        "previousWorkType",
                        workTypes,
                      );
                      handleSelectAll(
                        "previousWorkType",
                        workTypes,
                        !allSelected,
                      );
                    }}
                  >
                    {areAllSelected(
                      "previousWorkType",
                      experience["Previous Work Type"] || [],
                    ) ? (
                      <>
                        <CheckSquare className="w-3 h-3 mr-1" />
                        Deselect All
                      </>
                    ) : (
                      <>
                        <Square className="w-3 h-3 mr-1" />
                        Select All
                      </>
                    )}
                  </Button>
                  */}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {(experience["Previous Work Type"] || []).map((type) => {
                    const isChecked = formData.previousWorkType?.includes(
                      type.id,
                    );

                    return (
                      <label
                        key={type.id}
                        htmlFor={`worktype-${type.id}`}
                        className={`
          flex items-center text-xs space-x-2 p-2 border rounded 
          cursor-pointer transition-colors
          ${isChecked ? "bg-blue-50 border-blue-400" : "hover:bg-slate-50"}
        `}
                      >
                        <Checkbox
                          id={`worktype-${type.id}`}
                          checked={isChecked}
                          onCheckedChange={() =>
                            toggleArrayField("previousWorkType", type.id)
                          }
                        />

                        <span>{type.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="union"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#D97706] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#D97706]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Union & Representation
                </span>
              </div>

              <div className="flex gap-2 hidden sm:flex">
                {formData.unionAffiliation &&
                  formData.unionAffiliation !== "Non-Union" && (
                    <Badge
                      variant="secondary"
                      className="bg-[#D97706]/10 text-[#D97706] hover:bg-[#D97706]/20 border-amber-200"
                    >
                      {formData.unionAffiliation}
                    </Badge>
                  )}
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#D97706] rounded mb-6">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#D97706] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Union Requirements</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Set union affiliation requirements, jurisdiction details,
                    and representation preferences
                  </p>
                </div>
              </div>
            </div>

            {/* Inputs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="unionAffiliation">Union Affiliation</Label>

                <Input
                  id="unionAffiliation"
                  className="mt-2"
                  placeholder="Enter your union (e.g. SAG-AFTRA, CINTAA, FWICE)"
                  value={formData.unionAffiliation || ""}
                  onChange={(e) =>
                    updateField("unionAffiliation", e.target.value)
                  }
                />
              </div>

              <div>
                <Label htmlFor="unionJurisdiction" className="">
                  Union Jurisdiction
                </Label>
                <Input
                  id="unionJurisdiction"
                  placeholder="e.g., Mumbai, National"
                  value={formData.unionJurisdiction}
                  onChange={(e) =>
                    updateField("unionJurisdiction", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            {/* Checkbox */}
            <div className="mt-4">
              <label
                htmlFor="unionWaiver"
                className={`
      flex items-center space-x-2 p-3 rounded border cursor-pointer
      transition-all duration-150 text-sm font-medium
      ${
        formData.unionWaiver
          ? "bg-blue-50 border-blue-400"
          : "border-slate-200 hover:bg-slate-50"
      }
    `}
              >
                <Checkbox
                  id="unionWaiver"
                  checked={formData.unionWaiver}
                  onCheckedChange={(checked) =>
                    updateField("unionWaiver", !!checked)
                  }
                />

                <span>Open to Non-Union Members</span>
              </label>
            </div>
          </AccordionContent>
        </AccordionItem>

        <AccordionItem
          value="sceneContent"
          className="border rounded-lg px-0 shadow-sm border-b-[6px] border-b-[#E11D48] overflow-hidden bg-white"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[#E11D48]" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Scene Content & Requirements
                </span>
              </div>
              {/* Right side summary when collapsed */}
              <div className="flex gap-2 hidden sm:flex">
                <div className="flex gap-2 hidden sm:flex">
                  {selectedIntimacyName && (
                    <Badge
                      variant="secondary"
                      className="bg-[#E11D48]/10 text-[#E11D48] hover:bg-[#E11D48]/20 border-red-200"
                    >
                      {"Intimacy"}
                    </Badge>
                  )}

                  {selectedNudityName && (
                    <Badge
                      variant="secondary"
                      className="bg-[#E11D48]/10 text-[#E11D48] hover:bg-[#E11D48]/20 border-red-200"
                    >
                      {"Nudity"}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="p-4 pt-6">
            {/* Informational Note */}
            <div className="p-4 bg-[#F5F6FA] border-l-4 border-l-[#E11D48] rounded mb-6">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#E11D48] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-sm">Scene Disclosures</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Flag sensitive content such as intimacy, nudity, stunts, or
                    other special requirements
                  </p>
                </div>
              </div>
            </div>

            {/* Selects */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="intimacyLevel" className="text-sm">
                  Intimacy Level
                </Label>
                <Select
                  value={formData.intimacyLevel}
                  onValueChange={(v) => updateField("intimacyLevel", v)}
                >
                  <SelectTrigger id="intimacyLevel" className="mt-2">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {(content["Intimacy Level"] || []).map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="nudityLevel" className="text-sm">
                  Nudity Level
                </Label>
                <Select
                  value={formData.nudityLevel}
                  onValueChange={(v) => updateField("nudityLevel", v)}
                >
                  <SelectTrigger id="nudityLevel" className="mt-2">
                    <SelectValue placeholder="Select level" />
                  </SelectTrigger>
                  <SelectContent>
                    {(content["Nudity Level"] || []).map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Checkboxes */}
            <div className="grid grid-cols-2 gap-3">
              {/* Intimacy Coordinator */}
              <label
                htmlFor="intimacyCoordinator"
                className={`
      flex items-center space-x-2 p-3 border rounded cursor-pointer
      transition-all duration-150 text-sm font-medium
      ${
        formData.intimacyCoordinator
          ? "bg-blue-50 border-blue-400"
          : "border-slate-200 hover:bg-slate-50"
      }
    `}
              >
                <Checkbox
                  id="intimacyCoordinator"
                  checked={formData.intimacyCoordinator}
                  onCheckedChange={(checked) =>
                    updateField("intimacyCoordinator", !!checked)
                  }
                />
                <span>Intimacy Coordinator on Set</span>
              </label>

              {/* Special Effects / VFX */}
              <label
                htmlFor="specialEffects"
                className={`
      flex items-center space-x-2 p-3 border rounded cursor-pointer
      transition-all duration-150 text-sm font-medium
      ${
        formData.specialEffects
          ? "bg-blue-50 border-blue-400"
          : "border-slate-200 hover:bg-slate-50"
      }
    `}
              >
                <Checkbox
                  id="specialEffects"
                  checked={formData.specialEffects}
                  onCheckedChange={(checked) =>
                    updateField("specialEffects", !!checked)
                  }
                />
                <span>Special Effects / VFX</span>
              </label>
            </div>

            {/* Textarea */}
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
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

