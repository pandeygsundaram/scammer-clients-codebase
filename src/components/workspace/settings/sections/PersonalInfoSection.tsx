/**
 * components/workspace/settings/sections/PersonalInfoSection.tsx
 *
 * Editable personal / talent fields + read-only user account fields.
 */

"use client";

import {
  SectionCard,
  Field,
  FieldGrid,
  TextInput,
  TextArea,
  ReadOnlyField,
  BooleanToggle,
  SectionFooter,
  SaveButton,
} from "@/components/workspace/settings/ui/SettingsUI";
import type { ProfileFormState, ProfileSettingsStatus } from "@/components/workspace/settings/hooks/useProfileSettings";
import type { UserAccountUpdatePayload } from "@/types/userAccount";
import { User } from "lucide-react";

interface PersonalInfoSectionProps {
  form: ProfileFormState;
  status: ProfileSettingsStatus;
  onChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onSave: (payload: UserAccountUpdatePayload) => Promise<void>;
}

export function PersonalInfoSection({
  form,
  status,
  onChange,
  onSave,
}: PersonalInfoSectionProps) {
  const saving = status === "saving";

  const handleSave = () => {
    onSave({
      screen_name: form.screen_name || null,
      whatsapp_number: form.whatsapp_number || null,
      about_user: form.about_user || null,
      availability: form.availability || null,
      willing_relocate: form.willing_relocate,
      willing_travel: form.willing_travel,
    });
  };

  return (
    <SectionCard
      title="Personal Information"
      description="Your basic profile details visible to collaborators."
      icon={<User className="w-5 h-5" />}
    >
      <div className="space-y-4">
        {/* Read-only user data */}
        <FieldGrid cols={2}>
          <Field label="Full Name">
            <ReadOnlyField value={form.full_name} placeholder="Not set" />
          </Field>
          <Field label="Email">
            <ReadOnlyField value={form.email} placeholder="Not set" />
          </Field>
          <Field label="Mobile">
            <ReadOnlyField value={form.mobile} placeholder="Not set" />
          </Field>
        </FieldGrid>

        <div className="border-t border-slate-100 pt-4" />

        {/* Editable personal fields */}
        <FieldGrid cols={2}>
          <Field label="Screen Name" hint="Your public display name">
            <TextInput
              value={form.screen_name}
              onChange={(e) => onChange("screen_name", e.target.value)}
              placeholder="e.g. John Doe"
            />
          </Field>
          <Field label="WhatsApp Number">
            <TextInput
              value={form.whatsapp_number}
              onChange={(e) => onChange("whatsapp_number", e.target.value)}
              placeholder="+91 9876543210"
              type="tel"
            />
          </Field>
        </FieldGrid>

        <Field label="Availability" hint="e.g. Weekdays, Full-time, Mon–Fri">
          <TextInput
            value={form.availability}
            onChange={(e) => onChange("availability", e.target.value)}
            placeholder="Describe your availability"
          />
        </Field>

        <FieldGrid cols={2}>
          <BooleanToggle
            label="Willing to Relocate"
            value={form.willing_relocate}
            onChange={(v) => onChange("willing_relocate", v)}
          />
          <BooleanToggle
            label="Willing to Travel"
            value={form.willing_travel}
            onChange={(v) => onChange("willing_travel", v)}
          />
        </FieldGrid>

        <Field label="About You" hint="A short bio visible on your profile">
          <TextArea
            value={form.about_user}
            onChange={(e) => onChange("about_user", e.target.value)}
            placeholder="Tell collaborators about yourself…"
            rows={4}
          />
        </Field>
      </div>

      <SectionFooter>
        <SaveButton saving={saving} onClick={handleSave} />
      </SectionFooter>
    </SectionCard>
  );
}
