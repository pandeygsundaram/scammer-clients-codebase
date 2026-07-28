"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ChevronDown, Plus, ScrollText, X } from "lucide-react";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface Props {
  formData: CrewProfileFormData;
  onFormDataChange: (data: Partial<CrewProfileFormData>) => void;
}

export function CrewCertificationsSection({
  formData,
  onFormDataChange,
}: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [newCertification, setNewCertification] = useState("");

  const certifications = formData.certification?.certification ?? [];

  const addCertification = () => {
    const name = newCertification.trim();
    if (!name) return;
    if (certifications.some((c) => c.toLowerCase() === name.toLowerCase()))
      return;
    onFormDataChange({
      certification: {
        ...formData.certification,
        certification: [...certifications, name],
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

  const handleAddKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addCertification();
    }
  };

  // Section is "Completed" once the user has added at least one
  // certification chip.
  const isCompleted = useMemo(
    () => certifications.length > 0,
    [certifications.length],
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
          <ScrollText className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Certifications &amp; Licenses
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
          <div className="px-6 py-6 space-y-6">
            {/* Professional Certifications — chip picker */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Professional Certifications
              </label>

              {certifications.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {certifications.map((cert) => (
                    // Same Cast SkillTag-style chips used across the
                    // form — white bg, zinc border, zinc text, with a
                    // zinc close button that flips red on hover.
                    <span
                      key={cert}
                      className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                    >
                      <span className="font-medium text-zinc-900">{cert}</span>
                      <span className="text-zinc-200">|</span>
                      <button
                        type="button"
                        onClick={() => removeCertification(cert)}
                        className="p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        aria-label={`Remove ${cert}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2 items-stretch">
                <input
                  type="text"
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyDown={handleAddKey}
                  placeholder="e.g., Drone License, Electrical Safety, Adobe Certified Professional..."
                  className="flex-1 min-w-0 h-11 rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
                />
                <Button
                  type="button"
                  onClick={addCertification}
                  variant="outline"
                  className="rounded-xl h-11 px-4 border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
                  aria-label="Add certification"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
