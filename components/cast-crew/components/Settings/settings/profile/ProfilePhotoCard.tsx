"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../../../../ui/button";
import { Card } from "../../../../ui/card";
import {
  Camera,
  CheckCircle,
  FileBadge,
  Pencil,
  Plus,
  Star,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { api } from "@/shared/lib/api/client";
import ProfilePhotoSkeleton from "./ProfilePhotoSkeleton";
import { CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAppSelector } from "@/shared/store/hooks";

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
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("upload");

  console.log("PROFILE DATA: ", projects);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState("");

  useEffect(() => {
    setProfilePhoto(formData.image);
    formData.image && setProfileMode("view");
    if (selectedFile) handleSave();
  }, [formData, selectedFile]);

  const roleLabel = initialProfile?.user.sub_department.name;

  const uploadProfilePhoto = async (file: File) => {
    const fd = new FormData();
    fd.append("image", file);

    const response: any = await api.uploadPatch("/accounts/user-account/", fd);
    if (!response.image) {
      throw new Error("Profile photo upload failed");
    }
    return response;
  };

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
      const res = await uploadProfilePhoto(selectedFile);
      setProfileMode("view");
      setProfilePhoto(res.image);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const displayName =
    formData?.screen_name || formData?.user?.full_name || "Unknown User";

  const isVerified = !!formData?.union_membership?.primary_membership;

  const isActive = formData?.union_membership?.status === "active";

  console.log("initialProfile", initialProfile);
  const { profile } = useAppSelector((state) => state.castCrew);
  console.log("PROFILEEE", profile);

  const userType = initialProfile?.plan || "PRO";

  return (
    <Card className="rounded-xl max-w-sm min-w-xs border border-zinc-200 shadow-sm sticky bg-white overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      <div className="relative z-10 min-h-[420px] flex flex-col justify-center">
        {/* Onboarding */}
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

        {/* Upload */}
        {profileMode === "upload" && (
          <div className="w-full max-w-sm min-w-xs bg-white rounded-2xl shadow-md border border-gray-100 p-8 flex flex-col items-center text-center">
            {/* FILE INPUT */}
            <input
              key={profileMode}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              id="profile-photo-input"
              onChange={handleFileChange}
            />

            {/* UPLOAD CIRCLE */}
            <div
              onClick={() =>
                document.getElementById("profile-photo-input")?.click()
              }
              className="relative w-40 h-40 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer mb-6"
            >
              <div className="flex flex-col items-center text-gray-400">
                <Camera className="w-6 h-6 mb-1" />
                <span className="text-xs font-semibold tracking-wide">
                  Upload
                </span>
              </div>

              {/* PLUS BUTTON */}
              <div className="absolute bottom-0.5 right-0.5 w-10 h-10 rounded-full bg-[#1D7AE2] flex items-center justify-center shadow-md border-2 border-white">
                <span className="text-white text-xl leading-none">+</span>
              </div>
            </div>

            {/* TEXT CONTENT */}
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Welcome, Name!
            </h2>

            <p className="text-gray-500 text-sm mb-4 leading-relaxed">
              Complete your profile to increase your visibility.
            </p>

            <p className="text-gray-400 text-sm mb-6 leading-relaxed">
              A professional headshot is your first impression. Make it count!
            </p>

            {/* CTA BUTTON */}
            <button
              onClick={handleSave}
              disabled={!selectedFile || isUploading}
              className="w-full h-12 bg-[#1D7AE2] text-white rounded-xl font-semibold shadow-md hover:bg-[#1669C1] transition disabled:opacity-50"
            >
              {isUploading ? "Uploading..." : "Complete Profile Setup"}
            </button>

            {/* BACK BUTTON */}
            <button
              onClick={() => {
                if (!profilePhoto) setProfileMode("onboarding");
                else setProfileMode("view");
              }}
              className="mt-4 text-sm text-gray-500 hover:text-gray-700"
            >
              Back
            </button>
          </div>
        )}

        {/* View */}
        {profileMode === "view" &&
          (isUploading && profilePhoto ? (
            <ProfilePhotoSkeleton />
          ) : (
            <Card className="shadow-sm border-zinc-200 rounded-xl overflow-hidden bg-white">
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

                {/* Name & Role */}
                <div className="text-center space-y-2 mb-4">
                  <div className="flex items-center justify-center gap-2">
                    <h3 className="text-2xl font-bold text-zinc-900 tracking-tight">
                      {displayName}
                    </h3>

                    {isVerified && (
                      <CheckCircle className="w-5 h-5 text-white fill-[#007FFF]" />
                    )}
                  </div>

                  <p className="text-sm font-medium text-zinc-500">
                    {roleLabel}
                  </p>

                  {/* Badge Row */}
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
                        <span className="h-2 w-2 rounded-full bg-emerald-500" />
                        Inactive
                      </span>
                    )}
                  </div>
                </div>

                {/* Verified Badge */}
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

                {/* Stats (REAL DATA READY) */}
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

                {/* Button */}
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
          ))}
      </div>
    </Card>
  );
}
