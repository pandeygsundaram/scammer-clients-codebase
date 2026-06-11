"use client";

import { useMemo, useState } from "react";
import { UserRound, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { cn } from "@/lib/utils";

interface CrewBasicInfoSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

const MAX_BIO_CHARS = 500;

/**
 * Basic Information for the Crew profile.
 *
 * Distinct from Cast Basic Info: focuses on identity + contact channels
 * (no dept / gender / dob / location / playing age — those belong to
 * other crew-side sections or are intentionally omitted by design).
 *
 * Field map:
 * - Full Name           → user.full_name (required)
 * - Professional Name   → screen_name
 * - Email Address       → user.email (required)
 * - Phone Number        → user.mobile (required)
 * - Alternate Phone     → alternate_phone (FE-only until BE column exists)
 * - WhatsApp Number     → whatsapp_number
 * - Professional Bio    → about_user
 */
export function CrewBasicInfoSection({
  formData,
  onFormDataChange,
}: CrewBasicInfoSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  const handleUserChange = (field: string, value: string) => {
    onFormDataChange({
      user: { ...formData.user, [field]: value },
    });
  };

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value });
  };

  // Three fields are required per the design's `*` markers:
  // Full Name, Email Address, Phone Number.
  const isCompleted = useMemo(() => {
    return (
      !!formData.user?.full_name?.trim() &&
      !!(formData.user as any)?.email?.trim() &&
      !!(formData.user as any)?.mobile?.trim()
    );
  }, [
    formData.user?.full_name,
    (formData.user as any)?.email,
    (formData.user as any)?.mobile,
  ]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <UserRound className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Basic Information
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
              {/* Row 1 — Full Name (required) + Screen Name */}
              <TextField
                label="Full Name"
                required
                placeholder="e.g. Rajesh Kumar"
                value={formData.user?.full_name ?? ""}
                onChange={(e) => handleUserChange("full_name", e.target.value)}
              />
              <TextField
                label="Professional / Screen Name"
                placeholder="If different from legal name"
                value={formData.screen_name ?? ""}
                maxLength={18}
                onChange={(e) => handleChange("screen_name", e.target.value)}
                helperText="Maximum 18 characters"
              />

              {/* Row 2 — Email (required) + Phone (required) */}
              <TextField
                label="Email Address"
                required
                type="email"
                placeholder="rajesh@example.com"
                value={(formData.user as any)?.email ?? ""}
                onChange={(e) => handleUserChange("email", e.target.value)}
              />
              <TextField
                label="Phone Number"
                required
                type="tel"
                placeholder="+91 98765 43210"
                value={(formData.user as any)?.mobile ?? ""}
                onChange={(e) => handleUserChange("mobile", e.target.value)}
              />

              {/* Row 3 — Alternate Phone + WhatsApp Number */}
              <TextField
                label="Alternate Phone"
                type="tel"
                placeholder="+91 98765 00000"
                value={(formData as any).alternate_phone ?? ""}
                onChange={(e) =>
                  handleChange("alternate_phone", e.target.value)
                }
              />
              <TextField
                label="WhatsApp Number"
                type="tel"
                placeholder="+91 98765 43210"
                value={(formData as any).whatsapp_number ?? ""}
                onChange={(e) =>
                  handleChange("whatsapp_number", e.target.value)
                }
              />

              {/* Row 4 — Professional Bio (full width) */}
              <div className="sm:col-span-2">
                <TextareaField
                  label="Professional Bio / About"
                  placeholder="Tell us about your work, specializations, and experience..."
                  value={formData.about_user ?? ""}
                  maxLength={MAX_BIO_CHARS}
                  onChange={(e) => handleChange("about_user", e.target.value)}
                />
                <p className="text-xs text-zinc-500 mt-1.5">
                  Brief but descriptive • Max {MAX_BIO_CHARS} chars
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
