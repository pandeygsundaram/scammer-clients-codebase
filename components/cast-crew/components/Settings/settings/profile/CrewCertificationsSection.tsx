"use client";

import { Input } from "../../../../ui/input";
import { Label } from "../../../../ui/label";
import type { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { useState } from "react";
import { Button } from "../../../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/cast-crew/ui/select";
import { Plus, X } from "lucide-react";
import { Card } from "@/components/cast-crew/ui/card";
import { ProfileSectionCard } from "@/components/cast-crew/lib/custom-ui/ProfileSectionCard";

/* ================= OPTIONS ================= */

export const LICENSE_OPTIONS = [
  { id: "yes_valid", name: "Yes - Valid" },
  { id: "yes_heavy_vehicle", name: "Yes - Including heavy Vehicle" },
  { id: "no", name: "No" },
];

export const PASSPORT_OPTIONS = [
  { id: "yes_valid", name: "Yes Valid" },
  { id: "yes_expired", name: "Yes Expired" },
  { id: "no", name: "No" },
];

/* ================= PROPS ================= */

interface Props {
  formData: CrewProfileFormData;
  onFormDataChange: (data: Partial<CrewProfileFormData>) => void;
}

/* ================= COMPONENT ================= */

export function CrewCertificationsSection({
  formData,
  onFormDataChange,
}: Props) {
  const [newCertification, setNewCertification] = useState("");

  const certifications = formData.certification.certification || [];

  /* ---------- Handlers ---------- */

  const addCertification = () => {
    if (!newCertification.trim()) return;

    onFormDataChange({
      certification: {
        ...formData.certification,
        certification: [...certifications, newCertification.trim()],
      },
    });

    setNewCertification("");
  };

  const removeCertification = (value: string) => {
    onFormDataChange({
      certification: {
        ...formData.certification,
        certification: certifications.filter((c) => c !== value),
      },
    });
  };

  const updateField = (field: string, value: string) => {
    onFormDataChange({
      certification: {
        ...formData.certification,
        [field]: value,
      },
    });
  };

  /* ================= JSX ================= */

  return (
    <div className="px-5 space-y-6">
      <Card className="p-0 rounded-xl border-none shadow-none">
        <div className="space-y-6">
          {/* -------- Professional Certifications -------- */}
          <div className="space-y-6">
            <div className="flex flex-col gap-2 mt-6">
              <Label className="text-[#374151] text-sm font-semibold">
                Professional Certifications
              </Label>
              <div className="flex flex-wrap gap-2">
                {certifications.map((cert) => (
                  <div
                    key={cert}
                    className="inline-flex items-center pl-3 pr-2 py-1.5 my-1 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                  >
                    <span className="font-medium text-zinc-900">
                      {cert}
                      <button
                        onClick={() => removeCertification(cert)}
                        className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCertification();
                    }
                  }}
                  placeholder="e.g., Drone License, Electrical Safety, Adobe Certified Professional..."
                  className="rounded-lg bg-zinc-50/50 border-[#E5E7EB] h-11"
                />

                <Button
                  onClick={addCertification}
                  variant="outline"
                  className="rounded-lg border-[#E5E7EB] h-11 px-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* -------- License & Passport -------- */}
          <div className="grid grid-cols-1 gap-4">
            {/* Driving License */}
            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-semibold">
                Driving License
              </Label>

              <Select
                value={formData.certification.license}
                onValueChange={(value) => updateField("license", value)}
              >
                <SelectTrigger className="rounded-lg bg-zinc-50/50 border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  {LICENSE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>
                      {opt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Passport
            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">
                Passport
              </Label>

              <Select
                value={formData.certification.passport}
                onValueChange={(value) => updateField("passport", value)}
              >
                <SelectTrigger className="rounded-lg bg-zinc-50/50 border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select option" />
                </SelectTrigger>
                <SelectContent>
                  {PASSPORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>
                      {opt.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div> */}
          </div>
        </div>
      </Card>
    </div>
  );
}
