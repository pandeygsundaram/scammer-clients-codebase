/**
 * components/workspace/settings/sections/SocialLinksSection.tsx
 *
 * Online presence — website, socials, showreel, other links.
 */

"use client";

import { Link } from "lucide-react";
import {
  SectionCard,
  Field,
  FieldGrid,
  TextInput,
  SectionFooter,
  SaveButton,
} from "@/components/workspace/settings/ui/SettingsUI";
import type { ProfileFormState, ProfileSettingsStatus } from "@/components/workspace/settings/hooks/useProfileSettings";
import type { UserAccountUpdatePayload } from "@/types/userAccount";

interface SocialLinksSectionProps {
  form: ProfileFormState;
  status: ProfileSettingsStatus;
  onChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onSave: (payload: UserAccountUpdatePayload) => Promise<void>;
}

// Each row: field key, label, placeholder
const LINK_FIELDS: {
  key: keyof Pick<
    ProfileFormState,
    | "website"
    | "linkedin_page"
    | "instagram"
    | "facebook_page"
    | "twitter"
    | "youtube_channel"
    | "behance_dribbble"
    | "agency_showreel"
    | "other_link"
  >;
  label: string;
  placeholder: string;
}[] = [
  { key: "website", label: "Website", placeholder: "https://yourcompany.com" },
  { key: "linkedin_page", label: "LinkedIn", placeholder: "https://linkedin.com/company/..." },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/..." },
  { key: "facebook_page", label: "Facebook", placeholder: "https://facebook.com/..." },
  { key: "twitter", label: "Twitter / X", placeholder: "https://twitter.com/..." },
  { key: "youtube_channel", label: "YouTube Channel", placeholder: "https://youtube.com/c/..." },
  { key: "behance_dribbble", label: "Behance / Dribbble", placeholder: "https://behance.net/..." },
  { key: "agency_showreel", label: "Agency Showreel", placeholder: "https://vimeo.com/..." },
  { key: "other_link", label: "Other Link", placeholder: "Any additional URL" },
];

export function SocialLinksSection({
  form,
  status,
  onChange,
  onSave,
}: SocialLinksSectionProps) {
  const saving = status === "saving";

  const handleSave = () => {
    const payload: UserAccountUpdatePayload = {};
    LINK_FIELDS.forEach(({ key }) => {
      payload[key] = (form[key] as string) || null;
    });
    onSave(payload);
  };

  return (
    <SectionCard
      title="Online Presence"
      description="Links to your website, social media, and portfolio."
      icon={<Link className="w-5 h-5" />}
    >
      <FieldGrid cols={2}>
        {LINK_FIELDS.map(({ key, label, placeholder }) => (
          <Field key={key} label={label}>
            <TextInput
              value={form[key] as string}
              onChange={(e) => onChange(key, e.target.value)}
              placeholder={placeholder}
              type="url"
            />
          </Field>
        ))}
      </FieldGrid>

      <SectionFooter>
        <SaveButton saving={saving} onClick={handleSave} />
      </SectionFooter>
    </SectionCard>
  );
}
