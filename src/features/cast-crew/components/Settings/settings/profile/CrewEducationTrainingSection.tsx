"use client";

import { useMemo, useState } from "react";
import { Briefcase, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewEducationTrainingSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

export function CrewEducationTrainingSection({
  formData,
  onFormDataChange,
}: CrewEducationTrainingSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const filmInstitution = ((formData as any).film_institution ?? "") as string;
  const degree = ((formData as any).degree ?? "") as string;
  const graduationYear = ((formData as any).graduation_year ?? "") as string;
  const otherEducation = ((formData as any).other_education ?? "") as string;
  const workshop = ((formData as any).workshop ?? "") as string;

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value } as any);
  };

  // No required fields per design (no `*` markers). Section flips to
  // Completed once any field has content.
  const isCompleted = useMemo(() => {
    return (
      !!filmInstitution.trim() ||
      !!degree.trim() ||
      !!graduationYear.trim() ||
      !!otherEducation.trim() ||
      !!workshop.trim()
    );
  }, [filmInstitution, degree, graduationYear, otherEducation, workshop]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — uses the same Briefcase icon Cast's
          "Professional Experience & Training" section uses, since
          design doesn't specify and asked us to mirror Cast. */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Briefcase className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Education &amp; Training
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
              {/* Row 1 — Film School / Institution + Degree / Qualification */}
              <TextField
                label="Film School / Institution"
                placeholder="e.g., FTII, Whistling Woods, Satyajit Ray Film Institute"
                value={filmInstitution}
                onChange={(e) =>
                  handleChange("film_institution", e.target.value)
                }
              />
              <TextField
                label="Degree / Qualification"
                placeholder="e.g., BFA in Cinematography, Diploma"
                value={degree}
                onChange={(e) => handleChange("degree", e.target.value)}
              />

              {/* Row 2 — Graduation Year + Other Education */}
              <TextField
                label="Graduation Year"
                type="number"
                placeholder="e.g., 2012"
                value={graduationYear}
                onChange={(e) =>
                  handleChange("graduation_year", e.target.value)
                }
              />
              <TextField
                label="Other Education"
                placeholder="e.g., B.Tech, MBA"
                value={otherEducation}
                onChange={(e) =>
                  handleChange("other_education", e.target.value)
                }
              />

              {/* Row 3 — Workshops & Specialized Training (full width) */}
              <div className="sm:col-span-2">
                <TextareaField
                  label="Workshops & Specialized Training"
                  placeholder="List any professional workshops, masterclasses, or specialized training programs..."
                  value={workshop}
                  onChange={(e) => handleChange("workshop", e.target.value)}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
