"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Code2, Plus, X } from "lucide-react";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewTechnicalSkillsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// Fixed OS options. Stored as the lowercase id; the label is shown next
// to each checkbox in the UI.
const OS_OPTIONS = [
  { id: "macos", label: "macOS" },
  { id: "windows", label: "Windows" },
  { id: "linux", label: "Linux" },
];

export function CrewTechnicalSkillsSection({
  formData,
  onFormDataChange,
}: CrewTechnicalSkillsSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [newTool, setNewTool] = useState("");

  const tools = ((formData as any).software_tools ?? []) as string[];
  const operatingSystems = ((formData as any).operating_systems ??
    []) as string[];
  const codingLanguages = ((formData as any).coding_languages ?? "") as string;

  const addTool = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    if (tools.some((t) => t.toLowerCase() === name.toLowerCase())) return;
    onFormDataChange({ software_tools: [...tools, name] } as any);
    setNewTool("");
  };

  const removeTool = (name: string) => {
    onFormDataChange({
      software_tools: tools.filter((t) => t !== name),
    } as any);
  };

  const handleAddKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTool(newTool);
    }
  };

  const toggleOs = (id: string) => {
    const next = operatingSystems.includes(id)
      ? operatingSystems.filter((o) => o !== id)
      : [...operatingSystems, id];
    onFormDataChange({ operating_systems: next } as any);
  };

  // Software & Tools is the only required field (the `*` in the design).
  // OS + coding are optional supplementary signals.
  const isCompleted = useMemo(() => tools.length > 0, [tools.length]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Code2 className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Technical Skills &amp; Software Proficiency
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
            {/* Software & Tools (required) — chip picker */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Software &amp; Tools{" "}
                <span className="text-red-500 font-bold">*</span>
              </label>

              {tools.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {tools.map((name) => (
                    <span
                      key={name}
                      className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                    >
                      <span className="font-medium text-zinc-900">{name}</span>
                      <button
                        type="button"
                        onClick={() => removeTool(name)}
                        className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        aria-label={`Remove ${name}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 items-stretch">
                <input
                  type="text"
                  value={newTool}
                  onChange={(e) => setNewTool(e.target.value)}
                  onKeyDown={handleAddKey}
                  placeholder="e.g., Adobe Premiere, Avid, Pro Tools, Blender, After Effects..."
                  className="flex-1 min-w-0 h-11 rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
                />
                <Button
                  type="button"
                  onClick={() => addTool(newTool)}
                  variant="outline"
                  className="rounded-xl h-11 px-4 border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
                  aria-label="Add tool"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <p className="text-xs text-zinc-500 mt-2">
                Add all software, tools, and technical systems you&rsquo;re
                proficient with
              </p>
            </div>

            {/* Operating Systems (checkboxes) + Coding / Programming (text) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {/* Operating Systems */}
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-2">
                  Operating Systems
                </label>
                <div className="flex flex-wrap gap-x-6 gap-y-2 h-11 items-center">
                  {OS_OPTIONS.map((os) => {
                    const checked = operatingSystems.includes(os.id);
                    return (
                      <button
                        key={os.id}
                        type="button"
                        onClick={() => toggleOs(os.id)}
                        className="inline-flex items-center gap-2 group"
                      >
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                            checked
                              ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
                              : "bg-white border-zinc-300 group-hover:border-zinc-400",
                          )}
                        >
                          {checked && (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          )}
                        </span>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            checked ? "text-zinc-900" : "text-zinc-700",
                          )}
                        >
                          {os.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Coding / Programming */}
              <TextField
                label="Coding / Programming (if applicable)"
                placeholder="e.g., Python, JavaScript, MEL"
                value={codingLanguages}
                onChange={(e) =>
                  onFormDataChange({
                    coding_languages: e.target.value,
                  } as any)
                }
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
