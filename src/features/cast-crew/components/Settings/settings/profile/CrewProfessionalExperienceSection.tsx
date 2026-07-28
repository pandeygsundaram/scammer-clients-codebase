"use client";

import { useMemo, useState } from "react";
import { Award, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewProfessionalExperienceSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// Experience Level — `id`s match the BE enum verbatim (see Swagger).
// Labels match the design wording where possible.
const EXPERIENCE_LEVEL_OPTIONS = [
  { id: "entry_level", name: "Entry Level / Fresher" },
  { id: "0_1_years", name: "Beginner (0-1 years)" },
  { id: "1_3_years", name: "Junior (1-3 years)" },
  { id: "3_5_years", name: "Mid-level (3-5 years)" },
  { id: "5_10_years", name: "Senior (5-10 years)" },
  { id: "10_plus_years", name: "Senior (10+ years)" },
  { id: "expert_master_level", name: "Expert / Master Level" },
];

// FE-only enums (BE columns TBD — see docs/backend-api-gaps.md). The
// `id` strings are the FE's best-guess of what the BE will name the
// enum members. If BE picks different ids, only these constants need
// updating; the rest of the component stays as-is.
const TEAM_MANAGEMENT_OPTIONS = [
  { id: "no", name: "No - solo work" },
  { id: "yes_2_5", name: "Yes - Led teams of 2-5" },
  { id: "yes_5_10", name: "Yes - Led teams of 5-10" },
  { id: "yes_10_plus", name: "Yes - Led teams of 10+" },
];

const BUDGET_MANAGEMENT_OPTIONS = [
  { id: "small", name: "Small (< ₹10L)" },
  { id: "mid", name: "Mid-range (₹10L - ₹1Cr)" },
  { id: "large", name: "Large (₹1Cr - ₹10Cr)" },
  { id: "very_large", name: "Very Large (₹10Cr+)" },
];

const WORK_TYPE_OPTIONS = [
  { id: "full_time", name: "Full-time only" },
  { id: "freelance", name: "Freelance / Project-based" },
  { id: "open_to_both", name: "Open to both" },
];

export function CrewProfessionalExperienceSection({
  formData,
  onFormDataChange,
}: CrewProfessionalExperienceSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const experiences = formData.experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };

  const handleExperienceChange = (field: string, value: string | number) => {
    onFormDataChange({
      experience: { ...experiences, [field]: value },
    });
  };

  const handleChange = (field: string, value: string | number) => {
    onFormDataChange({ [field]: value });
  };

  // Only Years of Professional Experience is required (the single `*`
  // on the design). Everything else is optional.
  const isCompleted = useMemo(
    () => Number(experiences?.total_experience ?? 0) > 0,
    [experiences?.total_experience],
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Professional Experience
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
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {/* Row 1 — Years (required) + Experience Level */}
              <TextField
                label="Years of Professional Experience"
                required
                type="number"
                placeholder="e.g. 12"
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
                options={EXPERIENCE_LEVEL_OPTIONS}
                value={experiences?.experience_level}
                onValueChange={(value) =>
                  handleExperienceChange("experience_level", value)
                }
                placeholder="Select experience level"
              />

              {/* Row 2 — Projects + Team Management */}
              <TextField
                label="Number of Projects Completed"
                type="number"
                placeholder="e.g. 50"
                value={(formData as any)?.projects_completed ?? ""}
                onChange={(e) =>
                  handleChange(
                    "projects_completed",
                    parseInt(e.target.value) || 0,
                  )
                }
              />
              <SelectField
                label="Team Management Experience"
                options={TEAM_MANAGEMENT_OPTIONS}
                value={(formData as any)?.team_management}
                onValueChange={(value) =>
                  handleChange("team_management", value)
                }
                placeholder="Select"
              />

              {/* Row 3 — Budget + Work Type */}
              <SelectField
                label="Budget Management Experience"
                options={BUDGET_MANAGEMENT_OPTIONS}
                value={(formData as any)?.budget_management}
                onValueChange={(value) =>
                  handleChange("budget_management", value)
                }
                placeholder="Select"
              />
              <SelectField
                label="Preferred Work Type"
                options={WORK_TYPE_OPTIONS}
                value={(formData as any)?.preferred_work_type}
                onValueChange={(value) =>
                  handleChange("preferred_work_type", value)
                }
                placeholder="Select"
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
