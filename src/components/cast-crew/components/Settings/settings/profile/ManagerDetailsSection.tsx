"use client";

import { Input } from "@/components/cast-crew/ui/input";
import { Label } from "@/components/cast-crew/ui/label";
import type { BaseProfileFormData } from "@/components/cast-crew/lib/types/baseProfile";

interface Props {
  formData: BaseProfileFormData | any;
  onFormDataChange: (updates: Partial<BaseProfileFormData>) => void;
}

export function ManagerDetailsSection({ formData, onFormDataChange }: Props) {
  const update = (key: keyof BaseProfileFormData, value: string) =>
    onFormDataChange({ [key]: value });

  return (
    <div className="p-5 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-zinc-700">
            Manager / Agent Name
          </Label>
          <Input
            value={formData.contact_person ?? ""}
            onChange={(e) => update("contact_person", e.target.value)}
            placeholder="Full name"
            className="h-10 rounded-lg border-zinc-200 text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-zinc-700">
            Designation / Role
          </Label>
          <Input
            value={formData.contact_person_designation ?? ""}
            onChange={(e) =>
              update("contact_person_designation", e.target.value)
            }
            placeholder="e.g. Agent, Manager, PR"
            className="h-10 rounded-lg border-zinc-200 text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-zinc-700">
            Contact Email
          </Label>
          <Input
            type="email"
            value={formData.contact_person_email ?? ""}
            onChange={(e) => update("contact_person_email", e.target.value)}
            placeholder="manager@example.com"
            className="h-10 rounded-lg border-zinc-200 text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-sm font-medium text-zinc-700">
            Contact Phone
          </Label>
          <Input
            type="tel"
            value={formData.contact_person_phone ?? ""}
            onChange={(e) => update("contact_person_phone", e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className="h-10 rounded-lg border-zinc-200 text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10"
          />
        </div>
      </div>
    </div>
  );
}
