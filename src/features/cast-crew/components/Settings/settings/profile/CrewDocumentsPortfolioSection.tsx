"use client";

import { useMemo, useRef, useState } from "react";
import {
  Camera,
  ChevronDown,
  FileText,
  Upload,
  X,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewDocumentsPortfolioSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

const MAX_PORTFOLIO_ITEMS = 10;

type FileLike = File | { url: string; name?: string } | null | undefined;

function getDisplayName(file: FileLike): string {
  if (!file) return "";
  if (file instanceof File) return file.name;
  return file.name ?? file.url.split("/").pop() ?? "Uploaded file";
}

function hasValue(file: FileLike): boolean {
  return file instanceof File || (!!file && !!(file as any).url);
}

/* -----------------------------------------------------------------------
   SingleFileUpload — the big dashed-border upload box used for Resume,
   Certifications, and ID Proof. Renders an "uploaded" pill with file
   name + remove button once a file is present.
   --------------------------------------------------------------------- */
function SingleFileUpload({
  file,
  onFileChange,
  onClear,
  accept,
  primaryLabel,
  helper,
}: {
  file: FileLike;
  onFileChange: (f: File) => void;
  onClear: () => void;
  accept: string;
  primaryLabel: string;
  helper: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isUploaded = hasValue(file);

  return (
    <div
      className={cn(
        "relative rounded-2xl border-2 border-dashed transition-all p-6 text-center",
        isUploaded
          ? "border-emerald-200 bg-emerald-50/40"
          : "border-zinc-200 bg-zinc-50/40 hover:border-[#007FFF] hover:bg-blue-50/30 cursor-pointer",
      )}
      onClick={() => !isUploaded && inputRef.current?.click()}
      role={!isUploaded ? "button" : undefined}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFileChange(f);
          // Reset so picking the same file again still fires onChange
          e.target.value = "";
        }}
      />

      {isUploaded ? (
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 shrink-0 rounded-full bg-white border border-emerald-200 flex items-center justify-center text-emerald-600">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 text-left">
              <p className="text-sm font-semibold text-zinc-900 truncate">
                {getDisplayName(file)}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
                className="text-xs text-[#007FFF] hover:text-[#0066CC] font-medium"
              >
                Replace file
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
            className="p-1.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
            aria-label="Remove file"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          <Upload className="w-6 h-6 mx-auto text-zinc-500 mb-3" />
          <p className="text-base font-bold text-zinc-900">{primaryLabel}</p>
          <p className="text-xs text-zinc-500 mt-1">{helper}</p>
        </>
      )}
    </div>
  );
}

