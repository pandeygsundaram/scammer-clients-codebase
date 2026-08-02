/**
 * components/workspace/settings/sections/CompanyInfoSection.tsx
 *
 * Company / agency profile fields — registered name, brand, year, about.
 */

"use client";

import { Building2 } from "lucide-react";
import {
  SectionCard,
  Field,
  FieldGrid,
  TextInput,
  TextArea,
  SectionFooter,
  SaveButton,
} from "@/components/workspace/settings/ui/SettingsUI";
import type { ProfileFormState, ProfileSettingsStatus } from "@/components/workspace/settings/hooks/useProfileSettings";
import type { UserAccountUpdatePayload } from "@/types/userAccount";

interface CompanyInfoSectionProps {
  form: ProfileFormState;
  status: ProfileSettingsStatus;
  onChange: <K extends keyof ProfileFormState>(field: K, value: ProfileFormState[K]) => void;
  onSave: (payload: UserAccountUpdatePayload) => Promise<void>;
}

export function CompanyInfoSection({
  form,
  status,
  onChange,
  onSave,
}: CompanyInfoSectionProps) {
  const saving = status === "saving";

  const handleSave = () => {
    onSave({
      registered_name: form.registered_name || null,
      brand_name: form.brand_name || null,
      established_year: form.established_year || null,
      about_company: form.about_company || null,
      // Location fields included here as they're logically part of company profile
      address: form.address || null,
      city: form.city || null,
      state: form.state || null,
      pincode: form.pincode || null,
      location: form.location || null,
    });
  };

  return (
    <SectionCard
      title="Company Information"
      description="Your organisation's profile details."
      icon={<Building2 className="w-5 h-5" />}
    >
      <div className="space-y-4">
        <FieldGrid cols={2}>
          <Field label="Registered Name" hint="Legal entity name">
            <TextInput
              value={form.registered_name}
              onChange={(e) => onChange("registered_name", e.target.value)}
              placeholder="Acme Media Pvt. Ltd."
            />
          </Field>
          <Field label="Brand Name" hint="Name visible to the public">
            <TextInput
              value={form.brand_name}
              onChange={(e) => onChange("brand_name", e.target.value)}
              placeholder="Acme Media"
            />
          </Field>
          <Field label="Established Year">
            <TextInput
              value={form.established_year}
              onChange={(e) => onChange("established_year", e.target.value)}
              placeholder="e.g. 2005"
              type="number"
              min={1800}
              max={new Date().getFullYear()}
            />
          </Field>
        </FieldGrid>

        <Field label="About the Company">
          <TextArea
            value={form.about_company}
            onChange={(e) => onChange("about_company", e.target.value)}
            placeholder="Tell the industry about your company, specialisations, achievements…"
            rows={4}
          />
        </Field>

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Office Location
          </p>
          <FieldGrid cols={2}>
            <Field label="Address" hint="Street / building">
              <TextInput
                value={form.address}
                onChange={(e) => onChange("address", e.target.value)}
                placeholder="123, Film Nagar"
              />
            </Field>
            <Field label="City">
              <TextInput
                value={form.city}
                onChange={(e) => onChange("city", e.target.value)}
                placeholder="Mumbai"
              />
            </Field>
            <Field label="State">
              <TextInput
                value={form.state}
                onChange={(e) => onChange("state", e.target.value)}
                placeholder="Maharashtra"
              />
            </Field>
            <Field label="Pincode">
              <TextInput
                value={form.pincode}
                onChange={(e) => onChange("pincode", e.target.value)}
                placeholder="400001"
                type="text"
                maxLength={10}
              />
            </Field>
          </FieldGrid>

          <div className="mt-4">
            <Field label="Map Link" hint="Please enter a valid HTTP/HTTPS link to the studio's map location.">
              <TextInput
                value={form.location}
                onChange={(e) => onChange("location", e.target.value)}
                placeholder="e.g. https://..."
              />
            </Field>
          </div>
        </div>
      </div>

      <SectionFooter>
        <SaveButton saving={saving} onClick={handleSave} />
      </SectionFooter>
    </SectionCard>
  );
}
