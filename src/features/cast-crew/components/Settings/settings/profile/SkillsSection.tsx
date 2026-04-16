"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { Button } from "@/components/ui/button";
import type {
  CastProfileFormData,
  EducationItem,
} from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { Separator } from "@/components/ui/separator";
import { SkillSection } from "./SpecialSkills";
import { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";
import { api } from "@/lib/api/client";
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
  { id: "film_institute", name: "Film/Acting Institute" },
  { id: "engineering", name: "Engineering/Technology" },
  { id: "medical", name: "Medical/Healthcare" },
  { id: "commerce", name: "Commerce/Business" },
  { id: "arts", name: "Arts/Humanities" },
  { id: "others", name: "Others" },
];

export function SkillsSection({
  formData,
  userType,
  onFormDataChange,
}: SkillsSectionProps) {
  const [newSkill, setNewSkill] = useState("");
  const [educationType, setEducationType] = useState("film");
  const [eduSchool, setEduSchool] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduDegree, setEduDegree] = useState("");
  const [newActingSkill, setNewActingSkill] = useState("");
  const [newActingExperience, setNewActingExperience] = useState<
    "Basic" | "Intermediate" | "Experienced"
  >("Experienced");

  const experiences = formData.experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };
  // console.log("USER TYPE", formData);

  const actingLevel: ActingSkillItem[] = experiences?.acting_level ?? [];

  // const handleExperienceChange = (field: string, value: string | number) => {
  //   onFormDataChange({
  //     cast_experiences: {
  //       ...formData.cast_experiences,
  //       acting_level: actingLevel,
  //       [field]: value,
  //     } as CastExperienceLevel,
  //   });
  // };

  const handleExperienceChange = (field: string, value: string | number) => {
    onFormDataChange({
      experience: {
        ...experiences,
        [field]: value,
      },
    });
  };

  // const removeSkill = (skillName: string) => {
  //   const nextActingLevel = actingLevel.filter(
  //     (s: ActingSkillItem) => s.name !== skillName,
  //   );

  //   if (userType === "cast") {
  //     onFormDataChange({
  //       cast_experiences: {
  //         ...(experiences as CastExperienceLevel),
  //         acting_level: nextActingLevel,
  //       },
  //     });
  //   }
  // };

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
    setEducationType("film");
  };

  const removeEducation = async (index: number) => {
    const edu = formData.qualification[index];
    let res;
    try {
      if (edu?.id) {
        res = await api.delete(`/accounts/qualification/${edu.id}/`);
      }
      toast.success(res.message);
      onFormDataChange({
        qualification: formData.qualification.filter((_, i) => i !== index),
      });
    } catch (error) {
      console.error("Failed to delete education:", error);
    }
  };

  const EXPERIENCE_LEVEL = {
    entry_level: "Entry Level / Fresher",
    "0_1_years": "0–1 Years",
    "1_3_years": "1–3 Years",
    "3_5_years": "3–5 Years",
    "5_10_years": "5–10 Years",
    "10_plus_years": "10+ Years (Senior)",
    expert_master_level: "Expert / Master Level",
  } as const;

  const experienceLevelOptions = Object.entries(EXPERIENCE_LEVEL).map(
    ([id, name]) => ({
      id,
      name,
    }),
  );

  const addActingSkill = () => {
    if (!newActingSkill.trim()) return;

    const alreadyExists = actingLevel.some(
      (s: ActingSkillItem) =>
        s.name.toLowerCase() === newActingSkill.trim().toLowerCase(),
    );

    if (alreadyExists) return;

    onFormDataChange({
      experience: {
        ...experiences,
        acting_level: [
          ...actingLevel,
          {
            name: newActingSkill.trim(),
            experience: newActingExperience,
          },
        ],
      },
    });

    setNewActingSkill("");
    setNewActingExperience("Experienced");
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Years of Experience */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <TextField
          label="Professional Experience (Years)"
          type="number"
          placeholder="e.g. 5"
          value={experiences?.total_experience || ""}
          containerClassName="max-w-md"
          onChange={(e) =>
            handleExperienceChange(
              "total_experience",
              parseInt(e.target.value) || 0,
            )
          }
        />

        <SelectField
          label="Seniority / Level"
          options={experienceLevelOptions}
          value={experiences?.experience_level}
          onValueChange={(e) => handleExperienceChange("experience_level", e)}
          placeholder="Select Expertise Level"
        />
      </div>

      <Separator />

      {/* Acting Techniques & Skills */}
      {userType !== "crew" && (
        <SkillSection
          title="Acting Techniques & Skills"
          placeholder="e.g., Method Acting, Voice Modulation..."
          suggestions={[
            "Method Acting",
            "Voice Modulation",
            "Improvisation",
            "Stanislavski Technique",
            "Meisner Technique",
            "Mime",
            "Theatre Acting",
            "Screen Acting",
          ]}
          items={actingLevel}
          onAddItem={(item) => {
            const alreadyExists = actingLevel.some(
              (s: ActingSkillItem) =>
                s.name.toLowerCase() === item.name.toLowerCase(),
            );

            if (alreadyExists) return;

            onFormDataChange({
              experience: {
                ...experiences,
                acting_level: [
                  ...actingLevel,
                  {
                    name: item.name,
                    experience: item.experience,
                  },
                ],
              },
            });
          }}
          onRemoveItem={(name) => {
            const nextActingLevel = actingLevel.filter(
              (s: ActingSkillItem) => s.name !== name,
            );

            onFormDataChange({
              experience: {
                ...experiences,
                acting_level: nextActingLevel,
              },
            });
          }}
        />
      )}

      {/* Education List */}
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
                    <span className="truncate max-w-[150px]">{edu.college}</span>
                    {edu.year && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-zinc-300" />
                        <span>Class of {edu.year}</span>
                      </>
                    )}
                  </p>
                  <span className="inline-flex mt-2 items-center px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#007FFF]/5 text-[#007FFF] border border-[#007FFF]/10 uppercase tracking-tight">
                    {edu.institute_type === "film"
                      ? "Film/Acting"
                      : edu.institute_type?.replace(/_/g, " ")}
                  </span>
                </div>
                <button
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

      {/* Add Education Form */}
      <div className="p-6 bg-zinc-50/50 rounded-3xl border-2 border-dashed border-zinc-200/60">
        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-2 px-1">
            <div className="p-1.5 bg-white rounded-lg border border-zinc-200 shadow-sm">
              <Plus className="w-4 h-4 text-blue-500" />
            </div>
            <label className="text-zinc-800 text-sm font-bold">
              Add Qualification
            </label>
          </div>

          <SelectField
            label="Institution Type"
            options={INSTITUTION_TYPE}
            value={educationType}
            onValueChange={(value) => setEducationType(value)}
            placeholder="Select type"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="sm:col-span-2">
              <TextField
                label={
                  educationType === "film"
                    ? "Academy / Studio"
                    : "College / University"
                }
                placeholder={
                  educationType === "film"
                    ? "e.g. New York Film Academy"
                    : "e.g. Stanford University"
                }
                value={eduSchool}
                onChange={(e) => setEduSchool(e.target.value)}
              />
            </div>

            <TextField
              label="Passing Year"
              type="number"
              placeholder="e.g. 2022"
              value={eduYear}
              onChange={(e) => setEduYear(e.target.value)}
            />
          </div>

          <TextField
            label="Degree / Certificate"
            placeholder={
              educationType === "film"
                ? "e.g. Certificate in Method Acting"
                : "e.g. Bachelor of Fine Arts"
            }
            value={eduDegree}
            onChange={(e) => setEduDegree(e.target.value)}
          />

          <Button
            onClick={addEducation}
            disabled={!eduSchool || !eduDegree}
            className="w-full h-12 bg-[#007FFF] hover:bg-[#0066CC] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98]"
          >
            <Plus className="w-5 h-5" />
            <span>Confirm & Add To Profile</span>
          </Button>
        </div>
      </div>
    </div>
  );
}

