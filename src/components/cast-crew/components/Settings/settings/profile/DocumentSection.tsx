"use client";

import { ChevronLeft, ChevronRight, Plus, User } from "lucide-react";
import { ProfileSectionCard } from "@/components/cast-crew/lib/custom-ui/ProfileSectionCard";
import type { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { BaseProfileFormData } from "@/components/cast-crew/lib/types/baseProfile";
import { useState } from "react";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";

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
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const mediaFiles = formData.gallery;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files) return;

    const remainingSlots = 10 - formData.gallery.length;

    if (remainingSlots <= 0) return;

    const newFiles = Array.from(files)
      .slice(0, remainingSlots) // prevent exceeding 10
      .map((file) => ({
        id: file.name,
        file: URL.createObjectURL(file),
        raw: file,
      }));

    onFormDataChange({
      gallery: [...formData.gallery, ...newFiles],
    });
  };

  // const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   const files = e.target.files;

  //   if (files) {
  //     const newFiles = Array.from(files).map((file) => ({
  //       id: file.name,
  //       file: URL.createObjectURL(file), // preview URL
  //       raw: file, // keep original file for upload later
  //     }));

  //     onFormDataChange({
  //       gallery: [...formData.gallery, ...newFiles],
  //     });
  //   }
  // };

  const removeImage = (index: number) => {
    const updated = formData.gallery.filter((_: any, i: number) => i !== index);

    onFormDataChange({
      gallery: updated,
    });
  };

  return (
    <div className="space-y-6 px-5 pt-6">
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
              {mediaFiles.length > 0 ? mediaFiles.length : 0}
            </span>
            <span className="text-zinc-400 text-xs font-medium">/ 10</span>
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
        {mediaFiles.length < 10 && (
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
        )}

        {/* Uploaded Images */}
        {mediaFiles?.map((item: any, idx: number) => {
          const { id, file, image, raw } = item;
          const isLocal = !!raw;

          return (
            <div
              key={idx}
              onClick={() => {
                setActiveIndex(idx);
                setOpen(true);
              }}
              className="aspect-3/4 relative rounded-2xl border border-zinc-200 
      overflow-hidden group cursor-pointer
      bg-linear-to-br from-zinc-100 to-zinc-50
      transition-all duration-300
      hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-200 hover:border-zinc-300"
            >
              {(image ?? file) ? (
                <img
                  src={image ?? file}
                  alt={id || `Upload ${idx}`}
                  className="w-full h-full object-cover
          transition-transform duration-500
          group-hover:scale-110"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <User className="w-10 h-10 text-zinc-300 mb-2 transition-transform duration-300 group-hover:scale-110" />
                  <p className="text-xs text-zinc-500 text-center px-2">{id}</p>
                </div>
              )}

              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

              {/* Show remove button ONLY for local files */}
              {isLocal && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage(idx);
                  }}
                  className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full 
          opacity-0 group-hover:opacity-100 
          transition-all duration-300 shadow-md hover:scale-110"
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
              )}
            </div>
          );
        })}

        {/* Empty Slots */}
        {Array.from({ length: Math.max(0, 9 - mediaFiles.length) }).map(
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
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl p-0 bg-white border-none rounded-2xl overflow-hidden">
          <div className="relative w-full h-[75vh] flex items-center justify-center bg-white">
            {/* Image Slider Wrapper */}
            <div className="relative w-full h-full overflow-hidden">
              <div
                className="flex h-full transition-transform duration-500 ease-in-out"
                style={{
                  transform: `translateX(-${activeIndex * 100}%)`,
                }}
              >
                {mediaFiles.map((item: any, index: number) => (
                  <div
                    key={index}
                    className="min-w-full flex items-center justify-center bg-white"
                  >
                    <img
                      src={item.image ?? item.file}
                      className="max-h-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Left Navigation */}
            <button
              onClick={() =>
                setActiveIndex((prev) =>
                  prev > 0 ? prev - 1 : mediaFiles.length - 1,
                )
              }
              className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition"
            >
              <ChevronLeft />
            </button>

            {/* Right Navigation */}
            <button
              onClick={() =>
                setActiveIndex((prev) =>
                  prev < mediaFiles.length - 1 ? prev + 1 : 0,
                )
              }
              className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition"
            >
              <ChevronRight />
            </button>

            {/* Bottom Controls */}
            <div className="absolute bottom-4 w-full flex flex-col items-center gap-3">
              {/* Image Counter */}
              <div className="bg-black/70 text-white text-xs px-3 py-1 rounded-full">
                {activeIndex + 1} / {mediaFiles.length}
              </div>

              {/* Dots */}
              <div className="flex gap-2">
                {mediaFiles.map((_: any, index: number) => (
                  <button
                    key={index}
                    onClick={() => setActiveIndex(index)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === activeIndex
                        ? "w-6 bg-blue-600"
                        : "w-2 bg-gray-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
