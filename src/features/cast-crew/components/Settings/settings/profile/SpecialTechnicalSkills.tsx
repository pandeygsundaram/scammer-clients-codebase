"use client";

import { useMemo, useState } from "react";
import { Star, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { SkillSection } from "./SpecialSkills";

type SkillItem = { name: string; experience: string };

// Crew "Special Technical Skills & Talents" card. Three leveled skill
// pickers (chips + input + level dropdown + Add + popular suggestions):
//   - Key Skills & Competencies → experience.acting_level (relocated from
//     the Professional Experience & Training section, same binding).
//   - Certifications & Licenses  → formData.certifications (BE JSON list).
//   - Other Technical Skills     → formData.other_technical_skills.
export default function SpecialTechnicalSkills({
  formData,
  onFormDataChange,
}: {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    updates: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const experiences = (formData as any).experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };
  const keySkills = (experiences?.acting_level ?? []) as SkillItem[];
  const certifications = ((formData as any).certifications ?? []) as SkillItem[];
  const otherTechnical = ((formData as any).other_technical_skills ??
    []) as SkillItem[];

  const isCompleted = useMemo(
    () =>
      keySkills.length > 0 ||
      certifications.length > 0 ||
      otherTechnical.length > 0,
    [keySkills.length, certifications.length, otherTechnical.length],
  );

  // Guard against duplicate names (case-insensitive) on add.
  const exists = (list: SkillItem[], name: string) =>
    list.some((s) => s.name.toLowerCase() === name.toLowerCase());

  const addKeySkill = (item: SkillItem) => {
    if (exists(keySkills, item.name)) return;
    onFormDataChange({
      experience: { ...experiences, acting_level: [...keySkills, item] },
    } as any);
  };
  const removeKeySkill = (name: string) =>
    onFormDataChange({
      experience: {
        ...experiences,
        acting_level: keySkills.filter((s) => s.name !== name),
      },
    } as any);

  const addCertification = (item: SkillItem) => {
    if (exists(certifications, item.name)) return;
    onFormDataChange({ certifications: [...certifications, item] } as any);
  };
  const removeCertification = (name: string) =>
    onFormDataChange({
      certifications: certifications.filter((s) => s.name !== name),
    } as any);

  const addOtherTechnical = (item: SkillItem) => {
    if (exists(otherTechnical, item.name)) return;
    onFormDataChange({
      other_technical_skills: [...otherTechnical, item],
    } as any);
  };
  const removeOtherTechnical = (name: string) =>
    onFormDataChange({
      other_technical_skills: otherTechnical.filter((s) => s.name !== name),
    } as any);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Star className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Special Technical Skills &amp; Talents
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
          <div className="px-6 py-6 space-y-6">
            <SkillSection
              title="Key Skills & Competencies"
              placeholder="e.g., Multi-cam Setup, Low Light Cinematography..."
              suggestions={[
                "Multi-cam Setup",
                "Low Light Cinematography",
                "Green Screen",
                "Drone Operator",
                "Gimbal Work",
                "Steadicam",
                "Color Grading",
              ]}
              items={keySkills}
              onAddItem={addKeySkill}
              onRemoveItem={removeKeySkill}
            />

            <Separator />

            <SkillSection
              title="Certifications & Licenses"
              placeholder="e.g., Drone Pilot License, First Aid..."
              suggestions={[
                "Drone Pilot License",
                "First Aid",
                "Firearms Handling",
                "Heavy Vehicle License",
                "Scuba Diving",
                "Fire Safety",
              ]}
              items={certifications}
              onAddItem={addCertification}
              onRemoveItem={removeCertification}
            />

            <Separator />

            <SkillSection
              title="Other Technical Skills"
              placeholder="e.g., Editing, DI Colourist, Drawing..."
              suggestions={[
                "Video Editing",
                "Script Writing",
                "Directing",
                "Sound Mixing",
                "VFX",
                "Color Grading",
                "Graphic Design",
              ]}
              items={otherTechnical}
              onAddItem={addOtherTechnical}
              onRemoveItem={removeOtherTechnical}
            />
          </div>
        </>
      )}
    </Card>
  );
}
