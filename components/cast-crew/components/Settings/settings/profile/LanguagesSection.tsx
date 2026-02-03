"use client";

import { useState } from "react";
import { Globe, Plus, X } from "lucide-react";
import { ProfileSectionCard } from "../../../../lib/custom-ui/ProfileSectionCard";
import { TextField } from "../../../../lib/custom-ui/TextField";
import { SelectField } from "../../../../lib/custom-ui/SelectField";
import { Button } from "../../../../ui/button";
import type {
  CastProfileFormData,
  LanguageItem,
} from "../../../../lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

interface LanguagesSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

export function LanguagesSection({
  formData,
  onFormDataChange,
}: LanguagesSectionProps) {
  const [newLanguage, setNewLanguage] = useState("");
  const [newLanguageLevel, setNewLanguageLevel] = useState("Conversational");

  const addLanguage = () => {
    if (
      newLanguage.trim() &&
      !formData.other_skills.language_skill.some(
        (l) => l.name === newLanguage.trim(),
      )
    ) {
      onFormDataChange({
        other_skills: {
          ...formData.other_skills,
          language_skill: [
            ...formData.other_skills.language_skill,
            { name: newLanguage.trim(), experience: newLanguageLevel },
          ],
        },
      });
      setNewLanguage("");
      setNewLanguageLevel("Conversational");
    }
  };

  const removeLanguage = (langName: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        language_skill: formData.other_skills.language_skill.filter(
          (l) => l.name !== langName,
        ),
      },
    });
  };

  return (
    <ProfileSectionCard title="Languages & Accents">
      <div className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-zinc-700 text-sm font-medium">
              Languages & Proficiency
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.other_skills.language_skill.length === 0 && (
              <div className="text-sm text-zinc-400 italic py-1">
                No languages added yet
              </div>
            )}
            {formData.other_skills.language_skill.map((lang) => (
              <div
                key={lang.name}
                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
              >
                <span className="font-medium text-zinc-900">{lang.name}</span>
                <span className="mx-2 w-px h-3 bg-zinc-200"></span>
                <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                  {lang.experience}
                </span>
                <button
                  onClick={() => removeLanguage(lang.name)}
                  className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <TextField
              label=""
              value={newLanguage}
              onChange={(e) => setNewLanguage(e.target.value)}
              onKeyPress={(e) =>
                e.key === "Enter" && (e.preventDefault(), addLanguage())
              }
              placeholder="Add a language..."
            />
            <SelectField
              label=""
              options={[
                { id: "Native", name: "Native" },
                { id: "Fluent", name: "Fluent" },
                { id: "Conversational", name: "Conversational" },
              ]}
              value={newLanguageLevel}
              onValueChange={(e) => setNewLanguageLevel(e)}
            />
            <Button
              onClick={addLanguage}
              variant="outline"
              className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900"
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </ProfileSectionCard>
  );
}
