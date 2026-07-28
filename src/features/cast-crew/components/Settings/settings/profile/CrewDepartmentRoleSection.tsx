"use client";

import { useEffect, useMemo, useState } from "react";
import { Briefcase, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface CrewDepartmentRoleSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

type Department = { id: string; name: string };

export function CrewDepartmentRoleSection({
  formData,
  onFormDataChange,
}: CrewDepartmentRoleSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);

  // Same `/department` endpoint Cast BasicInfo uses. Defensive unwrap
  // because the response shape varies (`results` vs `data.results` vs
  // direct array).
  useEffect(() => {
    const unwrap = (res: any): any[] => {
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    };

    const fetchDepartments = async () => {
      try {
        const res: any = await api.get("/department");
        setDepartments(unwrap(res));
      } catch (err) {
        console.error("Failed to load departments", err);
      }
    };

    fetchDepartments();
  }, []);

  const handleUserChange = (field: string, value: string) => {
    onFormDataChange({
      user: { ...formData.user, [field]: value },
    });
  };

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value });
  };

  // Two required fields per the design's `*` markers: Primary Department
  // and Primary Role / Position. Secondary fields + specializations are
  // optional.
  const isCompleted = useMemo(() => {
    return (
      !!formData.user?.department &&
      !!(formData.user as any)?.designation?.trim?.()
    );
  }, [formData.user?.department, (formData.user as any)?.designation]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Briefcase className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Department &amp; Role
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
              {/* Row 1 — Primary Department (required) + Primary Role (required) */}
              <SelectField
                label="Primary Department"
                required
                options={departments}
                value={formData.user?.department}
                onValueChange={(value) =>
                  handleUserChange("department", value)
                }
                placeholder={
                  departments.length === 0
                    ? "Loading departments..."
                    : "Select department"
                }
                disabled={departments.length === 0}
              />
              <TextField
                label="Primary Role / Position"
                required
                placeholder="e.g. Director of Photography"
                value={(formData.user as any)?.designation ?? ""}
                onChange={(e) =>
                  handleUserChange("designation", e.target.value)
                }
              />

              {/* Row 2 — Secondary Department + Secondary Role (both optional) */}
              <SelectField
                label="Secondary Department (if any)"
                options={departments}
                value={(formData as any)?.secondary_department}
                onValueChange={(value) =>
                  handleChange("secondary_department", value)
                }
                placeholder={
                  departments.length === 0
                    ? "Loading departments..."
                    : "Select department"
                }
                disabled={departments.length === 0}
              />
              <TextField
                label="Secondary Role"
                placeholder="e.g., Camera Operator, Colorist"
                value={(formData as any)?.secondary_role ?? ""}
                onChange={(e) => handleChange("secondary_role", e.target.value)}
              />

              {/* Row 3 — Specializations textarea (full width) */}
              <div className="sm:col-span-2">
                <TextareaField
                  label="Specializations & Areas of Expertise"
                  placeholder="e.g., Natural lighting, Handheld cinematography, Documentary style, High-speed action sequences..."
                  value={(formData as any)?.specializations ?? ""}
                  onChange={(e) =>
                    handleChange("specializations", e.target.value)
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
