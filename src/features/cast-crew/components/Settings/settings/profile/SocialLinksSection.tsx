"use client";

import { Globe } from "lucide-react";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";

interface SocialLinksSectionProps {
  formData: BaseProfileFormData;
  onFormDataChange: (data: Partial<BaseProfileFormData>) => void;
}

export function SocialLinksSection({
  formData,
  onFormDataChange,
}: SocialLinksSectionProps) {
  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value });
  };

  const socialLinks = [
    {
      key: "instagram",
      label: "Instagram",
      placeholder: "@username or profile URL",
    },
    {
      key: "facebook_page",
      label: "Facebook",
      placeholder: "Profile or page URL",
    },
    {
      key: "twitter",
      label: "Twitter / X",
      placeholder: "@username or profile URL",
    },
    {
      key: "imdb_profile",
      label: "IMDb Profile",
      placeholder: "IMDb profile URL",
    },
    {
      key: "youtube_channel",
      label: "YouTube Channel",
      placeholder: "Channel URL",
    },
    { key: "linkedin_page", label: "LinkedIn", placeholder: "Profile URL" },
    {
      key: "website",
      label: "Personal Website / Portfolio",
      placeholder: "https://yourwebsite.com",
    },
    {
      key: "agency_showreel",
      label: "Showreel / Demo Reel URL",
      placeholder: "Vimeo, YouTube, or other URL",
    },
  ];

  return (
    <div className="pt-6 px-5">
      <div className="grid grid-cols-2 gap-4">
        {socialLinks.map((link) => (
          <TextField
            key={link.key}
            label={link.label}
            placeholder={link.placeholder}
            value={(formData as any)[link.key] || ""}
            onChange={(e) => handleChange(link.key, e.target.value)}
          />
        ))}

        <div className="col-span-2">
          <TextareaField
            label="Other Professional Links"
            placeholder="Behance, Vimeo, other platforms..."
            value={formData.other_link}
            onChange={(e) => handleChange("other_link", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
