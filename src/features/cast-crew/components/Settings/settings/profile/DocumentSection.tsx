"use client";

import { useMemo, useState } from "react";
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Info,
  Plus,
  User,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

interface DocumentsSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// Max gallery items. Capped at 10 so the grid fits two rows of five
// (upload card + up to 9 thumbnails, or 10 thumbnails once full).
const MAX_GALLERY = 10;

export function DocumentsSection({
  formData,
  onFormDataChange,
}: DocumentsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const mediaFiles = formData.gallery ?? [];

  // Pending until at least one image is uploaded. Matches the design's
  // "Pending" pill on an empty gallery.
  const isCompleted = useMemo(() => mediaFiles.length > 0, [mediaFiles.length]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = MAX_GALLERY - mediaFiles.length;
    if (remainingSlots <= 0) return;

    const newFiles = Array.from(files)
      .slice(0, remainingSlots)
      .map((file) => ({
        id: file.name,
        file: URL.createObjectURL(file),
        raw: file,
      }));

    onFormDataChange({
      gallery: [...mediaFiles, ...newFiles],
    });
  };

  // Tracks the server image currently being deleted so the button can
  // disable itself and avoid a double-fire while the request is in flight.
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const dropFromGallery = (index: number) => {
    onFormDataChange({
      gallery: mediaFiles.filter((_: any, i: number) => i !== index),
    });
  };

  // Locally-added file (not yet saved) - just drop it from the array; the
  // objectURL is discarded with it, nothing to clean up on the server.
  const removeLocalImage = (index: number) => dropFromGallery(index);

  // Already-persisted image - hit the delete endpoint
  // (DELETE /accounts/image/<id>/) before removing it from the grid so the
  // server copy is actually gone.
  const deleteServerImage = async (id: string, index: number) => {
    if (!id || deletingId) return;
    setDeletingId(id);
    try {
      await api.delete(`/accounts/image/${id}/`);
      dropFromGallery(index);
      toast.success("Image removed");
    } catch (err: any) {
      console.error("Gallery image delete failed", err);
      toast.error(err?.message || "Couldn't delete image. Try again.");
    } finally {
      setDeletingId(null);
    }
  };

  // How many empty placeholder slots to render after the upload card +
  // any uploaded thumbnails. Total visible tiles = MAX_GALLERY (10), so the
  // grid always fills exactly two rows of five.
  const emptySlots = Math.max(
    0,
    MAX_GALLERY - mediaFiles.length - (mediaFiles.length < MAX_GALLERY ? 1 : 0),
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header - collapsible toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Camera className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Gallery &amp; Media
          </h3>
          <StatusBadge completed={isCompleted} />
        </div>
        <ChevronDown
          className={cn(
            "w-5 h-5 text-zinc-400 transition-transform duration-200",
            isOpen ? "rotate-180" : "rotate-0",
          )}
        />
      </button>

      {isOpen && (
        <>
          <Separator className="bg-zinc-100" />
          <div className="px-6 py-6 space-y-5">
            {/* Sub-section title + COUNT pill */}
            <div className="flex items-end justify-between">
              <div>
                <h4 className="text-zinc-900 font-bold text-base">
                  Professional Gallery
                </h4>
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
                  <span className="text-zinc-400 text-xs font-medium">
                    / {MAX_GALLERY}
                  </span>
                </div>
              </div>
            </div>

            {/* Upload Guidelines banner */}
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4">
              <div className="flex gap-3">
                <div className="shrink-0 w-9 h-9 rounded-full bg-white border border-blue-100 shadow-sm flex items-center justify-center text-[#007FFF]">
                  <Info className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h5 className="text-[14px] font-bold text-[#007FFF]">
                    Upload Guidelines
                  </h5>
                  <p className="text-[13px] text-[#007FFF]/90 mt-1 leading-relaxed">
                    For best results, use high-resolution images (min 1080px
                    width) with neutral lighting. Professional headshots
                    significantly increase casting visibility. Max 5MB per file.
                  </p>
                </div>
              </div>
            </div>

            {/* Upload + thumbnails grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {/* Upload Action Card - only when we haven't hit the cap */}
              {mediaFiles.length < MAX_GALLERY && (
                <label className="aspect-3/4 group relative flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 hover:bg-white hover:border-[#007FFF] hover:shadow-lg hover:shadow-blue-50 transition-all duration-300 cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <div className="w-12 h-12 mb-3 rounded-full bg-[#2D6BE3] shadow-sm flex items-center justify-center text-white transition-all duration-300 group-hover:scale-110">
                    <Plus className="w-6 h-6" />
                  </div>
                  <span className="font-semibold text-[#007FFF]">
                    Upload New
                  </span>
                  <span className="text-[10px] text-[#007FFF]/70 mt-1">
                    JPG, PNG
                  </span>
                </label>
              )}

              {/* Uploaded thumbnails */}
              {mediaFiles.map((item: any, idx: number) => {
                const { id, file, image, raw } = item;
                const isLocal = !!raw;
                const src = image ?? file;

                return (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveIndex(idx);
                      setLightboxOpen(true);
                    }}
                    className="aspect-3/4 relative rounded-2xl border border-zinc-200 overflow-hidden group cursor-pointer bg-linear-to-br from-zinc-100 to-zinc-50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-zinc-200 hover:border-zinc-300"
                  >
                    {src ? (
                      <img
                        src={src}
                        alt={id || `Upload ${idx}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full">
                        <User className="w-10 h-10 text-zinc-300 mb-2 transition-transform duration-300 group-hover:scale-110" />
                        <p className="text-xs text-zinc-500 text-center px-2">
                          {id}
                        </p>
                      </div>
                    )}

                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />

                    {/* Delete on hover - works for both locally-added files
                        (drop from array) and saved server images (call the
                        delete endpoint first). */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isLocal) removeLocalImage(idx);
                        else deleteServerImage(id, idx);
                      }}
                      disabled={!isLocal && deletingId === id}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md hover:scale-110 disabled:opacity-60 disabled:cursor-not-allowed"
                      aria-label="Remove image"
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

              {/* Empty placeholder slots - pad up to MAX_GALLERY total tiles
                  (counting the upload card) so the grid stays a consistent
                  two rows even when only 0-1 images are present. */}
              {Array.from({ length: emptySlots }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="aspect-3/4 relative rounded-2xl bg-zinc-50 border border-zinc-100 flex flex-col items-center justify-center overflow-hidden group hover:border-zinc-200 transition-all"
                >
                  <User className="w-10 h-10 text-zinc-200 mb-2 group-hover:text-zinc-300 group-hover:scale-110 transition-all duration-300" />
                  <div className="h-2 w-12 bg-zinc-200 rounded-full opacity-50 group-hover:bg-zinc-300 transition-colors" />
                </div>
              ))}
            </div>
          </div>

          {/* Lightbox - same content / behaviour as before, kept here so
              clicking a thumbnail opens the full-size preview. */}
          <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
            <DialogContent className="max-w-xl p-0 bg-white border-none rounded-2xl overflow-hidden">
              {/* sr-only title for Radix a11y - the dialog is a visual
                  image carousel so the title isn't shown, but screen
                  readers still need a heading. */}
              <DialogTitle className="sr-only">Gallery image viewer</DialogTitle>
              <div className="relative w-full h-[75vh] flex items-center justify-center bg-white">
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
                          alt={`Preview ${index + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {mediaFiles.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setActiveIndex((prev) =>
                          prev > 0 ? prev - 1 : mediaFiles.length - 1,
                        )
                      }
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition"
                      aria-label="Previous"
                    >
                      <ChevronLeft />
                    </button>

                    <button
                      onClick={() =>
                        setActiveIndex((prev) =>
                          prev < mediaFiles.length - 1 ? prev + 1 : 0,
                        )
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition"
                      aria-label="Next"
                    >
                      <ChevronRight />
                    </button>
                  </>
                )}

                <div className="absolute bottom-4 w-full flex flex-col items-center gap-3">
                  <div className="bg-black/70 text-white text-xs px-3 py-1 rounded-full">
                    {activeIndex + 1} / {mediaFiles.length}
                  </div>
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
                        aria-label={`Show image ${index + 1}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </Card>
  );
}
