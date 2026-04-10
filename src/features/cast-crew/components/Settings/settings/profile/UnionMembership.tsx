"use client";

import { Award } from "lucide-react";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";

interface UnionMembershipSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

export function UnionMembershipSection({
  formData,
  onFormDataChange,
}: UnionMembershipSectionProps) {
  const handleUnionChange = (field: string, value: string) => {
    onFormDataChange({
      union_membership: {
        ...formData.union_membership,
        [field]: value,
      },
    });
  };

  return (
    <div className="pt-6 px-5">
      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Union Affiliation"
          // required
          placeholder="e.g. SAG-AFTRA, CINTAA, FWICE, Non-Union"
          value={formData.union_membership.primary_membership || ""}
          onChange={(e) =>
            handleUnionChange("primary_membership", e.target.value)
          }
        />

        <TextField
          label="Membership ID / Card Number"
          // required
          placeholder="Enter membership ID"
          value={formData.union_membership.membership_number}
          onChange={(e) =>
            handleUnionChange("membership_number", e.target.value)
          }
        />

        <SelectField
          label="Membership Status"
          options={[
            { id: "active", name: "Active" },
            { id: "pending", name: "Pending" },
            { id: "expired", name: "Expired" },
          ]}
          value={formData.union_membership.status}
          onValueChange={(e) => handleUnionChange("status", e)}
        />

        <TextField
          label="Role / Category"
          placeholder="e.g., Member, Creative, Artist"
          value={formData.union_membership.role}
          onChange={(e) => handleUnionChange("role", e.target.value)}
        />

        <div className="col-span-2">
          <TextareaField
            label="Agent / Manager Details"
            placeholder="Name, agency, contact information..."
            value={formData.union_membership.agent_details}
            onChange={(e) => handleUnionChange("agent_details", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
