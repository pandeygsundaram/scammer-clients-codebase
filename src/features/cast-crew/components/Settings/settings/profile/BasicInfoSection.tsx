"use client";

import { useEffect, useState } from "react";
import { ProfileSectionCard } from "@/features/cast-crew/custom-ui/ProfileSectionCard";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { api } from "@/lib/api/client";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { CalendarIcon, UserRound } from "lucide-react";
import DateRangePicker from "@/components/ui/DateRangePicker";
import DatePicker2 from "@/components/ui/DateRangePicker2";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { Separator } from "@radix-ui/react-select";
import { cn } from "@/lib/utils";

interface BasicInfoSectionProps {
  userType?: string;
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

type AttributeOption = {
  id: string;
  name: string;
};

type Department = {
  id: string;
  name: string;
  sub_departments: any[];
};

interface BasicInfoSectionProps {
  userType?: string;
  formData: CastProfileFormData | CrewProfileFormData;
  initialProfile?: ApiUserAccountResponse | null;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

export function BasicInfoSection({
  userType,
  formData,
  initialProfile,
  onFormDataChange,
}: BasicInfoSectionProps) {
  const [genders, setGenders] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [subDepartments, setSubDepartments] = useState<any[]>([]);
  const [ethnicities, setEthnicities] = useState<AttributeOption[]>([]);
  const [useFullNameAsStageName, setUseFullNameAsStageName] = useState(false);
  const [syncStageWithFullName, setSyncStageWithFullName] = useState(false);

  const departmentName =
    departments.find((d) => d.id === formData?.user?.department)?.name || "—";

  const subDepartmentName =
    subDepartments.find((sd: any) => sd.id === formData?.user?.sub_department)
      ?.name || "—";

  const handleUserChange = (field: string, value: string) => {
    onFormDataChange({
      user: { ...formData.user, [field]: value },
    });
  };

  // useEffect(() => {
  //   const same =
  //     !!formData.user.full_name &&
  //     formData.screen_name === formData.user.full_name;

  //   setSyncStageWithFullName(same);
  // }, [initialProfile]); // or when form loads

  useEffect(() => {
    if (!syncStageWithFullName) return;

    handleChange(
      "screen_name",
      formData.user.full_name.slice(0, 18), // respect max length
    );
  }, [syncStageWithFullName, formData.user.full_name]);

  const handleChange = (field: string, value: string | number) => {
    onFormDataChange({ [field]: value });
  };

  useEffect(() => {
    if (!initialProfile) return;

    onFormDataChange({
      user: {
        ...formData.user,
        department: initialProfile.user.department?.id ?? "",
        sub_department: initialProfile.user.sub_department?.id ?? "",
      },
    });
  }, [initialProfile]);

  useEffect(() => {
    if (!formData.user.department || departments.length === 0) return;

    const dept = departments.find((d) => d.id === formData.user.department);

    setSubDepartments(dept?.sub_departments || []);
  }, [formData.user.department, departments]);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [genderRes, deptRes, stateRes, attributesRes]: any =
          await Promise.all([
            api.get("/audition-projects/gender-category/?paginate=False"),
            api.get("/department"),
            api.get("/hoarding/state-list/"),
            api.get("/audition-projects/list-attributes/"),
          ]);

        // Gender
        setGenders(Array.isArray(genderRes) ? genderRes : genderRes?.results || []);

        // Departments
        setDepartments(Array.isArray(deptRes) ? deptRes : deptRes?.results || []);

        // States
        setStates(Array.isArray(stateRes) ? stateRes : stateRes?.results || []);

        const attributesList = Array.isArray(attributesRes) ? attributesRes : attributesRes?.results || [];
        const ethnicityCategory = attributesList?.find(
          (item: any) => item.category === "Ethnicity / Origin",
        );

        setEthnicities(ethnicityCategory?.attributes || []);
      } catch (err) {
        console.error("Failed to load basic info data", err);
      }
    };

