// "use client";

// import React, { useState } from "react";
// import { Button } from "../../../../ui/button";
// import { Card } from "../../../../ui/card";
// import { Camera, CheckCircle, Plus, Star, Upload } from "lucide-react";
// import Image from "next/image";
// import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
// import { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";

// type Props = {
//   formData: CastProfileFormData | CrewProfileFormData;
//   onFormDataChange: (
//     data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
//   ) => void;
// };

// export default function ProfilePhotoCard({
//   formData,
//   onFormDataChange,
// }: Props) {
//   const [profileMode, setProfileMode] = useState<
//     "onboarding" | "upload" | "view"
//   >(formData.image ? "view" : "onboarding");

//   const displayName =
//     formData.screen_name || formData.user?.full_name || "Your Name";

//   const roleLabel =
//     typeof formData.user?.department === "string" ? "Professional" : "";

//   return (
//     <Card className="rounded-[32px] border border-zinc-200 shadow-sm sticky top-6 bg-white overflow-hidden relative">
//       <div
//         className="absolute inset-0 opacity-[0.03] pointer-events-none"
//         style={{
//           backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
//           backgroundSize: "20px 20px",
//         }}
//       />

//       <div className="relative z-10 min-h-[420px] flex flex-col justify-center">
//         {/* ================= ONBOARDING ================= */}
//         {profileMode === "onboarding" && (
//           <div className="p-6 flex flex-col items-center animate-in fade-in zoom-in duration-300">
//             <div
//               className="relative mb-6 group cursor-pointer"
//               onClick={() => setProfileMode("upload")}
//             >
//               <div className="w-28 h-28 rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group-hover:scale-105 duration-300">
//                 <Camera className="w-8 h-8 text-zinc-300 mb-1 group-hover:text-[#007FFF]" />
//                 <span className="text-[10px] font-bold text-zinc-400 uppercase">
//                   Upload
//                 </span>
//               </div>
//               <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#007FFF] rounded-full border-[3px] border-white shadow-sm">
//                 <Plus className="w-3.5 h-3.5 text-white" />
//               </div>
//             </div>

//             <h2 className="text-xl font-bold text-zinc-900">
//               Welcome, {displayName.split(" ")[0]}!
//             </h2>

//             <p className="text-sm text-zinc-500 text-center mt-2 max-w-[220px]">
//               Complete your profile to increase your visibility.
//             </p>

//             <div className="w-full bg-blue-50/60 rounded-xl border border-blue-100 p-4 mt-6">
//               <div className="flex gap-3">
//                 <Star className="w-4 h-4 text-[#007FFF]" />
//                 <p className="text-xs text-zinc-600">
//                   Profiles with a photo get <strong>5× more views</strong>.
//                 </p>
//               </div>
//             </div>

//             <Button
//               onClick={() => setProfileMode("upload")}
//               className="w-full h-11 bg-[#007FFF] mt-6 text-white rounded-xl"
//             >
//               Complete Profile Setup
//             </Button>
//           </div>
//         )}

//         {/* ================= UPLOAD ================= */}
//         {profileMode === "upload" && (
//           <div className="p-6 flex flex-col items-center animate-in slide-in-from-right duration-300">
//             <div className="w-full aspect-square max-w-[200px] rounded-full border-2 border-dashed border-[#007FFF] bg-blue-50/30 flex flex-col items-center justify-center mb-6 cursor-pointer">
//               <Upload className="w-10 h-10 text-[#007FFF] mb-2" />
//               <span className="text-xs font-bold text-[#007FFF]">
//                 Upload Headshot
//               </span>
//               <span className="text-[10px] text-zinc-400">
//                 JPG / PNG • Max 5MB
//               </span>
//             </div>

//             <Button
//               onClick={() => setProfileMode("view")}
//               className="w-full h-11 bg-[#007FFF] text-white rounded-xl"
//             >
//               Save & Continue
//             </Button>

//             <Button
//               variant="ghost"
//               onClick={() => setProfileMode("onboarding")}
//               className="mt-3"
//             >
//               Back
//             </Button>
//           </div>
//         )}

//         {/* ================= VIEW ================= */}
//         {profileMode === "view" && (
//           <div className="p-6 flex flex-col items-center animate-in fade-in duration-500">
//             <div className="relative mb-4">
//               <div className="w-28 h-28 rounded-full border-[3px] border-white shadow-lg overflow-hidden ring-1 ring-zinc-100">
//                 <Image
//                   src={formData.image || "/avatar-placeholder.png"}
//                   alt="Profile"
//                   width={112}
//                   height={112}
//                   className="object-cover"
//                 />
//               </div>
//             </div>

//             <div className="flex items-center gap-1.5 mb-1">
//               <h2 className="text-lg font-bold text-zinc-900">{displayName}</h2>
//               <CheckCircle className="w-4 h-4 text-white fill-[#007FFF]" />
//             </div>

//             <p className="text-xs text-zinc-500 mb-3">{roleLabel}</p>

//             <div className="inline-block bg-zinc-100 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-md mb-6">
//               {formData.user_type === "crew" ? "CREW" : "CAST"}
//             </div>