export function CrewDocumentsPortfolioSection({
  formData,
  onFormDataChange,
}: CrewDocumentsPortfolioSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const resume = (formData as any).resume_file as FileLike;
  const certificates = ((formData as any).certificate_files ?? []) as Array<
    File | { url: string; name?: string }
  >;
  const idProof = (formData as any).id_proof_file as FileLike;
  const portfolioItems = ((formData as any).gallery ?? []) as any[];

  /* ---- Resume / CV ---- */
  const setResume = (f: File | null) => {
    onFormDataChange({ resume_file: f } as any);
  };

  /* ---- Portfolio Samples (reuse `gallery`, capped at 10) ---- */
  const portfolioInputRef = useRef<HTMLInputElement>(null);
  const onPortfolioPick = (files: FileList | null) => {
    if (!files) return;
    const remaining = MAX_PORTFOLIO_ITEMS - portfolioItems.length;
    if (remaining <= 0) return;
    const next = Array.from(files)
      .slice(0, remaining)
      .map((file) => ({
        id: file.name,
        file: URL.createObjectURL(file),
        raw: file,
      }));
    onFormDataChange({
      gallery: [...portfolioItems, ...next],
    } as any);
  };
  const removePortfolioItem = (idx: number) => {
    onFormDataChange({
      gallery: portfolioItems.filter((_, i) => i !== idx),
    } as any);
  };

  /* ---- Certifications (multi-file) ---- */
  const certInputRef = useRef<HTMLInputElement>(null);
  const onCertPick = (files: FileList | null) => {
    if (!files) return;
    const next = Array.from(files);
    onFormDataChange({
      certificate_files: [...certificates, ...next],
    } as any);
  };
  const removeCert = (idx: number) => {
    onFormDataChange({
      certificate_files: certificates.filter((_, i) => i !== idx),
    } as any);
  };

  /* ---- ID Proof ---- */
  const setIdProof = (f: File | null) => {
    onFormDataChange({ id_proof_file: f } as any);
  };

  // Required: Resume / CV (only `*` in the design).
  const isCompleted = useMemo(() => hasValue(resume), [resume]);

  const emptyPortfolioSlots = Math.max(
    0,
    MAX_PORTFOLIO_ITEMS -
      portfolioItems.length -
      (portfolioItems.length < MAX_PORTFOLIO_ITEMS ? 1 : 0),
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <FileText className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Documents &amp; Portfolio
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
          <div className="px-6 py-6 space-y-7">
            {/* Resume / CV (required) */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Resume / CV{" "}
                <span className="text-red-500 font-bold">*</span>
              </label>
              <SingleFileUpload
                file={resume}
                onFileChange={setResume}
                onClear={() => setResume(null)}
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                primaryLabel="Upload Professional Resume"
                helper="PDF, DOC, DOCX up to 10MB"
              />
            </div>

            {/* Portfolio Samples / Work Examples */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Portfolio Samples / Work Examples (up to {MAX_PORTFOLIO_ITEMS})
              </label>
              <input
                ref={portfolioInputRef}
                type="file"
                multiple
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => {
                  onPortfolioPick(e.target.files);
                  e.target.value = "";
                }}
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {/* Existing thumbnails */}
                {portfolioItems.map((item: any, idx: number) => {
                  const src = item.image ?? item.file;
                  const isLocal = !!item.raw;
                  return (
                    <div
                      key={idx}
                      className="aspect-square relative rounded-xl border border-zinc-200 overflow-hidden group bg-zinc-50"
                    >
                      {src ? (
                        <img
                          src={src}
                          alt={item.id ?? `Sample ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <FileText className="w-6 h-6 text-zinc-300" />
                        </div>
                      )}
                      {isLocal && (
                        <button
                          type="button"
                          onClick={() => removePortfolioItem(idx)}
                          className="absolute top-1.5 right-1.5 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-md"
                          aria-label="Remove sample"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Add-tile button — only when we haven't hit the cap */}
                {portfolioItems.length < MAX_PORTFOLIO_ITEMS && (
                  <button
                    type="button"
                    onClick={() => portfolioInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-zinc-200 bg-zinc-50/40 flex items-center justify-center text-zinc-400 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-blue-50/30 transition-all"
                    aria-label="Add portfolio sample"
                  >
                    <Camera className="w-7 h-7" />
                  </button>
                )}

                {/* Empty placeholder slots fill out the grid up to 10
                    total tiles for visual consistency. */}
                {Array.from({ length: emptyPortfolioSlots }).map((_, i) => (
                  <div
                    key={`empty-${i}`}
                    className="aspect-square rounded-xl border-2 border-dashed border-zinc-100 bg-zinc-50/40 flex items-center justify-center text-zinc-300"
                  >
                    <Camera className="w-7 h-7" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-zinc-500 mt-2">
                JPG, PNG, PDF up to 10MB each. Include stills, screenshots,
                or samples of your work
              </p>
            </div>

            {/* Certificates & Licenses */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Certificates &amp; Licenses
              </label>
              <input
                ref={certInputRef}
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  onCertPick(e.target.files);
                  e.target.value = "";
                }}
              />
              <div
                onClick={() => certInputRef.current?.click()}
                role="button"
                className="relative rounded-2xl border-2 border-dashed border-zinc-200 bg-zinc-50/40 hover:border-[#007FFF] hover:bg-blue-50/30 cursor-pointer transition-all p-6 text-center"
              >
                <Upload className="w-6 h-6 mx-auto text-zinc-500 mb-3" />
                <p className="text-base font-bold text-zinc-900">
                  Upload Certifications
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  PDF, JPG, PNG up to 5MB each
                </p>
              </div>

              {certificates.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {certificates.map((cert, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
                    >
                      <FileText className="w-3.5 h-3.5 text-zinc-400 mr-2" />
                      <span className="font-medium text-zinc-900 max-w-37.5 truncate">
                        {getDisplayName(cert)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeCert(idx)}
                        className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        aria-label={`Remove ${getDisplayName(cert)}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* ID Proof / Government Document */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                ID Proof / Government Document
              </label>
              <SingleFileUpload
                file={idProof}
                onFileChange={setIdProof}
                onClear={() => setIdProof(null)}
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                primaryLabel="Upload ID (Aadhaar, Passport, Driving License)"
                helper="PDF, JPG, PNG up to 5MB (will be kept confidential)"
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
