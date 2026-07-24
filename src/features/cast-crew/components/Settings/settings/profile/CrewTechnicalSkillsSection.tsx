"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Check, ChevronDown, Code2, Plus, X } from "lucide-react";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type {
  CrewProfileFormData,
  ProficiencyItem,
} from "@/features/cast-crew/types/crewProfile";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

// Per-item proficiency levels for the software chips. Free-form on the BE
// (stored inside the JSON blob), so these are FE-defined labels.
const SOFTWARE_LEVELS = ["Basic", "Intermediate", "Expert"];
const DEFAULT_LEVEL = "Basic";

interface CrewTechnicalSkillsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

type SoftwareItem = { id: string; name: string };
type SoftwareCategory = {
  id: string;
  code: string;
  name: string;
  software_list: SoftwareItem[];
};

// Session cache so the master list survives tab-switch remounts - and so
// the selected chips can resolve their UUID → display name on the very
// first render after a remount (otherwise they'd flash blank).
let softwareCache: SoftwareCategory[] | null = null;

export function CrewTechnicalSkillsSection({
  formData,
  onFormDataChange,
}: CrewTechnicalSkillsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [categories, setCategories] = useState<SoftwareCategory[]>(
    softwareCache ?? [],
  );
  const [activeTab, setActiveTab] = useState<string>(
    softwareCache?.[0]?.code ?? "",
  );
  const [newOther, setNewOther] = useState("");
  // Top add-row: proficiency level applied to items added from the grid or
  // via the quick-add input, plus the quick-add text itself.
  const [currentLevel, setCurrentLevel] = useState(DEFAULT_LEVEL);
  const [typed, setTyped] = useState("");

  // Built-in selections: an array of { id, expertise_level }. `selectedIds`
  // is the id-only view the grid checkboxes use.
  const selectedItems = ((formData as any).software_experience ??
    []) as ProficiencyItem[];
  const selectedIds = selectedItems.map((s) => s.id);

  // `other_software` is persisted as a single comma-separated string;
  // we present it as removable chips.
  const others = useMemo(
    () =>
      String((formData as any).other_software ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [(formData as any).other_software],
  );

  // Load the software master list (categories + per-category software).
  useEffect(() => {
    if (softwareCache) return;

    const unwrap = (res: any): any[] => {
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      if (Array.isArray(res?.data)) return res.data;
      if (Array.isArray(res)) return res;
      return [];
    };

    (async () => {
      try {
        const res: any = await api.get(
          "/audition-projects/software-requirements/?paginate=False",
        );
        const list = unwrap(res) as SoftwareCategory[];
        if (list.length) {
          softwareCache = list;
          setCategories(list);
          setActiveTab((prev) => prev || list[0].code);
        }
      } catch (err) {
        console.error("Failed to load software requirements", err);
      }
    })();
  }, []);

  // Resolve a selected UUID → display name across all categories.
  const idToName = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) =>
      c.software_list.forEach((s) => {
        map[s.id] = s.name;
      }),
    );
    return map;
  }, [categories]);

  const activeCategory = categories.find((c) => c.code === activeTab);

  const toggleSoftware = (id: string) => {
    const next = selectedItems.some((s) => s.id === id)
      ? selectedItems.filter((s) => s.id !== id)
      : [...selectedItems, { id, expertise_level: currentLevel }];
    onFormDataChange({ software_experience: next } as any);
  };

  const writeOthers = (arr: string[]) => {
    onFormDataChange({ other_software: arr.join(", ") } as any);
  };

  const addOther = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    if (others.some((o) => o.toLowerCase() === name.toLowerCase())) return;
    writeOthers([...others, name]);
    setNewOther("");
  };

  const removeOther = (name: string) => {
    writeOthers(others.filter((o) => o !== name));
  };

  // Quick-add from the top row. If the typed name matches a master-list
  // software, select it (with the current level); otherwise add it as a
  // free-text "other" software.
  const addTyped = () => {
    const name = typed.trim();
    if (!name) return;
    const matchId = Object.keys(idToName).find(
      (id) => idToName[id].toLowerCase() === name.toLowerCase(),
    );
    if (matchId) {
      if (!selectedItems.some((s) => s.id === matchId)) {
        onFormDataChange({
          software_experience: [
            ...selectedItems,
            { id: matchId, expertise_level: currentLevel },
          ],
        } as any);
      }
    } else if (!others.some((o) => o.toLowerCase() === name.toLowerCase())) {
      writeOthers([...others, name]);
    }
    setTyped("");
  };

  const isCompleted = useMemo(
    () => selectedIds.length > 0 || others.length > 0,
    [selectedIds.length, others.length],
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header - same chrome as every other section card */}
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
            {/* Selected software chips (built-in + free-text others) */}
            {(selectedIds.length > 0 || others.length > 0) && (
              <div className="flex flex-wrap gap-2">
                {selectedItems.map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
                  >
                    <span className="font-medium text-zinc-900">
                      {idToName[item.id] ?? "…"}
                    </span>
                    {/* name | LEVEL | × - mirrors the Cast skill chips */}
                    <span className="mx-2 w-px h-3 bg-zinc-200" />
                    <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                      {item.expertise_level || DEFAULT_LEVEL}
                    </span>
                    <span className="mx-2 w-px h-3.5 bg-zinc-200" />
                    <button
                      type="button"
                      onClick={() => toggleSoftware(item.id)}
                      className="p-0.5 text-zinc-400 hover:text-red-600 rounded-full transition-colors"
                      aria-label={`Remove ${idToName[item.id] ?? "software"}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
                {others.map((name) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
                  >
                    <span className="font-medium text-zinc-900">{name}</span>
                    <span className="text-zinc-200">|</span>
                    <button
                      type="button"
                      onClick={() => removeOther(name)}
                      className="p-0.5 text-zinc-400 hover:text-red-600 rounded-full transition-colors"
                      aria-label={`Remove ${name}`}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Quick-add row: type a software name + pick the proficiency
                level + Add. The level also applies to items ticked in the
                grid below. */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTyped();
                  }
                }}
                placeholder="e.g., DaVinci Resolve, Adobe Premiere Pro..."
                className="flex-1 min-w-0 h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 transition-all"
              />
              <div className="relative sm:w-44 shrink-0">
                <select
                  value={currentLevel}
                  onChange={(e) => setCurrentLevel(e.target.value)}
                  aria-label="Proficiency level"
                  className="appearance-none w-full h-12 pl-4 pr-10 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-900 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10"
                >
                  {SOFTWARE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              </div>
              <Button
                type="button"
                onClick={addTyped}
                className="h-12 shrink-0 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-5 gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>

            {/* Category tabs (from the API) - stretched to fill the
                section width, with thin separators between them. */}
            {categories.length > 0 && (
              <div className="flex items-stretch w-full border-b border-zinc-200 overflow-x-auto overflow-y-hidden">
                {categories.map((c, i) => {
                  const active = c.code === activeTab;
                  return (
                    <Fragment key={c.id}>
                      {i > 0 && (
                        <span className="self-center w-px h-4 bg-zinc-200 shrink-0" />
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveTab(c.code)}
                        className={cn(
                          "flex-1 px-2 py-2.5 text-sm font-bold whitespace-nowrap text-center border-b-2 -mb-px transition-colors",
                          active
                            ? "text-[#2D6BE3] border-[#2D6BE3]"
                            : "text-zinc-400 border-transparent hover:text-zinc-600",
                        )}
                      >
                        {c.name}
                      </button>
                    </Fragment>
                  );
                })}
              </div>
            )}

            {/* Active tab content - software multi-select grid */}
            {activeCategory && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-zinc-900">
                    {activeCategory.name} Software
                  </h4>
                  <span className="text-xs font-medium text-zinc-400">
                    Select all that apply
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeCategory.software_list.map((sw) => {
                    const selected = selectedIds.includes(sw.id);
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setTyped(sw.name)}
                        className={cn(
                          "flex items-center gap-3 pl-4 pr-3 py-3 rounded-xl border text-left text-sm font-medium transition-all",
                          selected
                            ? "bg-zinc-50 border-zinc-300 text-zinc-900 shadow-sm"
                            : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300",
                        )}
                      >
                        <span className="truncate flex-1">{sw.name}</span>
                        {/* Divider before the checkbox */}
                        <span className="w-px h-8 bg-zinc-200 shrink-0" />
                        <span
                          className={cn(
                            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                            selected
                              ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
                              : "border-zinc-300",
                          )}
                        >
                          {selected && (
                            <Check className="h-3.5 w-3.5" strokeWidth={3} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Add Other Software - free text, persisted to `other_software` */}
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 block mb-2">
                Add Other Software
              </label>
              <div className="flex gap-2 items-stretch">
                <input
                  type="text"
                  value={newOther}
                  onChange={(e) => setNewOther(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addOther(newOther);
                    }
                  }}
                  placeholder="Type software name and press Enter..."
                  className="flex-1 min-w-0 h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 transition-all"
                />
                <Button
                  type="button"
                  onClick={() => addOther(newOther)}
                  className="rounded-xl h-12 w-12 p-0 bg-[#2D6BE3] hover:bg-[#245AC4] text-white shrink-0"
                  aria-label="Add software"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Info box */}
            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3">
              <Code2 className="w-5 h-5 text-[#2D6BE3] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#2D6BE3] mb-1">
                  Software Proficiency
                </p>
                <p className="text-sm text-[#2D6BE3]/80 leading-relaxed">
                  Select the software tools you are comfortable using in a
                  professional environment. You can list your physical
                  equipment inventory in the next section.
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
