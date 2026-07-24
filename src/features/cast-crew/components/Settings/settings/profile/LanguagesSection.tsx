"use client";

import { useMemo, useState } from "react";
import { Globe, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { SkillSection } from "./SpecialSkills";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface LanguagesSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

const LANGUAGE_LEVELS = [
  { id: "Native", name: "Native" },
  { id: "Fluent", name: "Fluent" },
  { id: "Conversational", name: "Conversational" },
];

const LANGUAGE_SUGGESTIONS = [
  "English",
  "Hindi",
  "Tamil",
  "Telugu",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Bengali",
  "Gujarati",
  "Punjabi",
];

export function LanguagesSection({
  formData,
  onFormDataChange,
}: LanguagesSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const languages = formData.other_skills.language_skill ?? [];

  // Completed once at least one language is added — matches the existing
  // completion semantics that the parent's ProfileAccordionSection was
  // computing inline.
  const isCompleted = useMemo(() => languages.length > 0, [languages.length]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Globe className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Languages &amp; Accents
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
            <SkillSection
              title="Languages & Proficiency"
              placeholder="Add a language..."
              suggestions={LANGUAGE_SUGGESTIONS}
              options={LANGUAGE_LEVELS}
              items={languages}
              onAddItem={(item) => {
                if (
                  languages.some(
                    (l) => l.name.toLowerCase() === item.name.toLowerCase(),
                  )
                ) {
                  return;
                }
                onFormDataChange({
                  other_skills: {
                    ...formData.other_skills,
                    language_skill: [
                      ...languages,
                      { name: item.name, experience: item.experience },
                    ],
                  },
                });
              }}
              onRemoveItem={(name) => {
                onFormDataChange({
                  other_skills: {
                    ...formData.other_skills,
                    language_skill: languages.filter((l) => l.name !== name),
                  },
                });
              }}
            />
          </div>
        </>
      )}
    </Card>
  );
}
