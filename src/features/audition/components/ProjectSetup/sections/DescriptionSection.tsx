"use client";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProjectData } from "../ProjectSetup";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";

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
    <FormAccordionSection
      title="Project description"
      description={data.projectDescription}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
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
    </FormAccordionSection>
  );
}
