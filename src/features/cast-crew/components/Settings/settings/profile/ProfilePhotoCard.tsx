"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, CheckCircle, FileBadge, Pencil } from "lucide-react";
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
  const [isUploading, setIsUploading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");

  // Keep the displayed photo in sync with form state. Depends on
  // `formData.image` ONLY (not the whole formData object) and does NOT
  // trigger the upload — the upload runs once, inline in handleFileChange.
  // The old version watched `[formData, selectedFile]` and re-ran the
  // upload every time the upload itself mutated formData → an infinite
  // PATCH loop and a card stuck "loading".
  useEffect(() => {
    setProfilePhoto(formData.image);
    if (formData.image) setProfileMode("view");
  }, [formData.image]);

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

  // Upload the picked file immediately — a single PATCH. We show an
  // optimistic local preview while the request is in flight, then swap in
  // the persisted server URL and push it into form state. Doing the upload
  // here (instead of from an effect watching the file) prevents the
  // re-entrant PATCH loop the previous implementation had.
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be under 5MB");
      return;
    }
    // Reset the input so picking the same file again still fires onChange.
    e.target.value = "";
    if (isUploading) return;

    const previewUrl = URL.createObjectURL(file);
    setProfilePhoto(previewUrl);

    try {
      setIsUploading(true);
      const imageUrl = await uploadProfilePhoto(file);
      setProfilePhoto(imageUrl);
      setProfileMode("view");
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

        <h2 className="text-2xl font-bold text-zinc-900 mt-8 tracking-tight">
          Welcome, {firstName}!
        </h2>
        <p className="text-[15px] font-normal text-zinc-600 mt-4 leading-snug max-w-65">
          Complete your profile to increase your visibility.
        </p>
        <p className="text-[15px] font-normal text-zinc-500 mt-6 leading-snug max-w-65">
          A professional headshot is your first impression. Make it count!
        </p>

        {/* CTA */}
        <Button
          onClick={() =>
            document.getElementById("profile-photo-input")?.click()
          }
          disabled={isUploading}
          className="w-full h-12 bg-[#2D6BE3] hover:bg-[#245AC4] text-white rounded-2xl text-[15px] font-bold shadow-md mt-8 transition disabled:opacity-50"
        >
          {isUploading ? "Uploading..." : "Complete Profile Setup"}
        </Button>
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
            className="absolute bottom-0 right-0 p-2 bg-white text-[#007FFF] rounded-full hover:bg-zinc-50 transition-colors shadow-md ring-2 ring-white border border-zinc-200"
          >
            <Pencil className="h-4 w-4" />
          </button>
        </div>

        {/* Name & role */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-[28px] leading-tight font-bold text-zinc-900 tracking-tight">
              {displayName}
            </h3>
            {isVerified && (
              <CheckCircle className="w-5 h-5 text-white fill-[#007FFF]" />
            )}
          </div>
          <p className="text-base font-bold text-zinc-500 mt-1">{roleLabel}</p>

          <div className="flex items-center justify-center gap-3 mt-4">
            <Badge className="rounded-full hover:bg-white px-4 py-1 text-sm font-bold bg-white text-zinc-900 border border-zinc-900">
              {userType}
            </Badge>
            {profile?.hasActiveSubscription ? (
              <span className="flex items-center gap-1.5 text-[13px] text-zinc-600 font-bold uppercase tracking-wider">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Active
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[13px] text-zinc-600 font-bold uppercase tracking-wider">
                <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
                Inactive
              </span>
            )}
          </div>
        </div>

        {isVerified && (
          <div className="mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#007FFF] border border-blue-100">
              <FileBadge className="h-3.5 w-3.5" />
              <span className="text-[11px] font-semibold tracking-wide uppercase">
                Verified Artist
              </span>
            </div>
          </div>
        )}

        {/* Stats — soft gray rounded panel, evenly spaced columns. */}
        <div className="grid grid-cols-3 w-full rounded-2xl bg-zinc-50 border border-zinc-100 py-5 mb-6">
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-zinc-900">
              {projects || 0}
            </span>
            <span className="text-[11px] text-zinc-400 uppercase font-semibold tracking-wide">
              Projects
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-zinc-900">
              {formData?.experience?.acting_level?.length || 0}
            </span>
            <span className="text-[11px] text-zinc-400 uppercase font-semibold tracking-wide">
              Rating
            </span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-zinc-900">
              {formData?.experience?.total_experience || 0}
            </span>
            <span className="text-[11px] text-zinc-400 uppercase font-semibold tracking-wide">
              Exp
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <Button
            variant="outline"
            className="w-full border-zinc-200 hover:bg-zinc-50 text-zinc-700 rounded-2xl h-12 text-[15px] font-semibold shadow-sm"
          >
            View Public Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
