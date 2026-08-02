"use client";

import { useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Info } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { isOtherOption } from "./isOtherOption";

// Component: Crew Basic Info
export default function CrewBasicInfo({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  // Queries
  const { data: departments = [] } = useQuery({
    // is_crew=true excludes the cast-only "Actor (Cast)" department, which
    // should never be selectable on the crew role form.
    queryKey: ["department-list", "crew"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/department-list?paginate=false&is_crew=true",
      );
      return data.results || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const EXPERIENCE_LEVEL = {
    entry_level: "Entry Level / Fresher",
    "0_1_years": "0–1 Years",
    "1_3_years": "1–3 Years",
    "3_5_years": "3–5 Years",
    "5_10_years": "5–10 Years",
    "10_plus_years": "10+ Years (Senior)",
    expert_master_level: "Expert / Master Level",
  } as const;

  const selectedDepartment = useMemo(() => {
    return departments.find((d: any) => d.id === formData.department);
  }, [departments, formData.department]);

  // Detect the "Other" options by name (regex) rather than a hardcoded id, so
  // it survives re-seeds and matches any label variant ("Other", "Others",
  // "Other Department", ...). See isOtherOption.
  const isOtherDepartment = isOtherOption(selectedDepartment?.name);
  const selectedSubDepartment = useMemo(
    () =>
      selectedDepartment?.sub_departments?.find(
        (s: any) => s.id === formData.position,
      ),
    [selectedDepartment, formData.position],
  );
  const isOtherSubDepartment = isOtherOption(selectedSubDepartment?.name);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Crew Position Details</p>
            <p className="text-xs text-muted-foreground mt-1">
              Specify the role, responsibilities, and requirements for this
              position
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="department" className="font-semibold">
              Department <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.department}
              onValueChange={(v) => {
                updateField("department", v);
                updateField("position", ""); // reset subdepartment
              }}
            >
              <SelectTrigger id="department" className="mt-2">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>

              <SelectContent>
                {departments.map((dept: any) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="subDepartment" className="font-semibold">
            Position / Job Title <span className="text-red-500">*</span>
            </Label>

            <Select
              value={formData.position}
              onValueChange={(v) => updateField("position", v)}
              disabled={!selectedDepartment}
            >
              <SelectTrigger id="subDepartment" className="mt-2">
                <SelectValue placeholder="Select position" />
              </SelectTrigger>

              <SelectContent>
                {selectedDepartment?.sub_departments?.map((sub: any) => (
                  <SelectItem key={sub.id} value={sub.id}>
                    {sub.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        {(isOtherDepartment || isOtherSubDepartment) && (
          <div className="grid grid-cols-2 gap-4">
            {isOtherDepartment && (
              <div>
                <Input
                  className="mt-2"
                  placeholder="Enter department name"
                  value={formData.other_department || ""}
                  onChange={(e) =>
                    updateField("other_department", e.target.value)
                  }
                />
              </div>
            )}

            {isOtherSubDepartment && (
              <div>
                <Input
                  className="mt-2"
                  placeholder="Enter subdepartment name"
                  value={formData.other_subdepartment || ""}
                  onChange={(e) =>
                    updateField("other_subdepartment", e.target.value)
                  }
                />
              </div>
            )}
          </div>
        )}
        <div className="mt-4">
          <Label htmlFor="jobTitle" className="font-semibold">
            Role Name <span className="text-red-500">*</span>
          </Label>
          <Input
            id="jobTitle"
            className="mt-2"
            placeholder="e.g., Lead Cinematographer, Sound Designer"
            value={formData.jobTitle || ""}
            onChange={(e) => updateField("jobTitle", e.target.value)}
          />
        </div>

        
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="yearsExperience" className="font-semibold">
            Experience Level Required <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.yearsExperience}
            onValueChange={(v) => updateField("yearsExperience", v)}
          >
            <SelectTrigger id="yearsExperience" className="mt-2">
              <SelectValue placeholder="Select experience" />
            </SelectTrigger>

            <SelectContent>
              {Object.entries(EXPERIENCE_LEVEL).map(([id, label]) => (
                <SelectItem key={id} value={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="numberOfOpenings" className="font-semibold">
            Number of Openings <span className="text-red-500">*</span>
          </Label>
          <Input
            id="numberOfOpenings"
            type="number"
            min="1"
            max="100"
            placeholder="e.g., 1, 5, 8"
            value={formData.numberOfOpenings || ""}
            onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
            onChange={(e) =>
              updateField("numberOfOpenings", Math.max(1, parseInt(e.target.value) || 1))
            }
            className="mt-2"
          />
          <p className="text-xs text-muted-foreground mt-1">
            How many people needed for this position
          </p>
        </div>
      </div>

      <Separator />

      <div>
        <Label htmlFor="technicalRequirements" className="font-semibold">
          Job Description & Responsibilities{" "}
          <span className="text-red-500">*</span>
        </Label>
        <div className="flex items-center justify-between mt-2">
          <p className="text-xs text-muted-foreground">
            Under 300 characters attracts better applications
          </p>
          <span
            className={`text-xs font-medium ${
              (formData.technicalRequirements?.length || 0) > 800
                ? "text-red-600"
                : (formData.technicalRequirements?.length || 0) < 300
                  ? "text-orange-600"
                  : "text-green-600"
            }`}
          >
            {formData.technicalRequirements?.length || 0} / 800 characters
          </span>
        </div>
        <DebouncedTextarea
          id="technicalRequirements"
          placeholder="Detailed description of the role, day-to-day responsibilities, what they'll be working on, deliverables..."
          rows={10}
          maxLength={800}
          value={formData.technicalRequirements}
          onChange={(val) => updateField("technicalRequirements", val)}
          className="mt-2 w-full"
        />
      </div>

      <Separator />

      <div>
        <Label htmlFor="equipmentAccess" className="text-[13px] font-bold text-[#111827]">
          Equipment / Gear Requirements
        </Label>
        <DebouncedTextarea
          id="equipmentAccess"
          placeholder="Must have own camera, lighting kit, laptop, etc. OR equipment will be provided"
          rows={3}
          value={formData.equipmentAccess}
          onChange={(val) => updateField("equipmentAccess", val)}
          className="mt-2 rounded-xl border-zinc-200"
        />
      </div>
    
</div>
  );
}

