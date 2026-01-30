// "use client";

// import * as React from "react";
// import { Upload, Camera, X } from "lucide-react";
// import { Card } from "@/components/ui/card";
// import { Label } from "@/components/ui/label";
// import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

// interface DocumentsSectionProps {
//   formData: CrewProfileFormData;
//   onFormDataChange: (data: Partial<CrewProfileFormData>) => void;
// }

// export default function CrewDocumentsSection({
//   formData,
//   onFormDataChange,
// }: DocumentsSectionProps) {
//   // ============================
//   // Upload handler
//   // ============================
//   const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = e.target.files;
//     if (files) {
//       const newDocuments = Array.from(files);
//       onFormDataChange({
//         documents: [...formData.documents, ...newDocuments],
//       });
//     }
//   };

//   const removeDocument = (index: number) => {
//     onFormDataChange({
//       documents: formData.documents.filter((_, i) => i !== index),
//     });
//   };
//   return (
//     <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
//       <h3 className="text-[#111827] font-semibold text-base mb-4">
//         Documents & Portfolio Samples
//       </h3>

//       <div className="space-y-6">
//         {/* ================= Resume ================= */}
//         <div>
//           <Label className="text-[#374151] text-sm font-medium mb-2 block">
//             Resume / CV *
//           </Label>

//           <label className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer block">
//             <input
//               type="file"
//               accept=".pdf,.doc,.docx"
//               className="hidden"
//               onChange={handleFileUpload}
//             />
//             <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
//             <p className="text-[#111827] text-sm font-medium mb-1">
//               Upload Professional Resume
//             </p>
//             <p className="text-xs text-[#6B7280]">PDF, DOC, DOCX up to 10MB</p>
//           </label>
//         </div>

//         {/* ================= Portfolio ================= */}
//         <div>
//           <Label className="text-[#374151] text-sm font-medium mb-2 block">
//             Portfolio Samples / Work Examples (up to 10)
//           </Label>

//           <div className="grid grid-cols-5 gap-3">
//             {Array.from({ length: 10 }).map((_, i) => (
//               <label
//                 key={i}
//                 className="aspect-video border-2 border-dashed border-[#E5E7EB] rounded-lg flex items-center justify-center hover:border-[#4880FF] transition-colors cursor-pointer"
//               >
//                 <input
//                   type="file"
//                   accept="image/*,.pdf"
//                   multiple
//                   className="hidden"
//                   onChange={handleFileUpload}
//                 />
//                 <Camera className="w-6 h-6 text-[#9CA3AF]" />
//               </label>
//             ))}
//           </div>

//           <p className="text-xs text-[#6B7280] mt-2">
//             JPG, PNG, PDF up to 10MB each. Include stills, screenshots, or
//             samples of your work
//           </p>
//         </div>

//         {/* ================= Certificates ================= */}
//         <div>
//           <Label className="text-[#374151] text-sm font-medium mb-2 block">
//             Certificates & Licenses
//           </Label>

//           <label className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer block">
//             <input
//               type="file"
//               accept=".pdf,.jpg,.png"
//               multiple
//               className="hidden"
//               onChange={handleFileUpload}
//             />
//             <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
//             <p className="text-[#111827] text-sm font-medium mb-1">
//               Upload Certifications
//             </p>
//             <p className="text-xs text-[#6B7280]">
//               PDF, JPG, PNG up to 5MB each
//             </p>
//           </label>
//         </div>

//         {/* ================= ID Proof ================= */}
//         <div>
//           <Label className="text-[#374151] text-sm font-medium mb-2 block">
//             ID Proof / Government Document
//           </Label>

//           <label className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-6 text-center hover:border-[#4880FF] transition-colors cursor-pointer block">
//             <input
//               type="file"
//               accept=".pdf,.jpg,.png"
//               className="hidden"
//               onChange={handleFileUpload}
//             />
//             <Upload className="w-8 h-8 text-[#6B7280] mx-auto mb-2" />
//             <p className="text-[#111827] text-sm font-medium mb-1">
//               Upload ID (Aadhaar, Passport, Driving License)
//             </p>
//             <p className="text-xs text-[#6B7280]">
//               PDF, JPG, PNG up to 5MB (kept confidential)
//             </p>
//           </label>
//         </div>

//         {/* ================= Uploaded Files List ================= */}
//         {formData.documents.length > 0 && (
//           <div className="mt-4 space-y-2">
//             <p className="text-sm font-medium text-[#111827]">Uploaded Files</p>

