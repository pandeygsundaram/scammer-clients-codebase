"use client";

import { useRef, useState } from "react";
import { Upload, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api/client";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import toast from "react-hot-toast";

interface CrewProfilePhotoCardProps {
  formData: CastProfileFormData | CrewProfileFormData;
  initialProfile?: ApiUserAccountResponse | null;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

/**
 * Simpler right-column Profile Photo card used on the Crew profile.
 * Cast uses the bigger ProfilePhotoCard with the Welcome / Pro Tip /
 * Complete-setup CTA — crew design only needs the avatar + upload
 * button + helper text.
 */
export default function CrewProfilePhotoCard({
  formData,
  initialProfile,
  onFormDataChange,
}: CrewProfilePhotoCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const photo =
    (formData as any)?.image?.toString?.().trim?.() ||
    initialProfile?.image ||
    "";

  const uploadProfilePhoto = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("image", file);
    const response: any = await api.uploadPatch("/accounts/user-account/", fd);
    const imageUrl = response?.data?.image ?? response?.image ?? null;
    if (!imageUrl) throw new Error("Profile photo upload failed");
    return imageUrl;
  };

  const handlePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset so picking the same file again still fires onChange
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    try {
      setIsUploading(true);
      // Optimistic preview via blob URL — replaced by the real URL on
      // successful upload.
      onFormDataChange({ image: URL.createObjectURL(file) } as any);
      const url = await uploadProfilePhoto(file);
      onFormDataChange({ image: url } as any);
      toast.success("Photo updated");
    } catch (err: any) {
      console.error("Profile photo upload failed", err);
      toast.error(err?.message || "Couldn't upload photo. Try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-5">
        <h3 className="text-base font-bold text-zinc-900 tracking-tight">
          Profile Photo
        </h3>

        {/* Avatar */}
        <div className="flex justify-center">
          <div className="w-40 h-40 rounded-full overflow-hidden border-2 border-white shadow-md bg-zinc-100 flex items-center justify-center">
            {photo ? (
              <img
                src={photo}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <UserRound className="w-16 h-16 text-zinc-300" />
            )}
          </div>
        </div>

        {/* Upload button */}
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png"
            className="hidden"
            onChange={handlePick}
          />
          <Button
            type="button"
            variant="outline"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full h-11 rounded-xl border-zinc-200 text-zinc-900 font-semibold hover:bg-zinc-50 gap-2"
          >
            <Upload className="w-4 h-4" />
            {isUploading ? "Uploading..." : "Upload Photo"}
          </Button>
          <div className="text-center text-xs text-zinc-500 space-y-0.5">
            <p>JPG, PNG up to 5MB</p>
            <p>Professional photo recommended</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
