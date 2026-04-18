"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/seperator";
import { Code, Settings, X } from "lucide-react";
import { api } from "@/lib/api/client";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";

/* -------------------- SOFTWARE TABS CONFIG -------------------- */

const SOFTWARE_TABS = [
  { key: "video", label: "Video Editing" },
  { key: "vfx", label: "VFX & Motion Graphics" },
  { key: "color", label: "Color Grading" },
  { key: "audio", label: "Audio / Sound" },
  { key: "design", label: "Graphic Design" },
  { key: "production", label: "Production & Management" },
  { key: "camera", label: "Camera & Technical" },
];

/* -------------------- PROPS -------------------- */

interface Props {
  formData: {
    software_experience: string[];
  };
  onFormDataChange: (data: Partial<any>) => void;
}

/* -------------------- COMPONENT -------------------- */

export function CrewTechnicalSkillsSection({
  formData,
  onFormDataChange,
}: Props) {
  const [softwareMap, setSoftwareMap] = useState<Record<string, any[]>>({});
  const [activeTab, setActiveTab] = useState<string>("video");

  /* -------------------- FETCH SOFTWARE -------------------- */

  useEffect(() => {
    const fetchSoftware = async () => {
      try {
        const res: any = await api.get(
          "/audition-projects/software-requirements/?paginate=False",
        );

        const map: Record<string, any[]> = {};
        res.results.forEach((item: any) => {
          map[item.code.toLowerCase()] = item.software_list || [];
        });

        setSoftwareMap(map);
      } catch (err) {
        console.error("Failed to load software requirements", err);
      }
    };

    fetchSoftware();
  }, []);

  /* -------------------- LOOKUP MAP (ID → NAME) -------------------- */

  const softwareNameMap = useMemo(() => {
    const map = new Map<string, string>();
    Object.values(softwareMap).forEach((list) => {
      list.forEach((tool: any) => {
        map.set(tool.id, tool.name);
      });
    });
    return map;
  }, [softwareMap]);

  const getSoftwareNameById = (id: string) => softwareNameMap.get(id) ?? id;

  /* -------------------- HELPERS -------------------- */

  const isSelected = (id: string) => formData.software_experience?.includes(id);

  const toggleSkill = (id: string) => {
    const current = formData.software_experience || [];

    onFormDataChange({
      software_experience: current.includes(id)
        ? current.filter((s) => s !== id)
        : [...current, id],
    });
  };

  const toggleSelectAllForActiveTab = () => {
    const current = formData.software_experience || [];
    const activeIds = activeSoftwareList.map((tool: any) => tool.id);

    const allSelected = activeIds.every((id) => current.includes(id));

    if (allSelected) {
      // Unselect all in this tab
      onFormDataChange({
        software_experience: current.filter((id) => !activeIds.includes(id)),
      });
    } else {
      // Select all in this tab (avoid duplicates)
      const merged = Array.from(new Set([...current, ...activeIds]));
      onFormDataChange({
        software_experience: merged,
      });
    }
  };

  const clearAll = () => {
    onFormDataChange({ software_experience: [] });
  };

  const activeSoftwareList = softwareMap[activeTab] || [];

  /* -------------------- UI -------------------- */

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* SELECTED SOFTWARE */}
      {formData.software_experience?.length > 0 && (
        <div className="p-4 bg-zinc-50/50 rounded-2xl border border-zinc-100">
          <div className="flex items-center justify-between mb-3 px-1">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">
              Selected Proficiency ({formData.software_experience.length})
            </h4>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 px-3 font-semibold rounded-lg transition-all"
              onClick={clearAll}
            >
              Clear All
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.software_experience.map((id) => (
              <div
                key={id}
                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-xl text-sm shadow-sm group hover:border-[#007FFF]/30 hover:shadow-md transition-all duration-200"
              >
                <span className="font-semibold text-zinc-800">
                  {getSoftwareNameById(id)}
                </span>

                <button
                  onClick={() => toggleSkill(id)}
                  className="ml-2.5 p-1 text-zinc-300 hover:text-red-500 transition-colors"
                  aria-label={`Remove ${getSoftwareNameById(id)}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORY TABS */}
      <div className="relative border-b border-zinc-100 px-1">
        <div className="flex items-center overflow-x-auto no-scrollbar gap-2 sm:gap-6 pb-px">
          {SOFTWARE_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative pb-4 text-sm font-bold transition-all whitespace-nowrap px-2 outline-none",
                activeTab === tab.key
                  ? "text-[#007FFF]"
                  : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#007FFF] rounded-full animate-in zoom-in-y duration-300" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* SOFTWARE LIST */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-zinc-900 font-bold text-base flex items-center gap-2">
            <Settings className="w-4 h-4 text-blue-500" />
            {SOFTWARE_TABS.find((t) => t.key === activeTab)?.label}
          </h4>
          <button
            onClick={toggleSelectAllForActiveTab}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-[#007FFF] bg-blue-50 hover:bg-blue-100 transition-all border border-blue-100"
          >
            {activeSoftwareList.every((tool: any) =>
              formData.software_experience?.includes(tool.id),
            )
              ? "Unselect all"
              : "Select all Tools"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {activeSoftwareList.length > 0 ? (
            activeSoftwareList.map((tool: any) => {
              const selected = isSelected(tool.id);

              return (
                <label
                  key={tool.id}
                  className={cn(
                    "flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-all duration-300 cursor-pointer select-none group",
                    selected
                      ? "border-[#007FFF]/20 bg-blue-50/30 ring-1 ring-[#007FFF]/10 shadow-sm"
                      : "border-zinc-100 bg-white hover:border-[#007FFF]/20 hover:bg-zinc-50/30"
                  )}
                >
                  <span className={cn(
                    "text-sm font-bold transition-colors",
                    selected ? "text-[#007FFF]" : "text-zinc-700 group-hover:text-zinc-900"
                  )}>
                    {tool.name}
                  </span>

                  <Checkbox
                    checked={selected}
                    onCheckedChange={() => toggleSkill(tool.id)}
                    className={cn(
                      "w-4.5 h-4.5 rounded-md border-zinc-200 transition-all",
                      selected ? "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF] scale-110 shadow-sm" : "group-hover:border-blue-400"
                    )}
                  />
                </label>
              );
            })
          ) : (
            <div className="col-span-full py-12 flex flex-col items-center justify-center bg-zinc-50/50 rounded-3xl border border-dashed border-zinc-200">
              <Loader2 className="w-8 h-8 text-zinc-300 animate-spin mb-3" />
              <p className="text-zinc-400 font-medium text-sm">Working on loading tools...</p>
            </div>
          )}
        </div>
      </div>

      <Separator />

      {/* INFO BOX */}
      <div className="bg-gradient-to-r from-blue-50/80 to-indigo-50/80 rounded-2xl border border-blue-100/50 p-5 flex items-start gap-4">
        <div className="w-10 h-10 shrink-0 rounded-xl bg-white shadow-sm flex items-center justify-center border border-blue-100 animate-pulse">
          <Code className="w-5 h-5 text-[#007FFF]" />
        </div>
        <div className="space-y-1">
          <h5 className="text-[#007FFF] font-bold text-xs uppercase tracking-widest">
            Expertise & Technical Stack
          </h5>
          <p className="text-blue-800/70 text-sm leading-relaxed font-medium">
            Highlighting your professional software proficiency helps productions find matches with their specific pipeline requirements. Select all tools you are fully competent in.
          </p>
        </div>
      </div>
    </div>
  );
}

