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

type CastExperienceLevel = CastProfileFormData["experience_level"];
type ActingSkillItem = { name: string; experience: string };

interface SkillsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  userType?: string;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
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

  const actingLevel: ActingSkillItem[] =
    "acting_level" in formData.experience_level
      ? formData.experience_level.acting_level
      : [];

  const handleExperienceChange = (field: string, value: string | number) => {
    onFormDataChange({
      experience_level: {
        ...formData.experience_level,
        acting_level: actingLevel,
        [field]: value,
      } as CastExperienceLevel,
    });
  };

  // const addSkill = () => {
  //   if (
  //     newSkill.trim() &&
  //     !formData.experience_level.acting_level.some(
  //       (s) => s.name === newSkill.trim(),
  //     )
  //   ) {
  //     onFormDataChange({
  //       experience_level: {
  //         ...formData.experience_level,
  //         acting_level: [
  //           ...formData.experience_level.acting_level,
  //           { name: newSkill.trim(), experience: "Experienced" },
  //         ],
  //       },
  //     });
  //     setNewSkill("");
  //   }
  // };

  const removeSkill = (skillName: string) => {
    const nextActingLevel = actingLevel.filter(
      (s: ActingSkillItem) => s.name !== skillName,
    );
    onFormDataChange({
      experience_level: {
        ...formData.experience_level,
        acting_level: nextActingLevel,
      } as CastExperienceLevel,
    });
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

  const removeEducation = (index: number) => {
    onFormDataChange({
      qualification: formData.qualification.filter((_, i) => i !== index),
    });
  };

  // const updateEducationField = (
  //   index: number,
  //   field: string,
  //   value: string,
  // ) => {
  //   const updated = [...formData.qualification];
  //   updated[index] = { ...updated[index], [field]: value };
  //   onFormDataChange({ qualification: updated });
  // };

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
      experience_level: {
        ...formData.experience_level,
        acting_level: [
          ...actingLevel,
          {
            name: newActingSkill.trim(),
            experience: newActingExperience,
          },
        ],
      } as CastExperienceLevel,
    });

    setNewActingSkill("");
    setNewActingExperience("Experienced");
  };

  return (
    <ProfileSectionCard title="Professional Experience & Training">
      <div className="space-y-6">
        {/* Years of Experience */}
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Years of Professional Experience"
            required
            type="number"
            placeholder="5"
            value={formData.experience_level.total_experience || ""}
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
            value={formData.experience_level.experience_level}
            onValueChange={(e) => handleExperienceChange("experience_level", e)}
          />
        </div>

        {/* Acting Techniques & Skills */}
        {userType !== "crew" && (
          <div className="space-y-2 pb-6 border-b border-zinc-100">
            <label className="text-zinc-700 text-sm font-medium">
              Acting Techniques & Skills
            </label>

            {/* Added skills list */}
            <div className="flex flex-wrap gap-2">
              {actingLevel.map((skill: ActingSkillItem) => (
                <span
                  key={skill.name}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-zinc-700 border border-zinc-200 rounded-lg text-sm font-medium shadow-sm"
                >
                  {skill.name}
                  <span className="text-xs text-zinc-500">
                    ({skill.experience})
                  </span>
                  <button
                    onClick={() => removeSkill(skill.name)}
                    className="hover:text-[#007FFF] text-zinc-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Input + Experience select */}
        {userType !== "crew" && (
          <div className="flex gap-2">
            <TextField
              label=""
              value={newActingSkill}
              onChange={(e) => setNewActingSkill(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && (e.preventDefault(), addActingSkill())
              }
              placeholder="e.g., Method Acting, Voice Modulation"
            />

            <SelectField
              label=""
              options={[
                { id: "Basic", name: "Basic" },
                { id: "Intermediate", name: "Intermediate" },
                { id: "Experienced", name: "Experienced" },
              ]}
              value={newActingExperience}
              onValueChange={(value) =>
                setNewActingExperience(
                  value as "Basic" | "Intermediate" | "Experienced",
                )
              }
            />

            <Button
              onClick={addActingSkill}
              variant="outline"
              className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Education List */}
        {formData.qualification.length > 0 && (
          <div className="space-y-2 mb-4 pb-4 border-b border-zinc-100">
            <label className="text-zinc-700 text-sm font-medium">
              Added Education
            </label>
            <div className="space-y-2">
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
                    onClick={() => removeEducation(idx)}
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
    </ProfileSectionCard>
  );
}
