"use client";

import { useMemo, useState } from "react";
import { Plus, X, Star, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";

interface SkillItem {
  name: string;
  experience: string;
}

interface SkillSectionProps {
  title: string;
  options?: any;
  placeholder: string;
  suggestions: string[];
  items: SkillItem[];
  onAddItem: (item: SkillItem) => void;
  onRemoveItem: (name: string) => void;
  /**
   * When true the inline experience-level dropdown next to the input
   * is hidden, leaving just the text field and the `+` button. Used by
   * sections where the design doesn't capture a level (e.g. Acting
   * Techniques & Skills). Items added in this mode default to "Basic".
   */
  hideLevel?: boolean;
}

// Reusable Skill Tag Component
export function SkillTag({
  item,
  onRemove,
  hideLevel = false,
}: {
  item: SkillItem;
  onRemove: (name: string) => void;
  /** Suppress the level segment when the parent section doesn't capture
   *  one (e.g. Acting Techniques & Skills). */
  hideLevel?: boolean;
}) {
  // Show the level only when we have one AND the parent doesn't want
  // to hide it. Either condition collapsing means we render the chip
  // as `name × close` with no separator.
  const showLevel = !hideLevel && !!item.experience;
  return (
    <div className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors">
      <span className="font-medium text-zinc-900">{item.name}</span>
      {showLevel && (
        <>
          <span className="mx-2 w-px h-3 bg-zinc-200" />
          <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
            {item.experience}
          </span>
        </>
      )}
      {/* Vertical separator before the × - always present so chips
          read as `name | ×` (matches the design ref). When a level
          segment exists, this is the second separator (`name | level | ×`). */}
      <span className="mx-2 w-px h-3.5 bg-zinc-200" />
      <button
        onClick={() => onRemove(item.name)}
        className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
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
  options,
  onAddItem,
  onRemoveItem,
  hideLevel = false,
}: SkillSectionProps) {
  const [newName, setNewName] = useState("");
  const [newLevel, setNewLevel] = useState("");

  const OPTIONS = [
    { id: "Basic", name: "Basic" },
    { id: "Intermediate", name: "Intermediate" },
    { id: "Professional", name: "Professional" },
  ];

  // Each section supplies its own level list (e.g. Languages uses
  // Native/Fluent/Conversational). Fall back to the generic skill levels.
  const levelOptions = options ?? OPTIONS;

  const handleAdd = () => {
    if (newName.trim()) {
      // hideLevel sections (e.g. Acting Techniques) intentionally store
      // an empty experience so the API transformer can drop the level
      // before sending. Otherwise fall back to this section's first level
      // (not a hardcoded "Basic", which isn't valid for e.g. Languages).
      const experience = hideLevel ? "" : newLevel || levelOptions[0]?.id || "";
      onAddItem({ name: newName.trim(), experience });
      setNewName("");
      // Clear back to empty so the "Level" placeholder shows again. (Was
      // resetting to "Basic", which rendered blank for sections whose
      // options don't include "Basic" - the Languages dropdown bug.)
      setNewLevel("");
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
              <SkillTag
                key={item.name}
                item={item}
                onRemove={onRemoveItem}
                hideLevel={hideLevel}
              />
            ))}
          </div>
        ) : (
          <h1 className="text-gray-400 font-medium">
            No <span className="lowercase">{title}</span> added yet
          </h1>
        )}

        {/* Add New Skill - input + (optional Level) + add button. The
            Level select is suppressed when `hideLevel` is set so the
            text input occupies the row's whole width (matches the
            Acting Techniques & Skills design). */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 min-w-0">
            <TextField
              label=""
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              className="rounded-lg border-zinc-200 h-10"
            />
          </div>
          {!hideLevel && (
            // SelectField's outer wrapper hard-codes `w-full` internally
            // - without a fixed-width, shrink-0 wrapper here it claims
            // 100% basis in the flex row and squeezes the text input
            // (flex-1 + min-w-0) down to 0 width, which is what produced
            // the "no input field" bug.
            <div className="w-36 shrink-0">
              <SelectField
                label=""
                value={newLevel}
                onValueChange={(v) => setNewLevel(v)}
                options={levelOptions}
                placeholder="Level"
                className="rounded-lg border-zinc-200 h-10"
              />
            </div>
          )}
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
                type="button"
                // Pre-fill the input only - the user confirms by clicking
                // the `+` button (or pressing Enter). Applies to every
                // section, level dropdown shown or not.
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
  const [isOpen, setIsOpen] = useState(false);
  const specialSkills = formData.other_skills.special_skills || {};
  const dances = specialSkills["Dance Style"] || [];
  const instruments = specialSkills["Musical Instrument"] || [];
  const technicalSkills = specialSkills["Technical Skills"] || [];
  // Other Skills is now a chip section (was a free-text textarea) stored
  // under the `Other Skills` special-skills category, mirroring the other
  // categories above.
  const otherSpecialSkills = specialSkills["Other Skills"] || [];

  // Acting Techniques & Skills moved here from "Professional Experience &
  // Training". It stays bound to `experience.acting_level` so existing
  // entries carry over unchanged (now with an optional level per the design).
  const experiences = formData.experience ?? {
    id: "",
    experience_level: "",
    total_experience: 0,
    acting_level: [],
    key_skills: null,
  };
  const actingSkills = (experiences?.acting_level ?? []) as SkillItem[];

  // Section is "Completed" once the user has added at least one entry in
  // any sub-section.
  const isCompleted = useMemo(() => {
    return (
      actingSkills.length > 0 ||
      dances.length > 0 ||
      instruments.length > 0 ||
      technicalSkills.length > 0 ||
      otherSpecialSkills.length > 0
    );
  }, [
    actingSkills.length,
    dances.length,
    instruments.length,
    technicalSkills.length,
    otherSpecialSkills.length,
  ]);

  // Note: previously these handlers remapped `Professional → Experienced`
  // via a stale `toExperience` helper. The SkillSection now uses
  // [Basic, Intermediate, Professional] options consistently, so we
  // pass the level through verbatim - no relabel.

  const handleAddDance = (item: SkillItem) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Dance Style": [
            ...(specialSkills["Dance Style"] || []),
            { name: item.name, experience: item.experience },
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
            { name: item.name, experience: item.experience },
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
            { name: item.name, experience: item.experience },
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

  const handleAddActing = (item: SkillItem) => {
    const exists = actingSkills.some(
      (s) => s.name.toLowerCase() === item.name.toLowerCase(),
    );
    if (exists) return;
    onFormDataChange({
      experience: {
        ...experiences,
        acting_level: [
          ...actingSkills,
          { name: item.name, experience: item.experience },
        ],
      },
    } as any);
  };

  const handleRemoveActing = (name: string) => {
    onFormDataChange({
      experience: {
        ...experiences,
        acting_level: actingSkills.filter((s) => s.name !== name),
      },
    } as any);
  };

  const handleAddOtherSkill = (item: SkillItem) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Other Skills": [
            ...(specialSkills["Other Skills"] || []),
            { name: item.name, experience: item.experience },
          ],
        },
      },
    });
  };

  const handleRemoveOtherSkill = (name: string) => {
    onFormDataChange({
      other_skills: {
        ...formData.other_skills,
        special_skills: {
          ...specialSkills,
          "Other Skills": (specialSkills["Other Skills"] || []).filter(
            (s: any) => s.name !== name,
          ),
        },
      },
    });
  };

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header - collapsible toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Star className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Special Skills &amp; Talents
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
              title="Acting Techniques & Skills"
              placeholder="e.g., Meisner Technique, Drama Performance, Cold Reading"
              suggestions={[
                "Comedy Timing",
                "Emotional Recall",
                "Method Acting",
                "Mimicry",
                "Monologue Acting",
              ]}
              items={actingSkills}
              onAddItem={handleAddActing}
              onRemoveItem={handleRemoveActing}
            />

            <Separator />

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

            <SkillSection
              title="Other Skills"
              placeholder="e.g., Sword Fighting, Firearms Handling"
              suggestions={["Parkour", "Boxing", "Sword Fighting"]}
              items={otherSpecialSkills}
              onAddItem={handleAddOtherSkill}
              onRemoveItem={handleRemoveOtherSkill}
            />
          </div>
        </>
      )}
    </Card>
  );
}
