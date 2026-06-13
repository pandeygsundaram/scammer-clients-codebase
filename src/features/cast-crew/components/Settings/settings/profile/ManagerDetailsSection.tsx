"use client";

import { useMemo, useState } from "react";
import { Contact, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import type { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";
import { cn } from "@/lib/utils";

interface Props {
  formData: BaseProfileFormData | any;
  onFormDataChange: (updates: Partial<BaseProfileFormData>) => void;
}

export function ManagerDetailsSection({ formData, onFormDataChange }: Props) {
  const [isOpen, setIsOpen] = useState(true);

  const update = (key: keyof BaseProfileFormData, value: string) =>
    onFormDataChange({ [key]: value });

  // No fields are required at the API level — section is "Completed" once
  // the user fills any of the four contact fields. Matches the prior
  // `completed={!!formData?.contact_person}` semantics but recognises a
  // user who only filled email/phone too.
  const isCompleted = useMemo(() => {
    return (
      !!formData?.contact_person?.trim() ||
      !!formData?.contact_person_designation?.trim() ||
      !!formData?.contact_person_email?.trim() ||
      !!formData?.contact_person_phone?.trim()
    );
  }, [
    formData?.contact_person,
    formData?.contact_person_designation,
    formData?.contact_person_email,
    formData?.contact_person_phone,
  ]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle. Using the `Contact` icon (distinct
          from UserRound used in Basic Information) so the two cards
          don't read identically. */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Contact className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Manager &amp; Agent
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <TextField
                label="Manager / Agent Name"
                placeholder="Full name"
                value={formData?.contact_person ?? ""}
                onChange={(e) => update("contact_person", e.target.value)}
              />

              <TextField
                label="Designation / Role"
                placeholder="e.g. Agent, Manager, PR"
                value={formData?.contact_person_designation ?? ""}
                onChange={(e) =>
                  update("contact_person_designation", e.target.value)
                }
              />

              <TextField
                label="Contact Email"
                type="email"
                placeholder="manager@example.com"
                value={formData?.contact_person_email ?? ""}
                onChange={(e) => update("contact_person_email", e.target.value)}
              />

              <TextField
                label="Contact Phone"
                type="tel"
                placeholder="+91 XXXXX XXXXX"
                value={formData?.contact_person_phone ?? ""}
                onChange={(e) => update("contact_person_phone", e.target.value)}
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
