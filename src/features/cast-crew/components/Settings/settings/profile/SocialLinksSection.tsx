"use client";

import { useMemo, useState } from "react";
import { Globe, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";
import { cn } from "@/lib/utils";

interface SocialLinksSectionProps {
  formData: BaseProfileFormData;
  onFormDataChange: (data: Partial<BaseProfileFormData>) => void;
}

// Field config drives both the grid and the completion check so the
// two never drift apart. The order mirrors the design.
const SOCIAL_FIELDS = [
  { key: "instagram", label: "Instagram", placeholder: "@username or profile URL" },
  { key: "facebook_page", label: "Facebook", placeholder: "Profile or page URL" },
  { key: "twitter", label: "Twitter / X", placeholder: "@username or profile URL" },
  { key: "imdb_profile", label: "IMDb Profile", placeholder: "IMDb profile URL" },
  { key: "youtube_channel", label: "YouTube Channel", placeholder: "Channel URL" },
  { key: "linkedin_page", label: "LinkedIn", placeholder: "Profile URL" },
  { key: "website", label: "Personal Website / Portfolio", placeholder: "https://yourwebsite.com" },
  { key: "agency_showreel", label: "Showreel / Demo Reel URL", placeholder: "Vimeo, YouTube, or other URL" },
] as const;

export function SocialLinksSection({
  formData,
  onFormDataChange,
}: SocialLinksSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value });
  };

  // No required fields in this section — "Completed" means the user has
  // filled in at least one social link (or the Other Professional Links
  // textarea). Matches what the design's green pill implies.
  const isCompleted = useMemo(() => {
    const hasAnySocial = SOCIAL_FIELDS.some(
      (field) => !!(formData as any)[field.key]?.trim?.(),
    );
    return (
      hasAnySocial ||
      !!formData.other_link?.trim?.() ||
      !!(formData as any).wikipedia?.trim?.()
    );
  }, [formData]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Globe className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Social Media &amp; Online Presence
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
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              {SOCIAL_FIELDS.map((field) => (
                <TextField
                  key={field.key}
                  label={field.label}
                  placeholder={field.placeholder}
                  value={(formData as any)[field.key] || ""}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                />
              ))}

              {/* Wikipedia + Other Professional Link — laid out as a two-field
                  row like the rows above. `wikipedia` is FE-only for now (not
                  in the payload); `other_link` is the existing payload key. */}
              <TextField
                label="Wikipedia"
                placeholder="Wikipedia article URL"
                value={(formData as any).wikipedia || ""}
                onChange={(e) => handleChange("wikipedia", e.target.value)}
              />
              <TextField
                label="Other Professional Link"
                placeholder="Behance, Vimeo, Google Drive, other platforms..."
                value={formData.other_link || ""}
                onChange={(e) => handleChange("other_link", e.target.value)}
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
