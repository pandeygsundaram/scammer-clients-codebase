"use client";

import { useMemo, useState } from "react";
import { Plus, X, Briefcase, ChevronDown, Pencil } from "lucide-react";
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
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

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
  "0_1_years": "0-1 Years",
  "1_3_years": "1-3 Years",
  "3_5_years": "3-5 Years",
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
  const [isOpen, setIsOpen] = useState(false);
  const [educationType, setEducationType] = useState("film_institute");
  const [eduSchool, setEduSchool] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduDegree, setEduDegree] = useState("");
  // Index of the qualification currently being edited, or null when the
  // form is in "add" mode. Drives the form heading / button label and makes
  // addEducation update the existing entry in place instead of appending.
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const experiences = formData.experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };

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

  // Reset the Add/Edit form back to its empty "add" state.
  const resetEducationForm = () => {
    setEduSchool("");
    setEduYear("");
    setEduDegree("");
    setEducationType("film_institute");
    setEditingIndex(null);
  };

  // Load an existing qualification into the form for editing.
  const startEditEducation = (index: number) => {
    const edu = formData.qualification[index];
    if (!edu) return;
    setEducationType(edu.institute_type || "film_institute");
    setEduSchool(edu.college || "");
    setEduYear(edu.year || "");
    setEduDegree(edu.qualification || "");
    setEditingIndex(index);
  };

  const addEducation = () => {
    if (!eduSchool || !eduDegree) return;

    if (editingIndex !== null) {
      // Update in place, preserving the entry's server `id` so the profile
      // Save patches the existing record instead of creating a duplicate.
      const updated = formData.qualification.map((edu, i) =>
        i === editingIndex
          ? {
              ...edu,
              institute_type: educationType,
              college: eduSchool,
              year: eduYear,
              qualification: eduDegree,
            }
          : edu,
      );
      onFormDataChange({ qualification: updated });
    } else {
      const newEducation: EducationItem = {
        institute_type: educationType,
        college: eduSchool,
        year: eduYear,
        qualification: eduDegree,
      };
      onFormDataChange({
        qualification: [...formData.qualification, newEducation],
      });
    }

    resetEducationForm();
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
      // Deleting shifts indices - bail out of any in-progress edit so we
      // don't accidentally overwrite the wrong entry on the next update.
      if (editingIndex !== null) resetEducationForm();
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
  //   Years field - which is rendered here for cast).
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

  // Both cast and crew use this single "Professional Experience &
  // Training" section now (the crew-specific Professional Experience /
  // Education cards were removed in favour of reusing this one).
  const sectionTitle = "Professional Experience & Training";

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header - collapsible toggle */}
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
            {/* Row 1 - Years of experience + experience level. Shown for
                both cast and crew (the crew-specific Professional
                Experience card was removed; this section now owns the
                `experience.*` keys for both). */}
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

            {/* "Key Skills & Competencies" for crew moved to the new
                "Special Technical Skills & Talents" card (still bound to
                experience.acting_level). Cast never rendered it here. */}

            {/* Already-added education list */}
            {formData.qualification.length > 0 && (
              <div className="space-y-3">
                <label className="text-zinc-500 text-xs font-bold uppercase tracking-widest px-1">
                  Academic Background
                </label>
                <div className="grid grid-cols-1 gap-4 mt-2">
                  {formData.qualification.map((edu, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "flex items-start justify-between gap-4 p-5 bg-white border rounded-2xl shadow-sm transition-colors",
                        editingIndex === idx
                          ? "border-[#007FFF] ring-2 ring-[#007FFF]/10"
                          : "border-zinc-200 hover:border-zinc-300",
                      )}
                    >
                      <div className="min-w-0 space-y-1.5">
                        <p className="text-lg font-bold text-zinc-900">
                          {edu.qualification}
                        </p>
                        <p className="text-sm font-medium text-zinc-500 flex items-center gap-1.5">
                          <span className="truncate">{edu.college}</span>
                          {edu.year && (
                            <>
                              <span className="w-1 h-1 rounded-full bg-zinc-300 shrink-0" />
                              <span className="shrink-0">{edu.year}</span>
                            </>
                          )}
                        </p>
                        <span className="inline-flex mt-1 items-center px-3 py-1 rounded-lg text-sm font-medium bg-white text-zinc-700 border border-zinc-200">
                          {INSTITUTION_TYPE.find(
                            (t) => t.id === edu.institute_type,
                          )?.name ??
                            edu.institute_type?.replace(/_/g, " ")}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditEducation(idx)}
                          aria-label="Edit qualification"
                          className="text-zinc-300 hover:text-[#007FFF] hover:bg-blue-50 p-1.5 rounded-full transition-all"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeEducation(idx)}
                          aria-label="Remove qualification"
                          className="text-zinc-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-full transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add / Edit Education / Qualification - dashed sub-card. Turns
                into an edit form (blue border + "Update" button) when a card's
                Edit action is triggered. */}
            <div
              className={cn(
                "rounded-2xl border border-dashed bg-zinc-50/60 p-5",
                editingIndex !== null
                  ? "border-[#007FFF]"
                  : "border-zinc-200",
              )}
            >
              <h4 className="text-sm font-bold text-zinc-900 mb-4">
                {editingIndex !== null
                  ? "Edit Education / Qualification"
                  : "Add Education / Qualification"}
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

                <div className="flex gap-3">
                  {editingIndex !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetEducationForm}
                      className="h-11 px-5 border-zinc-200 text-zinc-600 font-semibold rounded-xl"
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="button"
                    onClick={addEducation}
                    disabled={!eduSchool || !eduDegree}
                    className="flex-1 h-11 bg-[#007FFF] hover:bg-[#0066CC] disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    {editingIndex !== null ? (
                      <>
                        <Pencil className="w-4 h-4" />
                        <span>Update Education</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        <span>Add Education</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <TextareaField
              label="Workshops, Training and Certifications"
              placeholder="List any acting workshops, masterclasses, training programs, or certifications you've received..."
              value={(formData as any).workshop ?? ""}
              onChange={(e) => handleBaseChange("workshop", e.target.value)}
            />
          </div>
        </>
      )}
    </Card>
  );
}
