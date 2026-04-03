/**
 * components/workspace/settings/sections/ProfileImageSection.tsx
 *
 * Handles profile photo display + file-picker upload.
 * The actual upload is deferred to the parent save action (via handleImageSelect).
 */

"use client";

import { useRef } from "react";
import { Camera, User } from "lucide-react";
import { motion } from "motion/react";
import { SectionCard } from "@/components/workspace/settings/ui/SettingsUI";

interface ProfileImageSectionProps {
  /** Current image URL from backend */
  currentImageUrl: string;
  /** Local object URL for in-progress selection (before save) */
  previewUrl: string;
  /** Full name / screen name for alt text */
  displayName: string;
  /** Called when the user picks a new file */
  onImageSelect: (file: File) => void;
}

export function ProfileImageSection({
  currentImageUrl,
  previewUrl,
  displayName,
  onImageSelect,
}: ProfileImageSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const displayUrl = previewUrl || currentImageUrl;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Basic client-side validation
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5 MB.");
      return;
    }

    onImageSelect(file);
    // Reset input so the same file can be re-selected after clearing
    e.target.value = "";
  };

  return (
    <SectionCard
      title="Profile Photo"
      description="A clear headshot or logo helps others recognise you."
    >
      <div className="flex items-center gap-6">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 flex items-center justify-center">
            {displayUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayUrl}
                alt={displayName || "Profile photo"}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-10 h-10 text-slate-400" />
            )}
          </div>

          {/* Overlay camera button */}
          <motion.button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="absolute bottom-0 right-0 w-8 h-8 bg-[#4880FF] rounded-full border-2 border-white
              flex items-center justify-center shadow-md"
            title="Change photo"
          >
            <Camera className="w-3.5 h-3.5 text-white" />
          </motion.button>
        </div>

        {/* Text + button */}
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-slate-700">
            {displayName || "Upload a profile photo"}
          </p>
          <p className="text-xs text-slate-400">
            JPG, PNG or WEBP · Max 5 MB · Will be saved when you click Save Changes
          </p>
          <motion.button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="self-start h-9 px-4 text-sm font-medium text-[#4880FF] border border-[#4880FF] rounded-lg
              hover:bg-[#F0F5FF] transition-all"
          >
            {displayUrl ? "Change Photo" : "Upload Photo"}
          </motion.button>
          {previewUrl && (
            <p className="text-xs text-amber-600 font-medium">
              ⚠ New photo selected — save to apply.
            </p>
          )}
        </div>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </SectionCard>
  );
}
