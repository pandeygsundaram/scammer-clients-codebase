"use client";

import { useMemo, useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type MasterSkill = { id: string; name: string };

interface SkillPickerSectionProps {
  title: string;
  placeholder: string;
  /** Master list for this category (from `/audition-projects/list-skills/`). */
  masterSkills: MasterSkill[];
  /** Selected master-skill UUIDs. */
  selectedIds: string[];
  /** Free-text skills that aren't in the master list. */
  customValues: string[];
  onToggleId: (id: string) => void;
  onChangeCustom: (values: string[]) => void;
}

/**
 * Skill picker for the audition role forms, mirroring the Crew settings
 * profile design (`SkillSection` in cast-crew/.../SpecialSkills.tsx):
 * selected chips → text input + `+` → suggestion chips.
 *
 * The audition data model differs from the crew profile: instead of free-text
 * `{ name, experience }` entries, a role stores master-skill UUIDs plus a
 * separate list of custom strings. So a typed/suggested value that matches the
 * master list is stored as its UUID, and anything else falls through to the
 * custom list. That keeps the existing payload mapping intact while giving the
 * section the suggestions it was missing.
 */
export default function SkillPickerSection({
  title,
  placeholder,
  masterSkills,
  selectedIds,
  customValues,
  onToggleId,
  onChangeCustom,
}: SkillPickerSectionProps) {
  const [typed, setTyped] = useState("");

  const idToName = useMemo(() => {
    const map: Record<string, string> = {};
    masterSkills.forEach((s) => {
      map[s.id] = s.name;
    });
    return map;
  }, [masterSkills]);

  // Master skills not yet picked - these become the suggestion chips.
  const suggestions = useMemo(
    () => masterSkills.filter((s) => !selectedIds.includes(s.id)),
    [masterSkills, selectedIds],
  );

  const addTyped = () => {
    const name = typed.trim();
    if (!name) return;

    const match = masterSkills.find(
      (s) => s.name.toLowerCase() === name.toLowerCase(),
    );
    if (match) {
      if (!selectedIds.includes(match.id)) onToggleId(match.id);
    } else if (
      !customValues.some((c) => c.toLowerCase() === name.toLowerCase())
    ) {
      onChangeCustom([...customValues, name]);
    }
    setTyped("");
  };

  const hasAny = selectedIds.length > 0 || customValues.length > 0;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-zinc-700">{title}</h3>

        {/* Selected chips - master skills resolved to their name, then the
            free-text custom entries. */}
        {hasAny ? (
          <div className="flex flex-wrap gap-2">
            {selectedIds.map((id) => (
              <div
                key={`std-${id}`}
                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
              >
                <span className="font-medium text-zinc-900">
                  {idToName[id] ?? "…"}
                </span>
                <span className="mx-2 w-px h-3.5 bg-zinc-200" />
                <button
                  type="button"
                  onClick={() => onToggleId(id)}
                  className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  aria-label={`Remove ${idToName[id] ?? "skill"}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            {customValues.map((name) => (
              <div
                key={`custom-${name}`}
                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm hover:border-zinc-300 transition-colors"
              >
                <span className="font-medium text-zinc-900">{name}</span>
                <span className="mx-2 w-px h-3.5 bg-zinc-200" />
                <button
                  type="button"
                  onClick={() =>
                    onChangeCustom(customValues.filter((c) => c !== name))
                  }
                  className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  aria-label={`Remove ${name}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 font-medium text-sm">
            No {title.toLowerCase()} added yet
          </p>
        )}

        {/* Add row - free text, Enter or the + button commits it. */}
        <div className="flex gap-2 items-end pt-1">
          <Input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTyped();
              }
            }}
            placeholder={placeholder}
            className="flex-1 min-w-0 rounded-lg border-zinc-200 h-10"
          />
          <Button
            type="button"
            onClick={addTyped}
            variant="outline"
            className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900 text-zinc-600"
            aria-label={`Add ${title}`}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Suggested skills - the unpicked master list. Clicking adds directly,
          since each suggestion already maps to a known master-skill id. */}
      {suggestions.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 font-semibold">Suggested Skills:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((skill) => (
              <button
                key={skill.id}
                type="button"
                onClick={() => onToggleId(skill.id)}
                className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
              >
                <Plus className="w-3 h-3 mr-1" />
                {skill.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
