"use client";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ChevronDown } from "lucide-react";
import { ProjectData } from "../ProjectSetup";

interface ProjectTypeSectionProps {
  data: ProjectData;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  isLoading: boolean;
  projectTypes: any[];
  error?: string | null;
}

export function ProjectTypeSection({
  data,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  projectTypes,
  error,
}: ProjectTypeSectionProps) {
  return (
    <div
      className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
        isExpanded
          ? "shadow-lg shadow-blue-100/50 border-blue-300"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-5 hover:bg-slate-50/70 transition-colors text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] font-semibold text-slate-900 leading-snug">
              Project type
            </span>
            {isComplete && !isExpanded && (
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
              >
                Complete
              </Badge>
            )}
            {isExpanded && (
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
              >
                Active
              </Badge>
            )}
            {!isComplete && !isExpanded && (
              <Badge
                variant="outline"
                className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
              >
                Incomplete
              </Badge>
            )}
          </div>
          {data.projectType && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {data.projectType.name}
            </div>
          )}
        </div>
        <div
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        >
          <ChevronDown className="w-6 h-6 text-slate-400" />
        </div>
      </button>

      {isExpanded && (
        <div className="px-6 pb-6 border-t-2 border-slate-100 bg-linear-to-b from-slate-50/40 to-transparent">
          <div className="pt-3">
            <Label
              htmlFor="projectType"
              className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
            >
              Select your project type
            </Label>

            {error && (
              <div className="mb-3 p-3 bg-red-50 border border-red-300 rounded text-[12px] text-red-700">
                {error}
              </div>
            )}

            {isLoading ? (
              <div className="h-12 bg-slate-100 rounded animate-pulse" />
            ) : (
              <Select
                value={data.projectType?.id || ""}
                onValueChange={(id) => {
                  const selectedType = projectTypes.find((t) => t.id === id);
                  if (selectedType) onFieldChange("projectType", selectedType);
                }}
                disabled={projectTypes.length === 0}
              >
                <SelectTrigger id="projectType" className="h-12 text-[15px]">
                  <SelectValue placeholder="Select a project type" />
                </SelectTrigger>
                <SelectContent>
                  {projectTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {!isLoading && projectTypes.length === 0 && !error && (
              <p className="text-[11px] text-yellow-600 mt-2">
                No project types available
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
