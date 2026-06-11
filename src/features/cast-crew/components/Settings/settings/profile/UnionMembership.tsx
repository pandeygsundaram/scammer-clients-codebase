"use client";

import { useMemo, useState } from "react";
import { Award, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface UnionMembershipSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

const MEMBERSHIP_STATUS_OPTIONS = [
  { id: "active", name: "Active" },
  { id: "pending", name: "Pending" },
  { id: "expired", name: "Expired" },
];

export function UnionMembershipSection({
  formData,
  onFormDataChange,
}: UnionMembershipSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  const union = formData.union_membership;

  const handleUnionChange = (field: string, value: string) => {
    onFormDataChange({
      union_membership: {
        ...union,
        [field]: value,
      },
    });
  };

  // Section-level required signal — three required fields per design:
  // Primary Union Membership, Membership ID, Membership Status.
  const isCompleted = useMemo(
    () =>
      !!union?.primary_membership?.trim() &&
      !!union?.membership_number?.trim() &&
      !!union?.status,
    [union?.primary_membership, union?.membership_number, union?.status],
  );

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle. Icon + title + *Required indicator
          + completion badge on the left, chevron on the right. */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <Award className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Union &amp; Industry Memberships
          </h3>
          {/* Section-level required indicator — distinct from the per-field
              `*` markers. Tells the user at-a-glance that this whole
              section contains required fields. */}
          <span className="inline-flex items-center text-[12px] font-medium text-red-500 leading-none">
            <span className="text-red-500 mr-0.5">*</span>Required
          </span>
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
              <TextField
                label="Primary Union Membership"
                required
                placeholder="Enter Union Name (e.g. CINTAA, WICA, State Union)"
                value={union?.primary_membership || ""}
                onChange={(e) =>
                  handleUnionChange("primary_membership", e.target.value)
                }
              />

              <TextField
                label="Membership ID / Card Number"
                required
                placeholder="Enter membership ID"
                value={union?.membership_number || ""}
                onChange={(e) =>
                  handleUnionChange("membership_number", e.target.value)
                }
              />

              <SelectField
                label="Membership Status"
                required
                options={MEMBERSHIP_STATUS_OPTIONS}
                value={union?.status}
                onValueChange={(value) => handleUnionChange("status", value)}
                placeholder="Select status"
              />

              <TextField
                label="Role / Category Manager"
                placeholder="Enter role or manager category"
                value={union?.role || ""}
                onChange={(e) => handleUnionChange("role", e.target.value)}
              />

              <div className="md:col-span-2">
                <TextareaField
                  label="Agent / Manager Details"
                  placeholder="Name, agency, contact information..."
                  value={union?.agent_details || ""}
                  onChange={(e) =>
                    handleUnionChange("agent_details", e.target.value)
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
