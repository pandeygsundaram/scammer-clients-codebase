"use client";

import { Badge } from "../../ui/badge";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { ChevronDown } from "lucide-react";
import { ProjectData } from "../ProjectSetup";

interface DescriptionSectionProps {
  data: ProjectData;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  characterCount: number;
  descriptionPlaceholder: string;
  descriptionHint: string;
}

export function DescriptionSection({
  data,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
  characterCount,
  descriptionPlaceholder,
  descriptionHint,
}: DescriptionSectionProps) {
  return (
    <div
      className={`group border-2 rounded-2xl bg-white overflow-hidden transition-all duration-200 ${
        isExpanded
          ? "shadow-xl shadow-blue-100/60 border-blue-300 ring-2 ring-blue-100"
          : "border-slate-200 hover:border-slate-300 hover:shadow-lg"
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-5 p-6 hover:bg-slate-50/70 transition-colors text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <span className="text-[17px] font-semibold text-slate-900 leading-tight">
              Project description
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
          {data.projectDescription && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 leading-relaxed line-clamp-2">
              {data.projectDescription}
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
        <div className="px-6 pb-6 border-t-2 border-slate-100 bg-gradient-to-b from-slate-50/40 to-transparent">
          <div className="pt-6">
            <Label
              htmlFor="description"
              className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
            >
              Project description
            </Label>
            <Textarea
              id="description"
              placeholder={descriptionPlaceholder}
              value={data.projectDescription}
              onChange={(e) =>
                onFieldChange("projectDescription", e.target.value)
              }
              className="min-h-[180px] text-[14px] leading-relaxed resize-none"
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-[11px] text-slate-500 leading-tight">
                {descriptionHint}
              </p>
              <p className="text-[11px] text-slate-500 leading-tight">
                {characterCount} / 2000 characters
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
