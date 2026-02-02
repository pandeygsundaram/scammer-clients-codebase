"use client";

import { Plus, User } from "lucide-react";
import { ProfileSectionCard } from "@/components/cast-crew/lib/custom-ui/ProfileSectionCard";
import type { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

type MediaItem = File | { name: string; file: File | string };

interface DocumentsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

function getMediaPreview(item: MediaItem): {
  src: string | null;
  label: string;
} {
  if (item instanceof File) {
    return { src: null, label: item.name };
  }
  const src = typeof item.file === "string" ? item.file : null;
  return { src, label: item.name };
}

export function DocumentsSection({
  formData,
  onFormDataChange,
}: DocumentsSectionProps) {
  const isCast = "images" in formData;
  const mediaFiles: MediaItem[] = isCast
    ? formData.images
    : (formData as CrewProfileFormData).documents;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newFiles = Array.from(files);
      if (isCast) {
        onFormDataChange({
          images: [...(formData as CastProfileFormData).images, ...newFiles],
        });
      } else {
        onFormDataChange({
          documents: [
            ...(formData as CrewProfileFormData).documents,
            ...newFiles.map((f) => ({ name: f.name, file: f as File })),
          ],
        });
      }
    }
  };

  const removeImage = (index: number) => {
    if (isCast) {
      onFormDataChange({
        images: (formData as CastProfileFormData).images.filter(
          (_: File, i: number) => i !== index,
        ),
      });
    } else {
      onFormDataChange({
        documents: (formData as CrewProfileFormData).documents.filter(
          (_: MediaItem, i: number) => i !== index,
        ),
      });
    }
  };

  return (
    <ProfileSectionCard title="Documents & Media" description="">
      <div className="space-y-6">
        {/* Header Section */}
        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-zinc-900 font-semibold text-base">
              Professional Gallery
            </h3>
            <p className="text-sm text-zinc-500 mt-1">
              Showcase your best headshots and production stills.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-500 uppercase tracking-wide">
              Count
            </span>
            <div className="flex items-baseline gap-1 bg-zinc-100 px-3 py-1 rounded-full">
              <span className="text-zinc-900 font-bold">
                {mediaFiles.length}
              </span>
              <span className="text-zinc-400 text-xs font-medium">/ 15</span>
            </div>
          </div>
        </div>

        {/* Guidelines Banner */}
        <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-blue-50 to-indigo-50 border border-blue-100 p-4">
          <div className="flex gap-4">
            <div className="shrink-0 w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-blue-600">
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-blue-900">
                Upload Guidelines
              </h4>
              <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                For best results, use high-resolution images (min 1080px width)
                with neutral lighting. Professional headshots significantly
                increase casting visibility. Max 5MB per file.
              </p>
            </div>
          </div>
        </div>

        {/* Upload Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {/* Upload Action Card */}
          <label className="aspect-3/4 group relative flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 hover:bg-white hover:border-blue-500 hover:shadow-lg hover:shadow-blue-50 transition-all duration-300 cursor-pointer">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="w-12 h-12 mb-3 rounded-full bg-white shadow-sm border border-blue-100 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 text-blue-600">
              <Plus className="w-6 h-6" />
            </div>
            <span className="font-semibold text-zinc-900 group-hover:text-blue-700 transition-colors">
              Upload New
            </span>
            <span className="text-[10px] text-zinc-500 mt-1 group-hover:text-blue-500/80">
              JPG, PNG
            </span>
          </label>

          {/* Uploaded Images */}
          {mediaFiles.map((item: MediaItem, idx: number) => {
            const { src, label } = getMediaPreview(item);
            return (
              <div
                key={idx}
                className="aspect-3/4 relative rounded-2xl bg-linear-to-br from-zinc-100 to-zinc-50 border border-zinc-200 flex flex-col items-center justify-center overflow-hidden group hover:border-zinc-300 transition-all"
              >
                {src ? (
                  <img
                    src={src}
                    alt={label || `Upload ${idx}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <User className="w-10 h-10 text-zinc-300 mb-2" />
                    <p className="text-xs text-zinc-500 text-center px-2">
                      {label}
                    </p>
                  </>
                )}
                <button
                  onClick={() => removeImage(idx)}
                  className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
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
            );
          })}

          {/* Empty Slots */}
          {Array.from({ length: Math.max(0, 5 - mediaFiles.length) }).map(
            (_, i) => (
              <div
                key={`empty-${i}`}
                className="aspect-3/4 relative rounded-2xl bg-zinc-50 border border-zinc-100 flex flex-col items-center justify-center overflow-hidden group hover:border-zinc-200 transition-all"
              >
                <div className="absolute inset-x-0 top-0 h-1/3 bg-linear-to-b from-zinc-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <User className="w-10 h-10 text-zinc-200 mb-2 group-hover:text-zinc-300 group-hover:scale-110 transition-all duration-300" />
                <div className="h-2 w-12 bg-zinc-200 rounded-full opacity-50 group-hover:bg-zinc-300 transition-colors" />
              </div>
            ),
          )}
        </div>
      </div>
    </ProfileSectionCard>
  );
}