//             <div className="space-y-2">
//               {formData.documents.map((file, idx) => (
//                 <div
//                   key={idx}
//                   className="flex items-center justify-between rounded-md border border-[#E5E7EB] px-3 py-2"
//                 >
//                   <span className="text-sm text-[#374151] truncate">
//                     {file.name}
//                   </span>

//                   <button
//                     type="button"
//                     onClick={() => removeDocument(idx)}
//                     className="text-red-500 hover:text-red-600"
//                   >
//                     <X className="w-4 h-4" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}
//       </div>
//     </Card>
//   );
// }

// "use client";

// import * as React from "react";
// import { Upload, Camera, X, FileText } from "lucide-react";
// import { Card } from "@/components/ui/card";
// import { Label } from "@/components/ui/label";
// import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

// interface DocumentsSectionProps {
//   formData: CrewProfileFormData;
//   onFormDataChange: (data: Partial<CrewProfileFormData>) => void;
// }

// export default function CrewDocumentsSection({
//   formData,
//   onFormDataChange,
// }: DocumentsSectionProps) {
//   /* ================= UI-ONLY STATE ================= */
//   const [resume, setResume] = React.useState<File | null>(null);
//   const [portfolio, setPortfolio] = React.useState<(File | null)[]>(
//     Array(10).fill(null),
//   );
//   const [certificates, setCertificates] = React.useState<File[]>([]);
//   const [idProof, setIdProof] = React.useState<File | null>(null);

//   /* ================= SYNC TO formData.documents ================= */
//   React.useEffect(() => {
//     const allDocuments: File[] = [
//       resume,
//       ...portfolio,
//       ...certificates,
//       idProof,
//     ].filter(Boolean) as File[];

//     onFormDataChange({ documents: allDocuments });
//   }, [resume, portfolio, certificates, idProof]);

//   /* ================= HANDLERS ================= */
//   const handlePortfolioUpload = (index: number, file?: File) => {
//     if (!file) return;
//     const updated = [...portfolio];
//     updated[index] = file;
//     setPortfolio(updated);
//   };

//   return (
//     <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
//       <h3 className="text-base font-semibold mb-6">
//         Documents & Portfolio Samples
//       </h3>

//       <div className="space-y-8">
//         {/* ================= Resume ================= */}
//         <div>
//           <Label className="mb-2 block">Resume / CV *</Label>

//           <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
//             <input
//               type="file"
//               accept=".pdf,.doc,.docx"
//               className="hidden"
//               onChange={(e) => setResume(e.target.files?.[0] || null)}
//             />

//             {resume ? (
//               <div className="flex justify-between items-center">
//                 <span className="text-sm truncate">{resume.name}</span>
//                 <X
//                   className="w-4 h-4 text-red-500 cursor-pointer"
//                   onClick={() => setResume(null)}
//                 />
//               </div>
//             ) : (
//               <>
//                 <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
//                 <p className="text-sm text-center">Upload Resume</p>
//               </>
//             )}
//           </label>
//         </div>

//         {/* ================= Portfolio (Slot-based) ================= */}
//         <div>
//           <Label className="mb-2 block">
//             Portfolio Samples / Work Examples (up to 10)
//           </Label>

//           <div className="grid grid-cols-5 gap-3">
//             {portfolio.map((file, index) => (
//               <label
//                 key={index}
//                 className="relative aspect-video border-2 border-dashed rounded-lg cursor-pointer overflow-hidden flex items-center justify-center"
//               >
//                 <input
//                   type="file"
//                   accept="image/*,.pdf"
//                   className="hidden"
//                   onChange={(e) =>
//                     handlePortfolioUpload(index, e.target.files?.[0])
//                   }
//                 />

//                 {file ? (
//                   <>
//                     {file.type.startsWith("image/") ? (
//                       <img
//                         src={URL.createObjectURL(file)}
//                         className="w-full h-full object-cover"
//                       />
//                     ) : (
//                       <div className="flex flex-col items-center text-xs">
//                         <FileText className="w-6 h-6 mb-1" />
//                         <span className="truncate px-1">{file.name}</span>
//                       </div>
//                     )}

