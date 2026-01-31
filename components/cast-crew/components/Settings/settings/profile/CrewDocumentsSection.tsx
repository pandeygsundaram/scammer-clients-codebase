"use client";

import * as React from "react";
import {
  Upload,
  Camera,
  X,
  FileText,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

interface DocumentsSectionProps {
  formData: CrewProfileFormData;
  onFormDataChange: (data: Partial<CrewProfileFormData>) => void;
}

export default function CrewDocumentsSection({
  formData,
  onFormDataChange,
}: DocumentsSectionProps) {
  /* ================= UI-ONLY STATE (FILES FOR UPLOAD) ================= */
  const [resume, setResume] = React.useState<File | null>(null);
  const [portfolio, setPortfolio] = React.useState<(File | null)[]>(
    Array(10).fill(null),
  );
  const [certificates, setCertificates] = React.useState<File[]>([]);
  const [idProof, setIdProof] = React.useState<File | null>(null);

  /* ================= EXISTING BACKEND DOCUMENTS ================= */
  const existingDocuments = React.useMemo<any[]>(() => {
    return (formData.documents || []).filter((d) => d.file);
  }, [formData.documents]);

  /* ================= CLEAR ALL (UPLOAD STATE ONLY) ================= */
  const clearAllDocuments = () => {
    setResume(null);
    setPortfolio(Array(10).fill(null));
    setCertificates([]);
    setIdProof(null);
  };

  const hasAnyUpload =
    resume || idProof || certificates.length > 0 || portfolio.some(Boolean);

  /* ================= SYNC UPLOAD FILES TO formData ================= */
  React.useEffect(() => {
    const items: Array<{ name: string; file: File }> = [];

    if (resume) items.push({ name: "resume", file: resume });

    portfolio.forEach((file, i) => {
      if (file) items.push({ name: `portfolio_${i + 1}`, file });
    });

    certificates.forEach((file, i) => {
      items.push({ name: `certificate_${i + 1}`, file });
    });

    if (idProof) items.push({ name: "id_proof", file: idProof });

    onFormDataChange({ documents: items });
  }, [resume, portfolio, certificates, idProof]);

  const handlePortfolioUpload = (index: number, file?: File) => {
    if (!file) return;
    const updated = [...portfolio];
    updated[index] = file;
    setPortfolio(updated);
  };

  /* ================= UI ================= */
  return (
    <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold">
          Documents & Portfolio Samples
        </h3>

        {hasAnyUpload && (
          <button
            type="button"
            onClick={clearAllDocuments}
            className="flex items-center gap-1 text-sm text-red-600"
          >
            <Trash2 className="w-4 h-4" />
            Remove new uploads
          </button>
        )}
      </div>

      <div className="space-y-8">
        {/* ================= EXISTING DOCUMENTS (READ ONLY) ================= */}
        {existingDocuments.length > 0 && (
          <div>
            <Label className="mb-2 block">Uploaded Documents</Label>
            <div className="space-y-2">
              {existingDocuments.map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center justify-between p-3 border rounded-lg bg-zinc-50"
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-zinc-500" />
                    <span className="text-sm font-medium">{doc.name}</span>
                  </div>
                  <a
                    href={doc.file!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                  >
                    View
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= Resume ================= */}
        <div>
          <Label className="mb-2 block">Upload / Replace Resume</Label>

          <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => setResume(e.target.files?.[0] || null)}
            />

            {resume ? (
              <div className="flex justify-between items-center">
                <span className="text-sm truncate">{resume.name}</span>
                <X
                  className="w-4 h-4 text-red-500 cursor-pointer"
                  onClick={() => setResume(null)}
                />
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-center">
                  Upload new resume to replace existing
                </p>
              </>
            )}
          </label>
        </div>

        {/* ================= Portfolio ================= */}
        <div>
          <Label className="mb-2 block">
            Upload Portfolio Samples (up to 10)
          </Label>

          <div className="grid grid-cols-5 gap-3">
            {portfolio.map((file, index) => (
              <label
                key={index}
                className="relative aspect-video border-2 border-dashed rounded-lg cursor-pointer flex items-center justify-center overflow-hidden"
              >
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) =>
                    handlePortfolioUpload(index, e.target.files?.[0])
                  }
                />

                {file ? (
                  <>
                    {file.type.startsWith("image/") ? (
                      <img
                        src={URL.createObjectURL(file)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-xs">
                        <FileText className="w-6 h-6 mb-1" />
                        <span className="truncate px-1">{file.name}</span>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        const updated = [...portfolio];
                        updated[index] = null;
                        setPortfolio(updated);
                      }}
                      className="absolute top-1 right-1 bg-white rounded-full p-1"
                    >
                      <X className="w-3 h-3 text-red-500" />
                    </button>
                  </>
                ) : (
                  <Camera className="w-6 h-6 text-gray-400" />
                )}
              </label>
            ))}
          </div>
        </div>

        {/* ================= Certificates ================= */}
        <div>
          <Label className="mb-2 block">Upload Certificates</Label>

          <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
            <input
              type="file"
              multiple
              accept=".pdf,.jpg,.png"
              className="hidden"
              onChange={(e) =>
                setCertificates([
                  ...certificates,
                  ...(Array.from(e.target.files || []) as File[]),
                ])
              }
            />
            <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-center">
              Upload additional certificates
            </p>
          </label>
        </div>

        {/* ================= ID Proof ================= */}
        <div>
          <Label className="mb-2 block">Upload ID Proof</Label>

          <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
            <input
              type="file"
              accept=".pdf,.jpg,.png"
              className="hidden"
              onChange={(e) => setIdProof(e.target.files?.[0] || null)}
            />

            {idProof ? (
              <div className="flex justify-between items-center">
                <span className="text-sm truncate">{idProof.name}</span>
                <X
                  className="w-4 h-4 text-red-500 cursor-pointer"
                  onClick={() => setIdProof(null)}
                />
              </div>
            ) : (
              <>
                <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                <p className="text-sm text-center">
                  Upload government ID (optional)
                </p>
              </>
            )}
          </label>
        </div>
      </div>
    </Card>
  );
}
