"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "../../../../ui/button";
import { ProfileSectionCard } from "../../../../lib/custom-ui/ProfileSectionCard";
import { TextField } from "../../../../lib/custom-ui/TextField";
import { SelectField } from "../../../../lib/custom-ui/SelectField";
import { TextareaField } from "../../../../lib/custom-ui/TextareaField";
import type { CastProfileFormData } from "../../../../lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { Separator } from "@/components/ui/separator";

interface SkillItem {
  name: string;
  experience: string;
}

interface SkillSectionProps {
  title: string;
  placeholder: string;
  suggestions: string[];
  items: SkillItem[];
  onAddItem: (item: SkillItem) => void;
  onRemoveItem: (name: string) => void;
}

// Reusable Skill Tag Component
export function SkillTag({
  item,
  onRemove,
}: {
  item: SkillItem;
  onRemove: (name: string) => void;
}) {
  return (
    <div className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors">
      <span className="font-medium text-zinc-900">{item.name}</span>
      <span className="mx-2 w-px h-3 bg-zinc-200"></span>
      <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
        {item.experience}
      </span>
      <button
        onClick={() => onRemove(item.name)}
        className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// Reusable Skill Section Component
export function SkillSection({
  title,
  placeholder,
  suggestions,
  items,
  onAddItem,
  onRemoveItem,
}: SkillSectionProps) {
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState<
    "Basic" | "Intermediate" | "Professional"
  >("Basic");

  const handleAdd = () => {
    if (newName.trim()) {
      onAddItem({ name: newName.trim(), experience: newLevel });
      setNewName("");
      setNewLevel("Basic");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAdd();
    }
  };

  const availableSuggestions = suggestions.filter(
    (tag) => !items.some((item) => item.name === tag),
  );

  return (
    <div className="space-y-4 border-red-100 last:border-b-0">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-zinc-700">{title}</h3>

        {/* Skill Tags */}
        {items.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <SkillTag key={item.name} item={item} onRemove={onRemoveItem} />
            ))}
          </div>
        ) : (
          <h1 className="text-gray-400 font-medium">
            No <span className="lowercase">{title}</span> added yet
          </h1>
        )}

        {/* Add New Skill - Using TextField & SelectField Components */}
        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <TextField
              label=""
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              className="rounded-lg border-zinc-200 h-10"
            />
          </div>
          <div className="w-32">
            <SelectField
              label=""
              value={newLevel}
              onValueChange={(v) =>
                setNewLevel(v as "Basic" | "Intermediate" | "Professional")
              }
              options={[
                { id: "Basic", name: "Basic" },
                { id: "Intermediate", name: "Intermediate" },
                { id: "Professional", name: "Professional" },
              ]}
              placeholder="Level"
              className="rounded-lg border-zinc-200 h-10"
            />
          </div>
          <Button
            onClick={handleAdd}
            variant="outline"
            className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900 text-zinc-600"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Popular Suggestions */}
      {availableSuggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 font-semibold">
            Popular Options:
          </p>
          <div className="flex flex-wrap gap-2">
            {availableSuggestions.map((tag) => (
              <button
                key={tag}
                onClick={() => setNewName(tag)}
                className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
              >
                <Plus className="w-3 h-3 mr-1" />
                {tag}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Main Component
export default function SpecialSkills({
  formData,
  onFormDataChange,
}: {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    updates: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}) {
  const specialSkills = formData.other_skills.special_skills || {};
  const dances = specialSkills["Dance Style"] || [];
  const instruments = specialSkills["Musical Instrument"] || [];
  const technicalSkills = specialSkills["Technical Skills"] || [];
  const otherSkills = formData.other_skills?.other_skills || "";

  const toExperience = (level: SkillItem["experience"]) =>
    level === "Professional" ? "Experienced" : level;

  const handleAddDance = (item: SkillItem) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Dance Style": [
            ...(specialSkills["Dance Style"] || []),
            { name: item.name, experience: toExperience(item.experience) },
          ],
        },
      },
    });
  };

  const handleRemoveDance = (name: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Dance Style": (specialSkills["Dance Style"] || []).filter(
            (d: any) => d.name !== name,
          ),
        },
      },
    });
  };

  const handleAddInstrument = (item: SkillItem) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Musical Instrument": [
            ...(specialSkills["Musical Instrument"] || []),
            { name: item.name, experience: toExperience(item.experience) },
          ],
        },
      },
    });
  };

  const handleRemoveInstrument = (name: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Musical Instrument": (
            specialSkills["Musical Instrument"] || []
          ).filter((i: any) => i.name !== name),
        },
      },
    });
  };

  const handleAddTechnicalSkill = (item: SkillItem) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Technical Skills": [
            ...(specialSkills["Technical Skills"] || []),
            { name: item.name, experience: toExperience(item.experience) },
          ],
        },
      },
    });
  };

  const handleRemoveTechnicalSkill = (name: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Technical Skills": (specialSkills["Technical Skills"] || []).filter(
            (s: any) => s.name !== name,
          ),
        },
      },
    });
  };

  const handleOtherSkillsChange = (value: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        other_skills: value,
      },
    });
  };

  return (
    <div className="space-y-6 px-5 pt-6">
      <SkillSection
        title="Dance Styles"
        placeholder="e.g., Kathak, Salsa, Breakdance..."
        suggestions={[
          "Bollywood",
          "Contemporary",
          "Hip-Hop",
          "Classical",
          "Salsa",
          "Bhangra",
          "Kathak",
          "Freestyle",
        ]}
        items={dances}
        onAddItem={handleAddDance}
        onRemoveItem={handleRemoveDance}
      />

      <Separator />

      <SkillSection
        title="Musical Instruments"
        placeholder="e.g., Guitar, Piano, Tabla..."
        suggestions={[
          "Guitar",
          "Piano",
          "Keyboard",
          "Drums",
          "Tabla",
          "Flute",
          "Violin",
          "Harmonium",
        ]}
        items={instruments}
        onAddItem={handleAddInstrument}
        onRemoveItem={handleRemoveInstrument}
      />

      <Separator />

      <SkillSection
        title="Technical Skills"
        placeholder="e.g., Editing, DI Colourist, Drawing..."
        suggestions={[
          "Video Editing",
          "Photography",
          "Script Writing",
          "Directing",
          "Sound Mixing",
          "VFX",
          "Color Grading",
          "Graphic Design",
        ]}
        items={technicalSkills}
        onAddItem={handleAddTechnicalSkill}
        onRemoveItem={handleRemoveTechnicalSkill}
      />

      <Separator />

      <TextareaField
        label="Other Special Skills"
        placeholder="Magic tricks, juggling, ventriloquism, animal handling, driving (car/bike/heavy vehicles), water sports, aerial skills, fire skills, etc."
        value={otherSkills}
        onChange={(e) => handleOtherSkillsChange(e.target.value)}
        className="min-h-[100px]"
      />
    </div>
  );
}