//                     <button
//                       type="button"
//                       onClick={() => {
//                         const updated = [...portfolio];
//                         updated[index] = null;
//                         setPortfolio(updated);
//                       }}
//                       className="absolute top-1 right-1 bg-white rounded-full p-1"
//                     >
//                       <X className="w-3 h-3 text-red-500" />
//                     </button>
//                   </>
//                 ) : (
//                   <Camera className="w-6 h-6 text-gray-400" />
//                 )}
//               </label>
//             ))}
//           </div>
//         </div>

//         {/* ================= Certificates ================= */}
//         <div>
//           <Label className="mb-2 block">Certificates & Licenses</Label>

//           <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
//             <input
//               type="file"
//               multiple
//               accept=".pdf,.jpg,.png"
//               className="hidden"
//               onChange={(e) =>
//                 setCertificates([
//                   ...certificates,
//                   ...(Array.from(e.target.files || []) as File[]),
//                 ])
//               }
//             />
//             <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
//             <p className="text-sm text-center">Upload Certificates</p>
//           </label>
//         </div>

//         {/* ================= ID Proof ================= */}
//         <div>
//           <Label className="mb-2 block">ID Proof</Label>

//           <label className="border-2 border-dashed rounded-lg p-6 cursor-pointer block">
//             <input
//               type="file"
//               accept=".pdf,.jpg,.png"
//               className="hidden"
//               onChange={(e) => setIdProof(e.target.files?.[0] || null)}
//             />

//             {idProof ? (
//               <div className="flex justify-between items-center">
//                 <span className="text-sm truncate">{idProof.name}</span>
//                 <X
//                   className="w-4 h-4 text-red-500 cursor-pointer"
//                   onClick={() => setIdProof(null)}
//                 />
//               </div>
//             ) : (
//               <>
//                 <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
//                 <p className="text-sm text-center">Upload Government ID</p>
//               </>
//             )}
//           </label>
//         </div>
//       </div>
//     </Card>
//   );
// }
"use client";

import * as React from "react";
import { Upload, Camera, X, FileText, Trash2 } from "lucide-react";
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
  /* ================= UI-ONLY STATE ================= */
  const [resume, setResume] = React.useState<File | null>(null);
  const [portfolio, setPortfolio] = React.useState<(File | null)[]>(
    Array(10).fill(null),
  );
  const [certificates, setCertificates] = React.useState<File[]>([]);
  const [idProof, setIdProof] = React.useState<File | null>(null);

  /* ================= CLEAR ALL ================= */
  const clearAllDocuments = () => {
    setResume(null);
    setPortfolio(Array(10).fill(null));
    setCertificates([]);
    setIdProof(null);
  };

  const hasAnyDocument =
    resume || idProof || certificates.length > 0 || portfolio.some(Boolean);

  /* ================= SYNC TO formData.documents ================= */
  React.useEffect(() => {
    const allDocuments: File[] = [
      resume,
      ...portfolio,
      ...certificates,
      idProof,
    ].filter(Boolean) as File[];

    onFormDataChange({ documents: allDocuments });
  }, [resume, portfolio, certificates, idProof]);

  const handlePortfolioUpload = (index: number, file?: File) => {
    if (!file) return;
    const updated = [...portfolio];
    updated[index] = file;
    setPortfolio(updated);
  };

  return (
    <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
      {/* ===== Header with Clear Button ===== */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-base font-semibold">
          Documents & Portfolio Samples
        </h3>

        {hasAnyDocument && (
          <button
            type="button"
            onClick={clearAllDocuments}
            className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
            Remove all
          </button>
        )}
      </div>

      <div className="space-y-8">
        {/* ================= Resume ================= */}
        <div>
          <Label className="mb-2 block">Resume / CV *</Label>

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
                <p className="text-sm text-center">Upload Resume</p>
              </>
            )}
          </label>
        </div>

        {/* ================= Portfolio ================= */}
        <div>
          <Label className="mb-2 block">
            Portfolio Samples / Work Examples (up to 10)
          </Label>

          <div className="grid grid-cols-5 gap-3">
            {portfolio.map((file, index) => (
              <label
                key={index}
                className="relative aspect-video border-2 border-dashed rounded-lg cursor-pointer overflow-hidden flex items-center justify-center"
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
          <Label className="mb-2 block">Certificates & Licenses</Label>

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
            <p className="text-sm text-center">Upload Certificates</p>
          </label>
        </div>

        {/* ================= ID Proof ================= */}
        <div>
          <Label className="mb-2 block">ID Proof</Label>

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
                <p className="text-sm text-center">Upload Government ID</p>
              </>
            )}
          </label>
        </div>
      </div>
    </Card>
  );
}
