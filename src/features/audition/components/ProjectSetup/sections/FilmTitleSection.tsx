"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, ChevronDown } from "lucide-react";
import { ProjectData } from "../ProjectSetup";

interface FilmTitleSectionProps {
  data: ProjectData;
  onFieldChange: (field: keyof ProjectData, value: any) => void;
  isExpanded: boolean;
  onToggle: () => void;
  isComplete: boolean;
}

export function FilmTitleSection({
  data,
  onFieldChange,
  isExpanded,
  onToggle,
  isComplete,
}: FilmTitleSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);

  console.log("Project DATA:- ", data);

  const handleImageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        return;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        return;
      }

      // Store the file object
      onFieldChange("posterImage", file);

      // Create preview for UI
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    if (!data.posterImage) {
      setImagePreview(null);
      return;
    }

    // If coming from API (string URL)
    if (typeof data.posterImage === "string") {
      setImagePreview(data.posterImage);
      return;
    }

    // If user uploaded new file
    if (data.posterImage instanceof File) {
      const objectUrl = URL.createObjectURL(data.posterImage);
      setImagePreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }
  }, [data.posterImage]);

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
              Film/Project name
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

          {data.filmTitle && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {data.filmTitle}
            </div>
          )}
        </div>

        <div
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        >
          <ChevronDown className="w-5 h-5 text-slate-400" />
        </div>
      </button>

      {isExpanded && (
        <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/30">
          <div className="pt-3 grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Label
                htmlFor="filmTitle"
                className="text-sm font-semibold text-slate-700 mb-2 block leading-normal"
              >
                Film/Project Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="filmTitle"
                placeholder="Enter full movie/project name"
                value={data.filmTitle}
                onChange={(e) => onFieldChange("filmTitle", e.target.value)}
                className="h-11 text-[14px] font-normal border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 leading-tight">
                {data.filmTitle.length} / 256 characters
              </p>
            </div>
            <div>
              <Label
                htmlFor="posterImage"
                className="text-sm font-semibold text-slate-700 mb-2 block leading-normal"
              >
                Poster/Image
              </Label>
              {imagePreview && (
                <div className="mb-2 relative w-full h-[100px] bg-slate-100 rounded-lg overflow-hidden border border-slate-300">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview("");
                      onFieldChange("posterImage", null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded p-1 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>
              )}

              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                id="posterImage"
                accept="image/*"
                onChange={handleImageInputChange}
                className="hidden"
              />

              {/* Upload Button */}
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="w-full h-11 text-[14px] border-slate-300 hover:bg-blue-50 hover:border-blue-300 bg-white text-slate-700"
                variant="outline"
              >
                <Upload className="w-4 h-4 mr-2" />
                Choose Image
              </Button>

              <p className="text-[10px] text-slate-500 mt-1.5">
                Max file size: 5MB
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
