"use client";

import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { HelpCircle, ChevronDown, X } from "lucide-react";
import { ProjectData } from "../ProjectSetup";

interface GenreSectionProps {
  data: ProjectData;
  // onFieldChange: (field: keyof ProjectData, value: any) => void;
  onToggleItem: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
  isLoading: boolean;
  genres: any[];
  error?: string;
  projectType: unknown;
  genreLabel: string;
}

export function GenreSection({
  data,
  onToggleItem,
  isExpanded,
  onToggle,
  isComplete,
  isLoading,
  genres,
  error,
  projectType,
  genreLabel,
}: GenreSectionProps) {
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
              Genres/Categories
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
          {data.genre && data.genre?.length > 0 && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {data.genre
                .slice(0, 3)
                .map((g) => g.name)
                .join(", ")}
              {data.genre.length > 3 ? "..." : ""}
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
            {!projectType ? (
              <div className="text-center py-6 text-slate-500">
                <p className="text-[14px] font-medium mb-1">
                  Select a project type first
                </p>
                <p className="text-[12px]">
                  {genreLabel} will be loaded based on your project type
                </p>
              </div>
            ) : isLoading ? (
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
                <Label className="text-[14px] font-semibold text-slate-800 mb-2.5 block leading-relaxed flex items-center gap-1.5">
                  Select multiple genres
                  <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                </Label>

                {error && (
                  <div className="mb-3 p-3 bg-red-50 border border-red-300 rounded text-[12px] text-red-700">
                    {error}
                  </div>
                )}

                {/* Selected Genres */}
                {data.genre && data.genre.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-0 p-3 rounded-sm border">
                    {data.genre.map((g) => (
                      <div
                        key={g.id}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-sm text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {g.name}
                        </span>

                        <span className="mx-2 w-px h-3 bg-zinc-200" />

                        {/* If you don't have experience/meta for genre, show a small tag */}
                        {/* <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                          Genre
                        </span> */}

                        <button
                          onClick={() => onToggleItem("genre", g)}
                          className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Genre Grid */}
                <div className="mt-3 border rounded-md p-3 bg-white max-h-[280px] overflow-y-auto">
                  {genres?.length > 0 ? (
                    <div className="grid grid-cols-4 gap-2">
                      {genres.map((genre) => (
                        <label
                          key={genre.id}
                          className={`flex items-center gap-2 p-2 rounded cursor-pointer transition-all text-[13px] ${
                            data.genre?.some((g) => g.id === genre.id)
                              ? "bg-blue-50 border border-blue-300"
                              : "hover:bg-slate-50 border border-transparent"
                          }`}
                        >
                          <Checkbox
                            checked={data.genre?.some((g) => g.id === genre.id)}
                            onCheckedChange={() => onToggleItem("genre", genre)}
                          />
                          <span>{genre.name}</span>
                        </label>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-slate-500 py-4">
                      No genres available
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
