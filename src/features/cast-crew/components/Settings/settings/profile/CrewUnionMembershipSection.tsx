"use client";

import { useMemo, useState } from "react";
import { Award, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewUnionMembershipSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// Common Indian film/TV industry unions and guilds. Each `id` doubles
// as the persisted value because the BE field
// `union_membership.primary_membership` is a free-text string (per
// Swagger, maxLength 250). If BE adds a dedicated lookup later, swap
// the `id`s to UUIDs without touching anything else.
const UNION_OPTIONS = [
  {
    id: "FWICE",
    name: "FWICE (Federation of Western India Cine Employees)",
  },
  { id: "CINTAA", name: "CINTAA (Cine and TV Artistes' Association)" },
  {
    id: "WICA",
    name: "WICA (Western India Cinematographers' Association)",
  },
  {
    id: "IFTPC",
    name: "IFTPC (Indian Film & TV Producers Council)",
  },
  {
    id: "AICWA",
    name: "AICWA (All Indian Cine Workers Association)",
  },
  { id: "IFTDA", name: "IFTDA (Indian Film & TV Directors' Association)" },
  { id: "SWA", name: "SWA (Screenwriters Association)" },
  { id: "other", name: "Other" },
];

export function CrewUnionMembershipSection({
  formData,
  onFormDataChange,
}: CrewUnionMembershipSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  const union = formData.union_membership;
  const otherMemberships = ((formData as any).other_memberships ?? "") as string;

  const handleUnionChange = (field: string, value: string) => {
    onFormDataChange({
      union_membership: { ...union, [field]: value },
    });
  };

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value } as any);
  };

  // No required fields per the design — section flips to Completed
  // once the user has either picked a union, entered a membership ID,
  // or listed any other memberships.
  const isCompleted = useMemo(
    () =>
      !!union?.primary_membership?.trim() ||
      !!union?.membership_number?.trim() ||
      !!otherMemberships.trim(),
    [union?.primary_membership, union?.membership_number, otherMemberships],
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Award className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Union &amp; Industry Memberships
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {/* Row 1 — Union Membership (select) + Membership ID (text) */}
              <SelectField
                label="Union Membership"
                options={UNION_OPTIONS}
                value={union?.primary_membership}
                onValueChange={(value) =>
                  handleUnionChange("primary_membership", value)
                }
                placeholder="Select union"
              />
              <TextField
                label="Membership ID"
                placeholder="Enter membership ID"
                value={union?.membership_number || ""}
                onChange={(e) =>
                  handleUnionChange("membership_number", e.target.value)
                }
              />

              {/* Row 2 — Other Professional Memberships (full-width textarea) */}
              <div className="sm:col-span-2">
                <TextareaField
                  label="Other Professional Memberships"
                  placeholder="List any other industry associations, guilds, or professional bodies..."
                  value={otherMemberships}
                  onChange={(e) =>
                    handleChange("other_memberships", e.target.value)
                  }
                />
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
