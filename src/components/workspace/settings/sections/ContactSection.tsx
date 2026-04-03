/**
 * components/workspace/settings/sections/ContactSection.tsx
 *
 * Contact person details — name, designation, email, phone.
 */

"use client";

import { Phone } from "lucide-react";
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

interface ContactSectionProps {
  form: ProfileFormState;
  status: ProfileSettingsStatus;
  onChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onSave: (payload: UserAccountUpdatePayload) => Promise<void>;
}

export function ContactSection({
  form,
  status,
  onChange,
  onSave,
}: ContactSectionProps) {
  const saving = status === "saving";

  const handleSave = () => {
    onSave({
      contact_person: form.contact_person || null,
      contact_person_designation: form.contact_person_designation || null,
      contact_person_email: form.contact_person_email || null,
      contact_person_phone: form.contact_person_phone || null,
    });
  };

  return (
    <SectionCard
      title="Contact Person"
      description="Primary point of contact for business enquiries."
      icon={<Phone className="w-5 h-5" />}
    >
      <div className="space-y-4">
        <FieldGrid cols={2}>
          <Field label="Full Name">
            <TextInput
              value={form.contact_person}
              onChange={(e) => onChange("contact_person", e.target.value)}
              placeholder="Jane Smith"
            />
          </Field>
          <Field label="Designation">
            <TextInput
              value={form.contact_person_designation}
              onChange={(e) => onChange("contact_person_designation", e.target.value)}
              placeholder="Head of Sales"
            />
          </Field>
          <Field label="Email">
            <TextInput
              value={form.contact_person_email}
              onChange={(e) => onChange("contact_person_email", e.target.value)}
              placeholder="jane@company.com"
              type="email"
            />
          </Field>
          <Field label="Phone">
            <TextInput
              value={form.contact_person_phone}
              onChange={(e) => onChange("contact_person_phone", e.target.value)}
              placeholder="+91 9876543210"
              type="tel"
            />
          </Field>
        </FieldGrid>
      </div>

      <SectionFooter>
        <SaveButton saving={saving} onClick={handleSave} />
      </SectionFooter>
    </SectionCard>
  );
}