//             <Button variant="outline" className="w-full h-10">
//               View Public Profile
//             </Button>
//           </div>
//         )}
//       </div>
//     </Card>
//   );
// }

"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../../../../ui/button";
import { Card } from "../../../../ui/card";
import { Camera, CheckCircle, Plus, Star, Upload } from "lucide-react";
import Image from "next/image";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { api } from "@/shared/lib/api/client";

type Props = {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
};

export default function ProfilePhotoCard({
  formData,
  onFormDataChange,
}: Props) {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("upload");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const displayName =
    formData.screen_name || formData.user?.full_name || "Your Name";

  useEffect(() => {
    formData.image && setProfileMode("view");
  }, [formData]);

  const roleLabel =
    typeof formData.user?.department === "string" ? "Professional" : "";

  /* ================= API ================= */

  const uploadProfilePhoto = async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);

    const response: any = await api.uploadPatch("/accounts/user-account/", fd);
    console.log("RS", response);
    if (!response.image) {
      throw new Error("Profile photo upload failed");
    }

    return response;
  };

  /* ================= HANDLERS ================= */

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // optional validation
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be under 5MB");
      return;
    }

    setSelectedFile(file);

    // instant preview
    const previewUrl = URL.createObjectURL(file);
    onFormDataChange({ image: previewUrl });
  };

  const handleSave = async () => {
    if (!selectedFile) return;

    try {
      setIsUploading(true);
      await uploadProfilePhoto(selectedFile);
      setProfileMode("view");
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <Card className="rounded-[32px] border border-zinc-200 shadow-sm sticky top-6 bg-white overflow-hidden relative">
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative z-10 min-h-[420px] flex flex-col justify-center">
        {/* ================= ONBOARDING ================= */}
        {profileMode === "onboarding" && (
          <div className="p-6 flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div
              className="relative mb-6 group cursor-pointer"
              onClick={() => setProfileMode("upload")}
            >
              <div className="w-28 h-28 rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group-hover:scale-105 duration-300">
                <Camera className="w-8 h-8 text-zinc-300 mb-1 group-hover:text-[#007FFF]" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase">
                  Upload
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#007FFF] rounded-full border-[3px] border-white shadow-sm">
                <Plus className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <h2 className="text-xl font-bold text-zinc-900">
              Welcome, {displayName.split(" ")[0]}!
            </h2>

            <p className="text-sm text-zinc-500 text-center mt-2 max-w-[220px]">
              Complete your profile to increase your visibility.
            </p>

            <div className="w-full bg-blue-50/60 rounded-xl border border-blue-100 p-4 mt-6">
              <div className="flex gap-3">
                <Star className="w-4 h-4 text-[#007FFF]" />
                <p className="text-xs text-zinc-600">
                  Profiles with a photo get <strong>5× more views</strong>.
                </p>
              </div>
            </div>

            <Button
              onClick={() => setProfileMode("upload")}
              className="w-full h-11 bg-[#007FFF] mt-6 text-white rounded-xl"
            >
              Complete Profile Setup
            </Button>
          </div>
        )}

        {/* ================= UPLOAD ================= */}
        {profileMode === "upload" && (
          <div className="p-6 flex flex-col items-center animate-in slide-in-from-right duration-300">
            <input
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              id="profile-photo-input"
              onChange={handleFileChange}
            />

            <div
              className="w-full aspect-square max-w-[200px] rounded-full border-2 border-dashed border-[#007FFF] bg-blue-50/30 flex flex-col items-center justify-center mb-6 cursor-pointer"
              onClick={() =>
                document.getElementById("profile-photo-input")?.click()
              }
            >
              <Upload className="w-10 h-10 text-[#007FFF] mb-2" />
              <span className="text-xs font-bold text-[#007FFF]">
                Upload Headshot
              </span>
              <span className="text-[10px] text-zinc-400">
                JPG / PNG • Max 5MB
              </span>
            </div>

            <Button
              onClick={handleSave}
              disabled={!selectedFile || isUploading}
              className="w-full h-11 bg-[#007FFF] text-white rounded-xl"
            >
              {isUploading ? "Uploading..." : "Save & Continue"}
            </Button>

            <Button
              variant="ghost"
              onClick={() => setProfileMode("onboarding")}
              className="mt-3"
            >
              Back
            </Button>
          </div>
        )}

        {/* ================= VIEW ================= */}
        {profileMode === "view" && (
          <div className="p-6 flex flex-col items-center animate-in fade-in duration-500">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-full border-[3px] border-white shadow-lg overflow-hidden ring-1 ring-zinc-100">
                <Image
                  src={formData.image || "/avatar-placeholder.png"}
                  alt="Profile"
                  width={112}
                  height={112}
                  className="object-cover"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 mb-1">
              <h2 className="text-lg font-bold text-zinc-900">{displayName}</h2>
              <CheckCircle className="w-4 h-4 text-white fill-[#007FFF]" />
            </div>

            <p className="text-xs text-zinc-500 mb-3">{roleLabel}</p>

            <div className="inline-block bg-zinc-100 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-md mb-6">
              {formData.user_type === "crew" ? "CREW" : "CAST"}
            </div>

            <Button variant="outline" className="w-full h-10">
              View Public Profile
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
