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
import { SkillSection } from "./SpecialSkills";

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

  return (
    <div className="pt-6 px-5">
      <SkillSection
        title="Languages & Proefficiency"
        placeholder="e.g., English, Hindi, Tamil..."
        suggestions={[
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
        ]}
        options={[
          { id: "native", name: "Native" },
          { id: "fluent", name: "Fluent" },
          { id: "conversational", name: "Conversational" },
        ]}
        items={formData.other_skills.language_skill}
        onAddItem={(item) => {
          console.log();
          const alreadyExists = formData.other_skills.language_skill.some(
            (l) => l.name.toLowerCase() === item.name.toLowerCase(),
          );
          console.log("ALREADY", alreadyExists);
          if (alreadyExists) return;
          // onFormDataChange({
          //   other_skills: {
          //     ...formData.other_skills,
          //     language_skill: [
          //       ...formData.other_skills.language_skill,
          //       {
          //         name: item.name,
          //         experience: item.experience,
          //       },
          //     ],
          //   },
          // });
        }}
        onRemoveItem={(name) => {
          onFormDataChange({
            other_skills: {
              ...formData.other_skills,
              language_skill: formData.other_skills.language_skill.filter(
                (l) => l.name !== name,
              ),
            },
          });
        }}
      />
    </div>
  );
}
