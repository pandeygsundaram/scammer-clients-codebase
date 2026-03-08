"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/cast-crew/ui/card";
import { Checkbox } from "@/components/cast-crew/ui/checkbox";
import { Badge } from "@/components/cast-crew/ui/badge";
import { Button } from "@/components/cast-crew/ui/button";
import { Separator } from "@/components/cast-crew/ui/seperator";
import { Code, Settings, X } from "lucide-react";
import { api } from "@/shared/lib/api/client";
import { ProfileSectionCard } from "@/components/cast-crew/lib/custom-ui/ProfileSectionCard";

/* -------------------- SOFTWARE TABS CONFIG -------------------- */

const SOFTWARE_TABS = [
  { key: "video", label: "Video Editing Software" },
  { key: "vfx", label: "VFX & Motion Graphics Software" },
  { key: "color", label: "Color Grading Software" },
  { key: "audio", label: "Audio / Sound Software" },
  { key: "design", label: "Graphic Design Software" },
  { key: "production", label: "Production & Management Software" },
  { key: "camera", label: "Camera & Technical Software" },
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
          map[item.code] = item.software_list || [];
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
    <div className="space-y-6 px-6 pt-6">
      {/* SELECTED SOFTWARE */}
      {formData.software_experience?.length > 0 && (
        <div className="pb-3 border-b rounded">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-zinc-700">
              Selected Software ({formData.software_experience.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-red-600"
              onClick={clearAll}
            >
              Clear All
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.software_experience.map((id) => (
              <div
                key={id}
                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm group hover:border-zinc-300 transition-colors"
              >
                <span className="font-medium text-zinc-900">
                  {getSoftwareNameById(id)}
                </span>

                <button
                  onClick={() => toggleSkill(id)}
                  className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  aria-label={`Remove ${getSoftwareNameById(id)}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORY TABS (EXACT SAME STYLE) */}
      <div className="border-b border-zinc-200">
        <div className="flex items-center overflow-x-auto no-scrollbar">
          {SOFTWARE_TABS.map((tab, index) => (
            <div key={tab.key} className="flex items-center shrink-0">
              <button
                onClick={() => setActiveTab(tab.key)}
                className={`relative px-8 pb-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  activeTab === tab.key
                    ? "text-[#007FFF]"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007FFF] rounded-t-full" />
                )}
              </button>
              {index < SOFTWARE_TABS.length - 1 && (
                <div className="h-4 w-px bg-zinc-300" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SOFTWARE LIST */}
      <div className="">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-zinc-900 font-medium text-sm">
            {SOFTWARE_TABS.find((t) => t.key === activeTab)?.label}
          </h4>
          <button
            onClick={toggleSelectAllForActiveTab}
            className="border border-zinc-100 font-medium px-2 rounded-sm text-xs bg-zinc-50/80 p-0.5 text-gray-500/90 hover:bg-zinc-100 transition"
          >
            {activeSoftwareList.every((tool: any) =>
              formData.software_experience?.includes(tool.id),
            )
              ? "Unselect all"
              : "Select all that apply"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {activeSoftwareList.map((tool: any) => {
            const selected = isSelected(tool.id);

            return (
              <label
                key={tool.id}
                className={`relative flex items-center justify-between px-3 py-2 rounded-lg border transition-all cursor-pointer select-none ${
                  selected
                    ? "border-gray-100 bg-zinc-50/50 shadow-sm"
                    : "border-zinc-200 bg-white hover:shadow-sm"
                }`}
              >
                <span className="text-sm font-medium text-zinc-900">
                  {tool.name}
                </span>

                <Checkbox
                  checked={selected}
                  onCheckedChange={() => toggleSkill(tool.id)}
                  className={`w-4 h-4 transition-colors ${
                    selected
                      ? "data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]"
                      : ""
                  }`}
                />
              </label>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* INFO */}
      <div className="bg-blue-50/50 rounded-lg border border-blue-100 p-3 flex items-start gap-2.5">
        <div className="w-8 h-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center border border-[#007FFF]/20">
          <Code className="w-4 h-4 text-[#007FFF]" />
        </div>
        <div>
          <h5 className="text-[#007FFF] font-medium text-xs uppercase tracking-wide mb-0.5">
            Software Proficiency
          </h5>
          <p className="text-blue-700/80 text-xs leading-relaxed">
            Select the professional software tools you are certified to use.
            This helps productions match you with the right technical stack.
          </p>
        </div>
      </div>
    </div>
  );
}
