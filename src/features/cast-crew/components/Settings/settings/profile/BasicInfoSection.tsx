"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { api } from "@/lib/api/client";
import { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import DatePicker2 from "@/components/ui/DateRangePicker2";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { ChevronDown, UserRound } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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

const MAX_BIO_CHARS = 500;

// Session-level cache for the static lookup lists. These survive the
// tab-switch remount of this section so the read-only Department /
// Primary Role selects always have their options present to resolve the
// saved id → label (otherwise they flashed blank after a refetch).
let lookupCache: {
  genders: any[];
  departments: Department[];
  states: any[];
  ethnicities: AttributeOption[];
} | null = null;

export function BasicInfoSection({
  userType,
  formData,
  onFormDataChange,
}: BasicInfoSectionProps) {
  const [genders, setGenders] = useState<any[]>(lookupCache?.genders ?? []);
  const [states, setStates] = useState<any[]>(lookupCache?.states ?? []);
  const [departments, setDepartments] = useState<Department[]>(
    lookupCache?.departments ?? [],
  );
  // Seed sub-departments straight from the cached department so the
  // read-only Primary Role select resolves its value on the first render
  // after a remount (no one-frame blank).
  const [subDepartments, setSubDepartments] = useState<any[]>(() => {
    if (!lookupCache) return [];
    const dept = lookupCache.departments.find(
      (d) => d.id === formData.user.department,
    );
    return dept?.sub_departments ?? [];
  });
  const [ethnicities, setEthnicities] = useState<AttributeOption[]>(
    lookupCache?.ethnicities ?? [],
  );
  const [isOpen, setIsOpen] = useState(true);
  // When on, the Stage/Screen Name mirrors the Legal/Full Name and the
  // field becomes read-only.
  const [sameAsLegal, setSameAsLegal] = useState(false);
  // Guards the one-time auto-check below so it runs only on first hydration
  // and never re-checks the box after the user manually unchecks it.
  const sameAsLegalInitialized = useRef(false);

  const handleUserChange = (field: string, value: string) => {
    onFormDataChange({
      user: { ...formData.user, [field]: value },
    });
  };

  const handleChange = (field: string, value: string | number) => {
    onFormDataChange({ [field]: value });
  };

  // Toggle the "Same as Legal name" checkbox. On enable we copy the legal
  // name across immediately; the effect below keeps it synced after that.
  const toggleSameAsLegal = (checked: boolean) => {
    setSameAsLegal(checked);
    if (checked) handleChange("screen_name", formData.user.full_name || "");
  };

  // Keep the screen name mirrored to the legal name while the toggle is on,
  // so edits to the legal name flow through.
  useEffect(() => {
    if (sameAsLegal && formData.screen_name !== formData.user.full_name) {
      handleChange("screen_name", formData.user.full_name || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sameAsLegal, formData.user.full_name]);

  // One-time auto-check: when the profile first hydrates with a legal name
  // that already equals the stage name, start with the box ticked. Runs
  // once (guarded) so a later manual uncheck isn't overridden.
  useEffect(() => {
    if (sameAsLegalInitialized.current) return;
    const legal = formData.user.full_name?.trim();
    const stage = formData.screen_name?.trim();
    if (!legal) return; // wait until data has hydrated
    if (stage && stage === legal) setSameAsLegal(true);
    sameAsLegalInitialized.current = true;
  }, [formData.user.full_name, formData.screen_name]);

  // (The parent's `mapBackendToCastForm` already hydrates
  // formData.user.department + sub_department from initialProfile —
  // we don't duplicate that here. Doing so introduced a race where
  // this effect's stale closure over `formData.user` could overwrite
  // the parent's freshly-mapped data with the empty initial values.)

  // Keep `subDepartments` consistent with the selected department.
  useEffect(() => {
    if (!formData.user.department || departments.length === 0) return;
    const dept = departments.find((d) => d.id === formData.user.department);
    setSubDepartments(dept?.sub_departments || []);
  }, [formData.user.department, departments]);

  // Load all lookup lists in parallel — genders, departments, states (with
  // nested cities), ethnicities. The backend wraps these in a
  // `{ status_code, status, data: { results, … } }` envelope, so we
  // probe `.data.results` first, then fall back to other common shapes.
  // State-list is paginated server-side; we ask for the full set with
  // `?paginate=false` so all entries arrive in one round-trip.
  useEffect(() => {
    // Already loaded this session — the cached lists are seeded into state
    // above, so there's nothing to refetch.
    if (lookupCache) return;

    const unwrap = (res: any): any[] => {
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    };

    const fetchAll = async () => {
      try {
        const [genderRes, deptRes, stateRes, attributesRes]: any =
          await Promise.all([
            api.get("/audition-projects/gender-category/?paginate=False"),
            api.get("/department"),
            api.get("/hoarding/state-list/?paginate=false"),
            api.get("/audition-projects/list-attributes/"),
          ]);

        const nextGenders = unwrap(genderRes);
        const nextDepartments = unwrap(deptRes) as Department[];
        const nextStates = unwrap(stateRes);

        const attributesList = unwrap(attributesRes);
        const ethnicityCategory = attributesList?.find(
          (item: any) => item.category === "Ethnicity / Origin",
        );
        const nextEthnicities = ethnicityCategory?.attributes || [];

        // Cache for subsequent remounts, then push into local state.
        lookupCache = {
          genders: nextGenders,
          departments: nextDepartments,
          states: nextStates,
          ethnicities: nextEthnicities,
        };
        setGenders(nextGenders);
        setDepartments(nextDepartments);
        setStates(nextStates);
        setEthnicities(nextEthnicities);
      } catch (err) {
        console.error("Failed to load basic info data", err);
      }
    };

    fetchAll();
  }, []);

  // Changing department should reset sub_department since the new
  // department has a different `sub_departments` set.
  const handleDepartmentChange = (departmentId: string) => {
    const dept = departments.find((d) => d.id === departmentId);
    setSubDepartments(dept?.sub_departments || []);
    onFormDataChange({
      user: {
        ...formData.user,
        department: departmentId,
        sub_department: "",
      },
    });
  };

  // Completion: all required fields filled. Playing-age is cast-only, so
  // we skip it for crew. State/city/pin are required regardless.
  const isCompleted = useMemo(() => {
    console.log("Checking completion with formData:", formData, "and userType:", userType);
    const base =
      !!formData.user.full_name?.trim() &&
      !!formData.user.department &&
      !!formData.user.sub_department &&
      !!formData.user.gender &&
      !!formData.user.dob &&
      !!formData.state &&
      !!formData.city?.trim() &&
      !!formData.pincode?.trim();
    if (!base) return false;
    if (userType === "crew") return true;
    const cast = formData as CastProfileFormData;
    return !!(cast.playing_age_min && cast.playing_age_max);
  }, [formData, userType]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — clickable to toggle. Icon chip + title + status badge
          on the left; chevron on the right. */}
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
              {/* Legal / Full Name */}
              <TextField
                label="Legal / Full Name"
                required
                placeholder="e.g. John Doe"
                value={formData.user.full_name}
                onChange={(e) => handleUserChange("full_name", e.target.value)}
              />

              {/* Stage / Screen Name — the "Same as Legal name" toggle sits
                  inline at the right end of the field label (mirrors the
                  legal full name into this field), so no extra row below. */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="stage-screen-name"
                    className="text-sm font-semibold text-zinc-700"
                  >
                    Stage / Screen Name
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={sameAsLegal}
                      onChange={(e) => toggleSameAsLegal(e.target.checked)}
                      className="h-4 w-4 rounded border-zinc-300 accent-[#2D6BE3] cursor-pointer"
                    />
                    <span className="text-xs font-medium text-zinc-600">
                      Same as Legal name
                    </span>
                  </label>
                </div>
                <TextField
                  id="stage-screen-name"
                  placeholder="Professional name (if different)"
                  value={formData.screen_name}
                  maxLength={18}
                  onChange={(e) => handleChange("screen_name", e.target.value)}
                  disabled={sameAsLegal}
                  helperText="Maximum 18 characters"
                />
              </div>

              {/* Department — selected during onboarding, read-only here. */}
              <SelectField
                label="Department"
                required
                options={departments}
                value={formData.user.department}
                onValueChange={handleDepartmentChange}
                placeholder="Select department"
                disabled
              />

              {/* Primary Role Type — also locked from onboarding. Options
                  still load so the saved value renders its label. */}
              <SelectField
                label="Primary Role Type"
                required
                options={subDepartments}
                value={formData.user.sub_department}
                onValueChange={(value) =>
                  handleUserChange("sub_department", value)
                }
                placeholder="Select role"
                disabled
              />

              {/* Gender */}
              <SelectField
                required
                label="Gender"
                options={genders}
                value={formData.user.gender}
                onValueChange={(value) => handleUserChange("gender", value)}
                placeholder="Select gender"
              />

              {/* Date of Birth — DatePicker2 renders its own
                  "Date of Birth *" label internally, so we don't wrap
                  it in another <label> here (was producing a duplicate). */}
              <DatePicker2
                value={formData.user.dob}
                onChange={(value) => handleUserChange("dob", value)}
                maxDate={new Date().toISOString().split("T")[0]}
                placeholder="dd/mm/yyyy"
              />

              {/* Playing Age Range — cast only */}
              {userType !== "crew" && (
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-zinc-700 block">
                    Playing Age Range{" "}
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="flex items-center gap-3">
                    <TextField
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
                    <span className="text-zinc-400 font-medium">-</span>
                    <TextField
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
              )}

              {/* Ethnicity — cast only. Previously gated on `!userType`
                  which silently hid it for cast users since userType was
                  set to "cast". */}
              {userType !== "crew" && (
                <SelectField
                  label="Ethnicity / Background"
                  options={ethnicities}
                  value={(formData as CastProfileFormData).ethnicity}
                  onValueChange={(value) => handleChange("ethnicity", value)}
                  placeholder="Select ethnicity"
                />
              )}

              {/* Location row — state / city / pincode laid out as 3 cols
                  to match the reference. No sub-heading. */}
              <div className="col-span-1 sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <SelectField
                  label="State"
                  required
                  options={states}
                  value={formData.state}
                  onValueChange={(value) => handleChange("state", value)}
                  placeholder="Select state"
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
                  required
                  placeholder="e.g. 400053"
                  value={formData.pincode}
                  onChange={(e) => handleChange("pincode", e.target.value)}
                />
              </div>

              {/* Bio */}
              <div className="col-span-1 sm:col-span-2">
                <TextareaField
                  label="Professional Bio / About Me"
                  placeholder="Describe your professional background, notable works, and career highlights..."
                  value={formData.about_user}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= MAX_BIO_CHARS) {
                      handleChange("about_user", value);
                    }
                  }}
                />
                <div className="flex justify-between items-center mt-2 px-1">
                  <p className="text-[11px] text-zinc-400 font-medium">
                    Brief but descriptive • Max {MAX_BIO_CHARS} chars
                  </p>
                  <p
                    className={cn(
                      "text-xs font-semibold transition-colors",
                      (formData.about_user?.length || 0) > MAX_BIO_CHARS * 0.9
                        ? "text-amber-500"
                        : "text-zinc-400",
                    )}
                  >
                    {formData.about_user?.length || 0} / {MAX_BIO_CHARS}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
