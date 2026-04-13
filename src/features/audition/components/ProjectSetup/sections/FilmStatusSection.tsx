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

interface FilmStatusSectionProps {
  data: ProjectData;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  isLoading: boolean;
  statuses: any[];
  error?: string;
}

export function FilmStatusSection({
  data,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  statuses,
  error,
}: FilmStatusSectionProps) {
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
              {"Project Status"}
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
          {data.filmStatus && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {data.filmStatus}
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
          <div className="pt-3">
            <Label
              htmlFor="filmStatus"
              className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
            >
              Current project status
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
                value={data.filmStatus}
                onValueChange={(status: any) => {
                  const selectedStatus: any = statuses.find(
                    (s) => s.id === status,
                  );
                  if (selectedStatus)
                    onFieldChange("filmStatus", selectedStatus.id);
                }}
                disabled={statuses.length === 0}
              >
                <SelectTrigger id="filmStatus" className="h-12 text-[15px]">
                  <SelectValue placeholder="Select a status" />
                </SelectTrigger>
                <SelectContent>
                  {statuses.map((status) => (
                    <SelectItem key={status.id} value={status.id}>
                      {status.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {!isLoading && statuses.length === 0 && !error && (
              <p className="text-[11px] text-yellow-600 mt-2">
                No statuses available
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
