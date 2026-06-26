"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload } from "lucide-react";
import { ProjectData } from "../ProjectSetup";
import { FormAccordionSection } from "../../Shared/FormAccordionSection";
import toast from "react-hot-toast";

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

      // Validate file size (3MB max)
      const maxSize = 3 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("The maximum file size that can be uploaded is 3MB");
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
    <FormAccordionSection
      title="Film/Project name"
      description={data.filmTitle}
      isExpanded={isExpanded}
      isComplete={isComplete}
      onToggle={onToggle}
    >
      <div className="grid grid-cols-3 gap-4">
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
                maxLength={250}
                onChange={(e) => onFieldChange("filmTitle", e.target.value)}
                className="h-11 text-[14px] font-normal border-slate-300 focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              <p className="text-[11px] text-slate-500 mt-1.5 leading-tight">
                {data.filmTitle.length} / 250 characters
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
                Max file size: 3MB
              </p>
            </div>
      </div>
    </FormAccordionSection>
  );
}
