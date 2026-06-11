"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, CheckCircle, FileBadge, Pencil, Star } from "lucide-react";
import Image from "next/image";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { api } from "@/lib/api/client";
import ProfilePhotoSkeleton from "./ProfilePhotoSkeleton";
import { Badge } from "@/components/ui/badge";
import { useCastCrewStore } from "@/store/useCastCrewStore";

type Props = {
  formData: CastProfileFormData | CrewProfileFormData;
  projects: any;
  initialProfile: any;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
};

export default function ProfilePhotoCard({
  initialProfile,
  projects,
  formData,
  onFormDataChange,
}: Props) {
  // Two modes only:
  //   - `upload` → no photo yet, show the welcome card (matches design)
  //   - `view`   → photo exists, show the profile summary card
  // The previous `onboarding` mode was a near-duplicate of `upload` and
  // has been removed.
  const [profileMode, setProfileMode] = useState<"upload" | "view">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");

  useEffect(() => {
    setProfilePhoto(formData.image);
    if (formData.image) setProfileMode("view");
    if (selectedFile) handleSave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData, selectedFile]);

  const roleLabel = initialProfile?.user?.sub_department?.name ?? "";

  const uploadProfilePhoto = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append("image", file);
    const response: any = await api.uploadPatch("/accounts/user-account/", fd);
    // Backend envelope: { status_code, status, message, data: { image, … } }
    // — the image URL lives at `response.data.image`. Older paths used
    // `response.image`, so we probe both for safety.
    const imageUrl =
      response?.data?.image ?? response?.image ?? null;
    if (!imageUrl) {
      throw new Error("Profile photo upload failed");
    }
    return imageUrl;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be under 5MB");
      return;
    }
    setSelectedFile(file);
    const previewUrl = URL.createObjectURL(file);
    onFormDataChange({ image: previewUrl });
  };

  const handleSave = async () => {
    if (!selectedFile) return;
    try {
      setIsUploading(true);
      const imageUrl = await uploadProfilePhoto(selectedFile);
      setProfileMode("view");
      setProfilePhoto(imageUrl);
      // Push the persisted URL back into form state so the next profile
      // save (and re-renders) use the real server URL instead of the
      // local blob preview created in handleFileChange.
      onFormDataChange({ image: imageUrl });
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  // Welcome name — real API data only. Falls back to "there" if nothing
  // is present so we never render the literal string "Name".
  const fullName =
    formData?.user?.full_name?.trim() ||
    initialProfile?.user?.full_name?.trim() ||
    initialProfile?.user?.first_name ||
    "";
  const firstName = fullName.split(" ")[0] || "there";

  const displayName =
    formData?.screen_name || fullName || "Unknown User";
  const isVerified = !!formData?.union_membership?.primary_membership;
  const profile = useCastCrewStore((state) => state.profile);
  const userType = initialProfile?.plan || "PRO";

  // ── Pre-upload (welcome) state ─────────────────────────────────────────────
  if (profileMode === "upload") {
    return (
      <Card className="rounded-2xl border border-zinc-200 shadow-sm bg-white p-8 flex flex-col items-center text-center">
        <input
          type="file"
          accept="image/png,image/jpeg"
          className="hidden"
          id="profile-photo-input"
          onChange={handleFileChange}
        />

        {/* Dashed circle uploader with corner "+" badge */}
        <button
          type="button"
          onClick={() =>
            document.getElementById("profile-photo-input")?.click()
          }
          className="relative w-32 h-32 rounded-full border-2 border-dashed border-zinc-300 hover:border-[#007FFF] hover:bg-blue-50/30 flex flex-col items-center justify-center transition-colors group"
        >
          <Camera className="w-7 h-7 text-zinc-400 group-hover:text-[#007FFF] mb-1 transition-colors" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 group-hover:text-[#007FFF] transition-colors">
            Upload
          </span>
          <span className="absolute -bottom-1 -right-1 h-9 w-9 rounded-full bg-[#007FFF] border-[3px] border-white shadow-sm flex items-center justify-center text-white text-xl leading-none">
            +
          </span>
        </button>

        <h2 className="text-[22px] font-bold text-zinc-900 mt-6 tracking-tight">
          Welcome, {firstName}!
        </h2>
        <p className="text-[15px] font-normal text-zinc-600 mt-3 leading-snug max-w-65">
          Complete your profile to increase your visibility to casting
          directors.
        </p>

        {/* Pro Tip */}
        <div className="w-full mt-6 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-left">
          <div className="flex items-start gap-2">
            <Star className="w-4 h-4 text-[#007FFF] fill-[#007FFF] mt-0.5 shrink-0" />
            <div>
              <p className="text-[13px] font-bold text-[#007FFF] leading-none">
                Pro Tip
              </p>
              <p className="text-[13px] font-normal text-zinc-700 mt-1.5 leading-snug">
                Profiles with a headshot and demo reel get{" "}
                <span className="font-bold text-zinc-900">5× more views</span>.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <Button
          onClick={() =>
            document.getElementById("profile-photo-input")?.click()
          }
          disabled={isUploading}
          className="w-full h-12 bg-[#2D6BE3] hover:bg-[#245AC4] text-white rounded-xl text-[15px] font-bold shadow-sm mt-6 transition disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : "Complete Profile Setup"}
        </Button>

        {/* Secondary action — design uses a subtle gray link, not a button */}
        <button
          type="button"
          onClick={() => {
            /* placeholder — caller can wire this to navigate away */
          }}
          className="mt-4 text-[13px] font-medium text-zinc-500 hover:text-zinc-700 transition-colors"
        >
          I&apos;ll do this later
        </button>
      </Card>
    );
  }

  // ── Loading skeleton while a freshly-picked photo is being uploaded ────────
  if (isUploading && profilePhoto) {
    return <ProfilePhotoSkeleton />;
  }

  // ── View mode (photo exists) ───────────────────────────────────────────────
  return (
    <Card className="shadow-sm border-zinc-200 rounded-2xl overflow-hidden bg-white">
      <CardContent className="flex flex-col items-center py-8 px-10">
        {/* Avatar */}
        <div className="relative mb-4">
          <div className="h-28 w-28 rounded-full border border-zinc-200 shadow-md overflow-hidden">
            <Image
              src={profilePhoto}
              alt={displayName}
              width={112}
              height={112}
              className="object-cover h-full w-full"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedFile(null);
              setProfileMode("upload");
            }}
            className="absolute bottom-0 right-0 p-2 bg-white text-zinc-900 rounded-full hover:bg-zinc-100 transition-colors shadow-sm ring-2 ring-white border border-zinc-200"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>

        {/* Name & role */}
        <div className="text-center space-y-2 mb-4">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">
              {displayName}
            </h3>
            {isVerified && (
              <CheckCircle className="w-5 h-5 text-white fill-[#007FFF]" />
            )}
          </div>
          <p className="text-sm font-medium text-zinc-500">{roleLabel}</p>

          <div className="flex items-center justify-center gap-2 mt-4">
            <Badge className="rounded-full hover:bg-white px-3 py-0.5 text-xs font-bold bg-white text-zinc-900 border border-zinc-900">
              {userType}
            </Badge>
            {profile?.hasActiveSubscription ? (
              <span className="flex items-center gap-1.5 text-[12px] text-zinc-500 font-bold uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Active
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[12px] text-zinc-500 font-bold uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-zinc-300" />
                Inactive
              </span>
            )}
          </div>
        </div>

        {isVerified && (
          <div className="mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#007FFF] border border-blue-100">
              <FileBadge className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                Verified Artist
              </span>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 w-full border-y border-zinc-100 py-6 mb-6">
          <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
            <span className="text-lg font-bold text-zinc-900">
              {projects || 0}
            </span>
            <span className="text-[10px] text-zinc-400 uppercase font-medium">
              Projects
            </span>
          </div>
          <div className="flex flex-col items-center gap-1 border-r border-zinc-100">
            <span className="text-lg font-bold text-zinc-900">
              {formData?.experience?.acting_level?.length || 0}
            </span>
            <span className="text-[10px] text-zinc-400 uppercase font-medium">
              Rating
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-lg font-bold text-zinc-900">
              {formData?.experience?.total_experience || 0}
            </span>
            <span className="text-[10px] text-zinc-400 uppercase font-medium">
              Experience
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full px-4">
          <Button
            variant="outline"
            className="w-full border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-lg h-10 text-[14px] font-medium"
          >
            View Public Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
