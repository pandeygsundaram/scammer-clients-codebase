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
import { ProjectData } from "../ProjectSetup";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";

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
    <FormAccordionSection
      title="Project Status"
      description={data.filmStatus ? data.filmStatus.charAt(0).toUpperCase() + data.filmStatus.slice(1).replace(/_/g, ' ') : undefined}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
      <div className="pt-0">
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
    </FormAccordionSection>
  );
}
