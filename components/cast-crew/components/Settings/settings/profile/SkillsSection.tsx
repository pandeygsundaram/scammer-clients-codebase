"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { ProfileSectionCard } from "../../../../lib/custom-ui/ProfileSectionCard";
import { TextField } from "../../../../lib/custom-ui/TextField";
import { SelectField } from "../../../../lib/custom-ui/SelectField";
import { Button } from "../../../../ui/button";
import type {
  CastProfileFormData,
  EducationItem,
} from "../../../../lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { Separator } from "@/components/ui/separator";
import { SkillSection } from "./SpecialSkills";
import { api } from "@/shared/lib/api/client";

type CastExperienceLevel = CastProfileFormData["cast_experiences"];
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

  const experiences =
    userType === "cast"
      ? (formData as CastProfileFormData).cast_experiences
      : (formData as CrewProfileFormData).crew_experiences;

  // console.log("USER TYPE", formData);

  const actingLevel: ActingSkillItem[] =
    userType === "cast" ? (experiences.acting_level ?? []) : [];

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
    if (userType === "cast") {
      onFormDataChange({
        cast_experiences: {
          ...(experiences as CastExperienceLevel),
          [field]: value,
        },
      });
    } else {
      onFormDataChange({
        crew_experiences: {
          ...(experiences as CrewProfileFormData["crew_experiences"]),
          [field]: value,
        },
      });
    }
  };

  const removeSkill = (skillName: string) => {
    const nextActingLevel = actingLevel.filter(
      (s: ActingSkillItem) => s.name !== skillName,
    );

    if (userType === "cast") {
      onFormDataChange({
        cast_experiences: {
          ...(experiences as CastExperienceLevel),
          acting_level: nextActingLevel,
        },
      });
    }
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
    setEducationType("film");
  };

  const removeEducation = async (id: string, index: number) => {
    try {
      console.log("RES IS: ");
      const res = await api.delete(`/accounts/statistics/${id}/`);
      console.log("RES IS: ", res);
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

    if (userType === "cast") {
      onFormDataChange({
        cast_experiences: {
          ...(experiences as CastExperienceLevel),
          acting_level: [
            ...actingLevel,
            {
              name: newActingSkill.trim(),
              experience: newActingExperience,
            },
          ],
        },
      });
    }

    setNewActingSkill("");
    setNewActingExperience("Experienced");
  };

  return (
    <div className="space-y-6 px-5 pt-6">
      {/* Years of Experience */}
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Years of Professional Experience"
          type="number"
          placeholder="5"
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
          onValueChange={(e) => handleExperienceChange("experience_level", e)}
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
              cast_experiences: {
                ...(experiences as CastExperienceLevel),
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

            if (userType === "cast") {
              onFormDataChange({
                cast_experiences: {
                  ...(experiences as CastExperienceLevel),
                  acting_level: nextActingLevel,
                },
              });
            }
          }}
        />
      )}

      {/* Education List */}
      {formData.qualification.length > 0 && (
        <div className="space-y-2 mb-4 pb-4 border-b border-zinc-100">
          <label className="text-zinc-700 text-sm font-medium">
            Added Education
          </label>
          <div className="space-y-2 mt-2">
            {formData.qualification.map((edu, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between p-3 bg-zinc-50 rounded-lg border border-zinc-200"
              >
                <div>
                  <p className="font-medium text-sm text-zinc-900">
                    {edu.qualification}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {edu.college} {edu.year && `• ${edu.year}`}
                  </p>
                  <span className="inline-flex mt-1 items-center px-2 py-0.5 rounded text-[10px] font-medium bg-white border border-zinc-200 text-zinc-700 capitalize">
                    {edu.institute_type === "film"
                      ? "Film/Acting"
                      : edu.institute_type}
                  </span>
                </div>
                <button
                  onClick={() => removeEducation(edu.id, index)}
                  className="text-zinc-400 hover:text-red-500 p-1 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Education Form */}
      <div className="p-4 bg-zinc-50/50 rounded-xl border border-dashed border-zinc-200">
        <div className="space-y-4">
          <label className="text-zinc-700 text-sm font-medium">
            Add Education / Qualification
          </label>

          <SelectField
            label="Type"
            options={INSTITUTION_TYPE}
            value={educationType}
            onValueChange={(value) => setEducationType(value)}
          />

          <div className="grid grid-cols-2 gap-4">
            <TextField
              label={
                educationType === "film"
                  ? "Institute Name"
                  : "College / University"
              }
              placeholder={
                educationType === "film"
                  ? "e.g., FTII, NSD"
                  : "e.g., IIT, Delhi University"
              }
              value={eduSchool}
              onChange={(e) => setEduSchool(e.target.value)}
            />

            <TextField
              label="Year"
              type="number"
              placeholder="2015"
              value={eduYear}
              onChange={(e) => setEduYear(e.target.value)}
            />
          </div>

          <TextField
            label="Degree / Qualification"
            placeholder={
              educationType === "film"
                ? "e.g., Diploma in Acting"
                : "e.g., B.Tech, MBA"
            }
            value={eduDegree}
            onChange={(e) => setEduDegree(e.target.value)}
          />

          <Button
            onClick={addEducation}
            disabled={!eduSchool || !eduDegree}
            className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-medium rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Education
          </Button>
        </div>
      </div>
    </div>
  );
}
