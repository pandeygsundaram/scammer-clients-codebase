"use client";

import { useMemo, useState } from "react";
import { Plus, X, Briefcase, ChevronDown } from "lucide-react";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import type {
  CastProfileFormData,
  EducationItem,
} from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { SkillSection } from "./SpecialSkills";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type ActingSkillItem = { name: string; experience: string };

interface SkillsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  userType?: string;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

export const INSTITUTION_TYPE = [
  { id: "film_institute", name: "Film / Acting Institute" },
  { id: "engineering", name: "Engineering / Technology" },
  { id: "medical", name: "Medical / Healthcare" },
  { id: "commerce", name: "Commerce / Business" },
  { id: "arts", name: "Arts / Humanities" },
  { id: "others", name: "Others" },
];

const EXPERIENCE_LEVEL_MAP = {
  entry_level: "Entry Level / Fresher",
  "0_1_years": "0–1 Years",
  "1_3_years": "1–3 Years",
  "3_5_years": "3–5 Years",
  "5_10_years": "Professional (5-10 years)",
  "10_plus_years": "10+ Years (Senior)",
  expert_master_level: "Expert / Master Level",
} as const;

// Small uppercase eyebrow label used inside the dashed "Add Education"
// sub-card to match the reference design.
function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-1.5">
      {children}
    </p>
  );
}

