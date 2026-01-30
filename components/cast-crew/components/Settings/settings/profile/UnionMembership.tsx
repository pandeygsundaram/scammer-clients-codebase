"use client";

import { Award } from "lucide-react";
import { ProfileSectionCard } from "../../../../lib/custom-ui/ProfileSectionCard";
import { TextField } from "../../../../lib/custom-ui/TextField";
import { SelectField } from "../../../../lib/custom-ui/SelectField";
import { TextareaField } from "../../../../lib/custom-ui/TextareaField";
import { CastProfileFormData } from "@/components/cast-crew/lib/types/castProfile";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";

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
    <ProfileSectionCard
      title="Union & Industry Memberships"
      description="Provide details about your union affiliations and memberships."
    >
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Union Affiliation"
          required
          options={[
            { id: "SAG-AFTRA", name: "SAG-AFTRA" },
            { id: "CINTAA", name: "CINTAA (India)" },
            { id: "IFTDA", name: "IFTDA" },
            { id: "FWICE", name: "FWICE" },
            { id: "Non-Union", name: "Non-Union" },
            { id: "Open", name: "Open to Union & Non-Union" },
          ]}
          value={formData.union_membership.primary_membership}
          onValueChange={(e) => handleUnionChange("primary_membership", e)}
        />

        <TextField
          label="Membership ID / Card Number"
          required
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
    </ProfileSectionCard>
  );
}
