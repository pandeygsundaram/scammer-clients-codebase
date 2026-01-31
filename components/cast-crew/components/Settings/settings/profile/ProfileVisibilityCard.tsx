import React from "react";
import { Card } from "../../../../ui/card";

export default function ProfileVisibilityCard({
  formData,
  onFormDataChange,
}: {
  formData: any;
  onFormDataChange: (data: any) => void;
}) {
  return (
    <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
      <h3 className="text-[#111827] font-semibold text-base mb-3">
        Profile Visibility
      </h3>

      <div className="space-y-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            defaultChecked
            className="rounded border-[#E5E7EB] w-4 h-4"
          />
          <span className="text-[#374151] text-sm">
            Visible to casting directors
          </span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            defaultChecked
            className="rounded border-[#E5E7EB] w-4 h-4"
          />
          <span className="text-[#374151] text-sm">
            Available for auditions
          </span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            className="rounded border-[#E5E7EB] w-4 h-4"
          />
          <span className="text-[#374151] text-sm">
            Open to representation
          </span>
        </label>
      </div>
    </Card>
  );
}
