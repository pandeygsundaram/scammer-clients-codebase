"use client";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import { ProjectData } from "../ProjectSetup";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";
import { CustomTagInput } from "../../Shared/CustomTagInput";

interface LanguageSectionProps {
  data: ProjectData;
  onToggleItem: (field: keyof ProjectData, value: any) => void;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  isLoading: boolean;
  languages: any[];
  error?: string;
}

export function LanguageSection({
  data,
  onToggleItem,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  languages = [],
  error,
}: LanguageSectionProps) {
  // Build the collapsed description — include custom ones too
  const allSelected = [
    ...(data.language?.map((lang) => lang.name) ?? []),
    ...(data.customLanguage ?? []),
  ];
  const description = allSelected.length > 0 ? allSelected.join(", ") : undefined;



  return (
    <FormAccordionSection
      title="Languages"
      description={description}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
      <div className="pt-0">
        {isLoading ? (
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 rounded w-1/3 animate-pulse" />
            <div className="grid grid-cols-4 gap-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
              ))}
            </div>
          </div>
        ) : (
          <>
            <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed">
              Select languages
            </Label>

            {error && (
              <div className="mb-3 p-3 bg-red-50 border border-red-300 rounded text-[12px] text-red-700">
                {error}
              </div>
            )}

            {/* Selected chips bar */}
            {(data.language?.length > 0 ||
              (data.customLanguage && data.customLanguage.length > 0)) && (
              <div className="flex flex-wrap gap-2 mb-3 p-3 rounded-sm border">
                {data.language?.map((lang) => (
                  <div
                    key={lang.id}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm hover:border-zinc-300 transition-colors"
                  >
                    <span className="font-medium text-zinc-900">{lang.name}</span>
                    <span className="mx-2 w-px h-3 bg-zinc-200" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        onToggleItem("language", lang);
                        if ((lang as any).is_custom) {
                          onFieldChange("customLanguage", []);
                        }
                      }}
                      className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {data.customLanguage?.map((customLang, idx) => (
                  <div
                    key={`custom-${idx}`}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 bg-blue-50 border border-blue-200 rounded-sm text-sm shadow-sm hover:border-blue-300 transition-colors"
                  >
                    <span className="font-medium text-blue-900">{customLang}</span>
                    <span className="mx-2 w-px h-3 bg-blue-200" />
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        const newArr = data.customLanguage!.filter((s) => s !== customLang);
                        onFieldChange("customLanguage", newArr);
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
              {languages && languages.length > 0 ? (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {languages
                      .filter((language) => !language.is_custom)
                      .map((language) => {
                        const isChecked = data.language?.some((lang) => lang.id === language.id);
                        return (
                          <label
                            key={language.id}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                              isChecked
                                ? "bg-blue-50 border border-blue-300"
                                : "hover:bg-slate-50 border border-transparent"
                            }`}
                          >
                            <Checkbox
                              checked={!!isChecked}
                              onCheckedChange={() => onToggleItem("language", language)}
                            />
                            <span>{language.name}</span>
                          </label>
                        );
                      })}
                  </div>

                  {/* Full-width "Add other" input — shown when API has an is_custom item */}
                  {languages.some((lang) => lang.is_custom) && (
                    <div className="mt-2">
                      <CustomTagInput
                        values={data.customLanguage ?? []}
                        onChange={(vals) => onFieldChange("customLanguage", vals)}
                        placeholder="Add other..."
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center text-slate-500 py-4">
                  No languages available
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </FormAccordionSection>
  );
}
