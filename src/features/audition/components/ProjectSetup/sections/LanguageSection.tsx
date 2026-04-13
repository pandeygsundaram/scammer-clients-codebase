"use client";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown, X } from "lucide-react";
import { ProjectData } from "../ProjectSetup";

interface LanguageSectionProps {
  data: ProjectData;
  onToggleItem: (field: keyof ProjectData, value: any) => void;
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
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  languages,
  error,
}: LanguageSectionProps) {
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
              Languages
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
          {data.language && data.language.length > 0 && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {data.language.map((lang) => lang.name).join(", ")}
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
            {isLoading ? (
              <div className="space-y-2">
                <div className="h-4 bg-slate-100 rounded w-1/3 animate-pulse" />
                <div className="grid grid-cols-4 gap-2">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="h-10 bg-slate-100 rounded animate-pulse"
                    />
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

                {data.language && data.language.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3 p-3 rounded-sm border">
                    {data.language.map((lang) => (
                      <div
                        key={lang.id}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {lang.name}
                        </span>

                        <span className="mx-2 w-px h-3 bg-zinc-200" />

                        <button
                          onClick={() => onToggleItem("language", lang)}
                          className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="border rounded-md p-3 bg-white">
                  {languages.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2">
                      {languages.map((language) => (
                        <label
                          key={language.id}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                            data.language?.some(
                              (lang) => lang.id === language.id,
                            )
                              ? "bg-blue-50 border border-blue-300"
                              : "hover:bg-slate-50 border border-transparent"
                          }`}
                        >
                          <Checkbox
                            checked={data.language?.some(
                              (lang) => lang.id === language.id,
                            )}
                            onCheckedChange={() =>
                              onToggleItem("language", language)
                            }
                          />
                          <span>{language.name}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 py-4">
                      No languages available
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
