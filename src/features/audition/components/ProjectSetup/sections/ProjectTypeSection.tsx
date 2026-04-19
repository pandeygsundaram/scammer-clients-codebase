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
import { FormAccordionSection } from "../../Shared/FormAccordionSection";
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
  projectTypes = [],
  error,
}: ProjectTypeSectionProps) {
  return (
    <FormAccordionSection
      title="Project Type"
      description={data.projectType?.name}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
      <div className="space-y-4">
        <Label
          htmlFor="projectType"
          className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed"
        >
          Select project type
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
                  const selectedType = projectTypes?.find((t) => t.id === id);
                  if (selectedType) onFieldChange("projectType", selectedType);
                }}
                disabled={!projectTypes || projectTypes.length === 0}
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

            {!isLoading && (!projectTypes || projectTypes.length === 0) && !error && (
              <p className="text-[11px] text-yellow-600 mt-2">
                No project types available
              </p>
            )}
      </div>
    </FormAccordionSection>
  );
}