    fetchAll();
  }, []);

  const MAX_CHARS = 500;

  const handleDepartmentChange = (departmentId: string) => {
    const dept = departments.find((d) => d.id === departmentId);

    setSubDepartments(dept?.sub_departments || []);

    onFormDataChange({
      user: {
        ...formData.user,
        department: departmentId,
        sub_department: "", // reset
      },
    });
  };

  useEffect(() => {
    const full = formData.user.full_name?.trim() || "";
    const screen = formData.screen_name?.trim() || "";

    setSyncStageWithFullName(full.length > 0 && full.slice(0, 18) === screen);
  }, [formData.user.full_name, formData.screen_name]);

  useEffect(() => {
    if (!syncStageWithFullName) return;

    handleChange("screen_name", formData.user.full_name.slice(0, 18));
  }, [syncStageWithFullName, formData.user.full_name]);

  return <ProfileSectionCard title="Basic Information" icon={UserRound}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mt-2">
        {/* Full Name */}
        <TextField
          label="Legal / Full Name"
          required
          placeholder="e.g. John Doe"
          value={formData.user.full_name}
          onChange={(e) => handleUserChange("full_name", e.target.value)}
        />

        <div className="space-y-1.5 relative">
          <label className="flex absolute right-0 top-0.5 items-center gap-2 text-[10px] sm:text-xs text-zinc-500 hover:text-[#007FFF] transition-colors cursor-pointer select-none font-medium">
            <input
              type="checkbox"
              checked={syncStageWithFullName}
              onChange={(e) => {
                const checked = e.target.checked;
                setSyncStageWithFullName(checked);

                if (checked) {
                  handleChange(
                    "screen_name",
                    formData.user.full_name.slice(0, 18),
                  );
                }
              }}
              className="w-3.5 h-3.5 accent-[#007FFF] rounded-sm"
            />
            Same as full name
          </label>

          <TextField
            label="Stage / Screen Name"
            required
            placeholder="Professional name (if different)"
            value={formData.screen_name}
            maxLength={18}
            disabled={syncStageWithFullName}
            onChange={(e) => handleChange("screen_name", e.target.value)}
            helperText="Maximum 18 characters"
          />
        </div>

        <TextField
          label="Department"
          value={departmentName}
          disabled
          containerClassName="opacity-80"
        />

        <TextField
          label="Primary Role Type"
          value={subDepartmentName}
          disabled
          containerClassName="opacity-80"
        />

        {/* Gender */}
        <SelectField
          required
          label="Gender"
          options={genders}
          value={formData.user.gender}
          onValueChange={(value) => handleUserChange("gender", value)}
          placeholder="Select Gender"
        />

        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-zinc-700 block">
            Date of Birth <span className="text-red-500 font-bold">*</span>
          </label>
          <DatePicker2
            value={formData.user.dob}
            onChange={(value) => handleUserChange("dob", value)}
            maxDate={new Date().toISOString().split("T")[0]}
            placeholder="Select Date"
          />
        </div>

        {/* Playing Age Range */}
        {userType !== "crew" && (
          <div className="col-span-1">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-zinc-700">
                Playing Age Range <span className="text-red-500 font-bold">*</span>
              </label>
              <div className="flex w-full items-center gap-3">
                <TextField
                  placeholder="Min"
                  type="number"
                  value={(formData as CastProfileFormData).playing_age_min || ""}
                  onChange={(e) =>
                    handleChange("playing_age_min", parseInt(e.target.value) || 0)
                  }
                />
                <span className="text-zinc-400 font-medium">to</span>
                <TextField
                  placeholder="Max"
                  type="number"
                  value={(formData as CastProfileFormData).playing_age_max || ""}
                  onChange={(e) =>
                    handleChange("playing_age_max", parseInt(e.target.value) || 0)
                  }
                />
              </div>
            </div>
          </div>
        )}

        {/* Ethnicity */}
        {!userType && (
          <SelectField
            label="Ethnicity / Background"
            options={ethnicities}
            value={(formData as CastProfileFormData).ethnicity}
            onValueChange={(value) => handleChange("ethnicity", value)}
            placeholder="Select Ethnicity"
          />
        )}

        {/* Location - State, City, Pincode */}
        <div className="col-span-1 sm:col-span-2 space-y-4">
          <Separator className="my-2 bg-zinc-100" />
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Permanent Location</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <SelectField
              label="State"
              options={states}
              required
              value={formData.state}
              onValueChange={(value) => handleChange("state", value)}
              placeholder="Select State"
            />

            <TextField
              label="City"
              required
              placeholder="e.g. Mumbai"
              value={formData.city}
              onChange={(e) => handleChange("city", e.target.value)}
            />

            <TextField
              label="Pin Code"
              placeholder="e.g. 400053"
              required
              value={formData.pincode}
              onChange={(e) => handleChange("pincode", e.target.value)}
            />
          </div>
        </div>

        {/* Bio */}
        <div className="col-span-1 sm:col-span-2 pt-4">
          <TextareaField
            label="Professional Bio / About Me"
            placeholder="Describe your professional background, notable works, and career highlights..."
            value={formData.about_user}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= MAX_CHARS) {
                handleChange("about_user", value);
              }
            }}
          />
          <div className="flex justify-between items-center mt-2 px-1">
            <p className="text-[10px] text-zinc-400 font-medium italic">
              Brief but descriptive • Highlights your key strengths
            </p>
            <p className={cn(
              "text-xs font-semibold transition-colors",
              (formData.about_user?.length || 0) > MAX_CHARS * 0.9 ? "text-amber-500" : "text-zinc-400"
            )}>
              {formData.about_user?.length || 0} / {MAX_CHARS}
            </p>
          </div>
        </div>
      </div>
    </ProfileSectionCard>;
}