export function SkillsSection({
  formData,
  userType,
  onFormDataChange,
}: SkillsSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [educationType, setEducationType] = useState("film_institute");
  const [eduSchool, setEduSchool] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduDegree, setEduDegree] = useState("");

  const experiences = formData.experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };

  const actingLevel: ActingSkillItem[] = experiences?.acting_level ?? [];

  const handleExperienceChange = (field: string, value: string | number) => {
    onFormDataChange({
      experience: {
        ...experiences,
        [field]: value,
      },
    });
  };

  const handleBaseChange = (
    field: "workshop" | "certification",
    value: string,
  ) => {
    onFormDataChange({ [field]: value } as any);
  };

  const addEducation = () => {
    if (!eduSchool || !eduDegree) return;

    const newEducation: EducationItem = {
      institute_type: educationType,
      college: eduSchool,
      year: eduYear,
      qualification: eduDegree,
    };

    onFormDataChange({
      qualification: [...formData.qualification, newEducation],
    });

    setEduSchool("");
    setEduYear("");
    setEduDegree("");
    setEducationType("film_institute");
  };

  const removeEducation = async (index: number) => {
    const edu = formData.qualification[index];
    try {
      if (edu?.id) {
        const res: any = await api.delete(`/accounts/qualification/${edu.id}/`);
        if (res?.message) toast.success(res.message);
      }
      onFormDataChange({
        qualification: formData.qualification.filter((_, i) => i !== index),
      });
    } catch (error) {
      console.error("Failed to delete education:", error);
      toast.error("Failed to delete education");
    }
  };

  const experienceLevelOptions = Object.entries(EXPERIENCE_LEVEL_MAP).map(
    ([id, name]) => ({ id, name }),
  );

  // Completion semantics differ by user type:
  // - cast: years of experience > 0 (matches the `*` on the design's
  //   Years field — which is rendered here for cast).
  // - crew: the Years / Experience Level fields moved to
  //   CrewProfessionalExperienceSection, so this section only holds
  //   Education / Workshops / Certifications. Complete = at least one
  //   qualification or any free-text training content filled.
  const isCompleted = useMemo(() => {
    if (userType === "crew") {
      return (
        (formData.qualification?.length ?? 0) > 0 ||
        !!(formData as any).workshop?.trim?.() ||
        !!(formData as any).certification?.trim?.()
      );
    }
    return Number(experiences?.total_experience ?? 0) > 0;
  }, [
    userType,
    experiences?.total_experience,
    formData.qualification?.length,
    (formData as any).workshop,
    (formData as any).certification,
  ]);

  // Title also changes by user type — for crew the "Professional
  // Experience" half lives in its own section now.
  const sectionTitle =
    userType === "crew"
      ? "Education & Training"
      : "Professional Experience & Training";

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Briefcase className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            {sectionTitle}
          </h3>
          <StatusBadge completed={isCompleted} />
        </div>
        <ChevronDown
          className={cn(
            "w-5 h-5 text-zinc-400 transition-transform duration-200",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </button>

      {isOpen && (
        <>
          <Separator className="bg-zinc-100" />
          <div className="px-6 py-6 space-y-7">
            {/* Row 1 — Years of experience + experience level. Hidden
                for crew because CrewProfessionalExperienceSection now
                owns these two fields (same form-state keys). Showing
                them here too would duplicate the controls visually
                while editing the exact same `experience.*` keys. */}
            {userType !== "crew" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <TextField
                  label="Years of Professional Experience"
                  required
                  type="number"
                  placeholder="8"
                  value={experiences?.total_experience || ""}
                  onChange={(e) =>
                    handleExperienceChange(
                      "total_experience",
                      parseInt(e.target.value) || 0,
                    )
                  }
                />
                <SelectField
                  label="Experience Level"
                  options={experienceLevelOptions}
                  value={experiences?.experience_level}
                  onValueChange={(value) =>
                    handleExperienceChange("experience_level", value)
                  }
                  placeholder="Select experience level"
                />
              </div>
            )}

            {/* Acting Techniques & Skills — chip selector with suggestions
                (cast only; reuses the existing SkillSection picker). */}
            {userType !== "crew" && (
              <SkillSection
                title="Acting Techniques & Skills"
                placeholder="e.g., Meisner Technique, Improvisation, Cold Reading..."
                suggestions={[
                  "Improvisation",
                  "Mimicry",
                  "Action Sequences",
                  "Comedy Timing",
                  "Emotional Recall",
                  "Cold Reading",
                ]}
                hideLevel
                items={actingLevel}
                onAddItem={(item) => {
                  const exists = actingLevel.some(
                    (s) => s.name.toLowerCase() === item.name.toLowerCase(),
                  );
                  if (exists) return;
                  onFormDataChange({
                    experience: {
                      ...experiences,
                      acting_level: [
                        ...actingLevel,
                        { name: item.name, experience: item.experience },
                      ],
                    },
                  });
                }}
                onRemoveItem={(name) => {
                  onFormDataChange({
                    experience: {
                      ...experiences,
                      acting_level: actingLevel.filter((s) => s.name !== name),
                    },
                  });
                }}
              />
            )}

            {/* Already-added education list */}
            {formData.qualification.length > 0 && (
              <div className="space-y-3">
                <label className="text-zinc-500 text-xs font-bold uppercase tracking-widest px-1">
                  Academic Background
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  {formData.qualification.map((edu, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm hover:border-[#007FFF]/30 hover:shadow-md transition-all duration-300 group"
                    >
                      <div className="space-y-1">
                        <p className="font-bold text-zinc-900 group-hover:text-[#007FFF] transition-colors">
                          {edu.qualification}
                        </p>
                        <p className="text-xs font-medium text-zinc-500 flex items-center gap-1.5">
                          <span className="truncate max-w-37.5">
                            {edu.college}
                          </span>
                          {edu.year && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-zinc-300" />
                              <span>Class of {edu.year}</span>
                            </>
                          )}
                        </p>
                        <span className="inline-flex mt-2 items-center px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#007FFF]/5 text-[#007FFF] border border-[#007FFF]/10 uppercase tracking-tight">
                          {INSTITUTION_TYPE.find(
                            (t) => t.id === edu.institute_type,
                          )?.name ??
                            edu.institute_type?.replace(/_/g, " ")}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEducation(idx)}
                        className="text-zinc-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add Education / Qualification — dashed sub-card */}
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 p-5">
              <h4 className="text-sm font-bold text-zinc-900 mb-4">
                Add Education / Qualification
              </h4>

              <div className="space-y-4">
                <div>
                  <FieldLabel>Type</FieldLabel>
                  <SelectField
                    options={INSTITUTION_TYPE}
                    value={educationType}
                    onValueChange={setEducationType}
                    placeholder="Select type"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <FieldLabel>Institute Name</FieldLabel>
                    <TextField
                      placeholder="e.g., FTII, NSD"
                      value={eduSchool}
                      onChange={(e) => setEduSchool(e.target.value)}
                    />
                  </div>
                  <div>
                    <FieldLabel>Year</FieldLabel>
                    <TextField
                      type="number"
                      placeholder="2015"
                      value={eduYear}
                      onChange={(e) => setEduYear(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <FieldLabel>Degree / Qualification</FieldLabel>
                  <TextField
                    placeholder="e.g., Diploma in Acting"
                    value={eduDegree}
                    onChange={(e) => setEduDegree(e.target.value)}
                  />
                </div>

                <Button
                  type="button"
                  onClick={addEducation}
                  disabled={!eduSchool || !eduDegree}
                  className="w-full h-11 bg-[#007FFF] hover:bg-[#0066CC] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Education</span>
                </Button>
              </div>
            </div>

            <TextareaField
              label="Workshops & Additional Training"
              placeholder="List any acting workshops, masterclasses, or specialized training programs you've attended..."
              value={(formData as any).workshop ?? ""}
              onChange={(e) => handleBaseChange("workshop", e.target.value)}
            />

            {/* BE stores this at `certification.certification`; the
                transformer wraps the value as
                `certification[certification]=<value>` on send. */}
            <TextareaField
              label="Certifications & Awards"
              placeholder="List any acting certifications or industry awards you've received..."
              value={(formData as any).certification ?? ""}
              onChange={(e) =>
                handleBaseChange("certification", e.target.value)
              }
            />
          </div>
        </>
      )}
    </Card>
  );
}
