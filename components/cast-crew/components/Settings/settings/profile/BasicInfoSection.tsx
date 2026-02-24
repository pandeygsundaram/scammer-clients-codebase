"use client";

import { useEffect, useState } from "react";
import { ProfileSectionCard } from "@/components/cast-crew/lib/custom-ui/ProfileSectionCard";
import { TextField } from "@/components/cast-crew/lib/custom-ui/TextField";
import { SelectField } from "@/components/cast-crew/lib/custom-ui/SelectField";
import { TextareaField } from "@/components/cast-crew/lib/custom-ui/TextareaField";
import type { CastProfileFormData } from "../../../../lib/types/castProfile";
import { api } from "@/shared/lib/api/client";
import { CrewProfileFormData } from "@/components/cast-crew/lib/types/crewProfile";
import { ApiUserAccountResponse } from "@/components/cast-crew/lib/types/apiProfile";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/cast-crew/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { CalendarIcon } from "lucide-react";
import DateRangePicker from "@/components/ui/DateRangePicker";
import DatePicker2 from "@/components/ui/DateRangePicker2";
import { StatusBadge } from "@/components/cast-crew/lib/custom-ui/StatusBadge";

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

  const isStageSameAsFullName =
    !!formData.user.full_name &&
    formData.screen_name === formData.user.full_name;

  const departmentName =
    departments.find((d) => d.id === formData?.user?.department)?.name || "—";

  const subDepartmentName =
    subDepartments.find((sd: any) => sd.id === formData?.user?.sub_department)
      ?.name || "—";

  useEffect(() => {
    // If currently same, keep syncing when full name changes
    if (isStageSameAsFullName) {
      onFormDataChange({
        screen_name: formData.user.full_name,
      });
    }
  }, [formData.user.full_name]);

  const handleUserChange = (field: string, value: string) => {
    onFormDataChange({
      user: { ...formData.user, [field]: value },
    });
  };

  useEffect(() => {
    const same =
      !!formData.user.full_name &&
      formData.screen_name === formData.user.full_name;

    setSyncStageWithFullName(same);
  }, [initialProfile]); // or when form loads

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
        setGenders(genderRes.results);

        // Departments
        setDepartments(deptRes);

        // States
        setStates(stateRes.results);

        const ethnicityCategory = attributesRes?.find(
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

  return (
    <ProfileSectionCard title="Basic Information">
      <div className="grid grid-cols-2 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <TextField
          label="Legal / Full Name"
          required
          placeholder="Full legal name"
          value={formData.user.full_name}
          onChange={(e) => handleUserChange("full_name", e.target.value)}
        />

        {/* Stage Name */}
        {/* <TextField
          label="Stage / Screen Name"
          placeholder="Professional name (if different)"
          value={formData.screen_name}
          onChange={(e) => handleChange("screen_name", e.target.value)}
        /> */}

        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-zinc-700">
              Stage / Screen Name
            </label>

            <label className="flex items-center gap-2 text-xs text-zinc-600 cursor-pointer select-none">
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
                className="accent-[#007FFF]"
              />
              Same as full name
            </label>
          </div>

          <TextField
            label=""
            placeholder="Professional name (if different)"
            value={formData.screen_name}
            maxLength={18}
            disabled={syncStageWithFullName}
            onChange={(e) => handleChange("screen_name", e.target.value)}
          />
        </div>

        {/* Department */}
        {/* <SelectField
          label="Department"
          options={departments.map((d) => ({
            id: d.id,
            name: d.name,
          }))}
          value={formData.user.department}
          onValueChange={handleDepartmentChange}
          disabled
        /> */}

        <TextField label="Department" value={departmentName} />

        {/* Sub Department */}
        {/* <SelectField
          label="Primary Role Type"
          options={subDepartments}
          value={formData.user.sub_department}
          onValueChange={(value) => handleUserChange("sub_department", value)}
          disabled
        /> */}

        <TextField label="Primary Role Type" value={subDepartmentName} />

        {/* Gender */}
        <SelectField
          label="Gender"
          options={genders}
          value={formData.user.gender}
          onValueChange={(value) => handleUserChange("gender", value)}
        />

        {/* Date of Birth */}
        {/* <TextField
          label="Date of Birth"
          required
          type="date"
          value={formData.user.dob}
          onChange={(e) => handleUserChange("dob", e.target.value)}
        /> */}

        <DatePicker2
          value={formData.user.dob}
          onChange={(value) => handleUserChange("dob", value)}
          maxDate={new Date().toISOString().split("T")[0]}
          placeholder="Date of Birth"
        />

        {/* Playing Age Range */}
        {userType !== "crew" && (
          <div className="col-span-1 md:col-span-1">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-700">
                Playing Age Range *
              </label>
              <div className="flex w-full items-center gap-2">
                <TextField
                  label=""
                  placeholder="Min"
                  type="number"
                  value={
                    (formData as CastProfileFormData).playing_age_min || ""
                  }
                  onChange={(e) =>
                    handleChange(
                      "playing_age_min",
                      parseInt(e.target.value) || 0,
                    )
                  }
                />
                <span className="text-zinc-400">-</span>
                <TextField
                  label=""
                  placeholder="Max"
                  type="number"
                  value={
                    (formData as CastProfileFormData).playing_age_max || ""
                  }
                  onChange={(e) =>
                    handleChange(
                      "playing_age_max",
                      parseInt(e.target.value) || 0,
                    )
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
          />
        )}

        {/* Location */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
          <SelectField
            label="State"
            options={states}
            value={formData.state}
            onValueChange={(value) => handleChange("state", value)}
          />

          <TextField
            label="City"
            placeholder="e.g. Mumbai"
            value={formData.city}
            onChange={(e) => handleChange("city", e.target.value)}
          />

          <TextField
            label="Pin Code"
            placeholder="e.g. 400053"
            value={formData.pincode}
            onChange={(e) => handleChange("pincode", e.target.value)}
          />
        </div>

        {/* Bio */}
        <div className="col-span-1 md:col-span-2">
          <TextareaField
            label="Professional Bio / About Me"
            placeholder="Describe your acting background, notable works, career highlights..."
            value={formData.about_user}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= MAX_CHARS) {
                handleChange("about_user", value);
              }
            }}
          />
          <p className="mt-1 text-xs text-zinc-500 text-right">
            Brief but descriptive • {formData.about_user?.length || 0} /{" "}
            {MAX_CHARS} characters
          </p>
        </div>
      </div>
    </ProfileSectionCard>
  );
}
