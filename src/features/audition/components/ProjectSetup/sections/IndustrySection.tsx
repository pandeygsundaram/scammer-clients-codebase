"use client";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { ProjectData } from "../ProjectSetup";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";
import { CustomTagInput } from "../../Shared/CustomTagInput";

interface IndustrySectionProps {
  data: ProjectData;
  onToggleItem: (field: keyof ProjectData, value: any) => void;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  isLoading: boolean;
  industries: any[];
  error?: string;
}

export function IndustrySection({
  data,
  onToggleItem,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  industries = [],
  error,
}: IndustrySectionProps) {
  // Build the collapsed description — include custom ones too
  const allSelected = [
    ...(data.industry?.map((ind) => ind.name) ?? []),
    ...(data.customFilmIndustry ?? []),
  ];
  const description = allSelected.length > 0 ? allSelected.join(", ") : undefined;



  return (
    <FormAccordionSection
      title="Film Industry"
      description={description}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
      <div className="pt-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 rounded w-1/3 animate-pulse" />
            <div className="grid grid-cols-3 gap-2">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed">
              Select film industries
            </Label>

            {error && (
              <div className="mb-3 p-3 bg-red-50 border border-red-300 rounded text-[12px] text-red-700">
                {error}
              </div>
            )}

            {/* Selected chips bar */}
            {(data.industry?.length > 0 ||
              (data.customFilmIndustry && data.customFilmIndustry.length > 0)) && (
              <div className="flex flex-wrap gap-2 mb-3 p-3 rounded-sm border">
                {data.industry?.map((ind) => (
                  <div
                    key={ind.id}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm hover:border-zinc-300 transition-colors"
                  >
                    <span className="font-medium text-zinc-900">{ind.name}</span>
                    <span className="mx-2 w-px h-3 bg-zinc-200" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        onToggleItem("industry", ind);
                        if ((ind as any).is_custom) {
                          onFieldChange("customFilmIndustry", []);
                        }
                      }}
                      className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {data.customFilmIndustry?.map((customInd, idx) => (
                  <div
                    key={`custom-${idx}`}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 bg-blue-50 border border-blue-200 rounded-sm text-sm shadow-sm hover:border-blue-300 transition-colors"
                  >
                    <span className="font-medium text-blue-900">{customInd}</span>
                    <span className="mx-2 w-px h-3 bg-blue-200" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        const newArr = data.customFilmIndustry!.filter((s) => s !== customInd);
                        onFieldChange("customFilmIndustry", newArr);
                      }}
                      className="p-0.5 text-blue-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Checkbox grid + "Add other" input below */}
            <div className="border rounded-md p-3 bg-white">
              {industries && industries.length > 0 ? (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {industries
                      .filter((industry) => !industry.is_custom)
                      .map((industry) => {
                        const isChecked = data.industry?.some((ind) => ind.id === industry.id);
                        return (
                          <label
                            key={industry.id}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                              isChecked
                                ? "bg-blue-50 border border-blue-300"
                                : "hover:bg-slate-50 border border-transparent"
                            }`}
                          >
                            <Checkbox
                              checked={!!isChecked}
                              onCheckedChange={() => onToggleItem("industry", industry)}
                            />
                            <span>{industry.name}</span>
                          </label>
                        );
                      })}
                  </div>

                  {/* Full-width "Add other" input — shown when API has an is_custom item */}
                  {industries.some((ind) => ind.is_custom) && (
                    <div className="mt-2">
                      <CustomTagInput
                        values={data.customFilmIndustry ?? []}
                        onChange={(vals) => onFieldChange("customFilmIndustry", vals)}
                        placeholder="Add other..."
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-slate-500 py-4">
                  No industries available
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </FormAccordionSection>
  );
}
