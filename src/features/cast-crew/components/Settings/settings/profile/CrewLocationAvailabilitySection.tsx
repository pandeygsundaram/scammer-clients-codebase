"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface CrewLocationAvailabilitySectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// Dropdown enums. Each `id` must match the BE's enum exactly — sending
// an unsupported id returns 400 ("not a valid choice"). `willing_relocate`
// currently only ships `yes_any_where`; when BE expands the enum (e.g.
// to add `no` / `within_india` / `depends_on_project`), append matching
// entries here. Until then we render only the supported option.
const RELOCATE_OPTIONS = [
  { id: "yes_any_where", name: "Yes, anywhere" },
];

const TRAVEL_OPTIONS = [
  { id: "yes_extensively", name: "Yes, extensively" },
  { id: "limited_travel", name: "Limited travel" },
  { id: "local_only", name: "Local only" },
  { id: "prefer_no_travel", name: "Prefer not to travel" },
];

const AVAILABILITY_OPTIONS = [
  { id: "available", name: "Available immediately" },
  { id: "2_week", name: "Available in 2 weeks" },
  { id: "1_month", name: "Available in 1 month" },
  { id: "currently_booked", name: "Currently booked" },
];

type RawCity = { id: string; name: string; is_custom?: boolean };
type RawState = { id: string; name: string; cities?: RawCity[] };

export function CrewLocationAvailabilitySection({
  formData,
  onFormDataChange,
}: CrewLocationAvailabilitySectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [cityOptions, setCityOptions] = useState<
    { id: string; name: string }[]
  >([]);

  const handleChange = (field: string, value: string) => {
    onFormDataChange({ [field]: value });
  };

  // Load every city from the state-list API (the same endpoint that
  // BasicInfo uses) and flatten the nested `cities[]` arrays into a
  // single deduped, alphabetised list. Each option stores the city
  // *name* as both id and label so `formData.location` round-trips as
  // a string (matching the Swagger `location: string maxLength 250`).
  useEffect(() => {
    const unwrap = (res: any): any[] => {
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    };

    const fetchCities = async () => {
      try {
        const res: any = await api.get(
          "/hoarding/state-list/?paginate=false",
        );
        const states = unwrap(res) as RawState[];

        const seen = new Set<string>();
        const list: { id: string; name: string }[] = [];
        states.forEach((state) => {
          (state.cities ?? []).forEach((city) => {
            const name = city?.name?.trim();
            if (!name || seen.has(name.toLowerCase())) return;
            seen.add(name.toLowerCase());
            list.push({ id: name, name });
          });
        });

        list.sort((a, b) => a.name.localeCompare(b.name));
        setCityOptions(list);
      } catch (err) {
        console.error("Failed to load city list", err);
      }
    };

    fetchCities();
  }, []);

  // Only Current Location is required (matches the `*` in the design).
  const isCompleted = useMemo(() => {
    return !!(formData as any)?.location?.trim?.();
  }, [(formData as any)?.location]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <MapPin className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Location &amp; Availability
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
              {/* Row 1 — Current Location (required) + Willing to Relocate */}
              <SelectField
                label="Current Location"
                required
                options={cityOptions}
                value={(formData as any)?.location}
                onValueChange={(value) => handleChange("location", value)}
                placeholder={
                  cityOptions.length === 0
                    ? "Loading cities..."
                    : "Select your city"
                }
                disabled={cityOptions.length === 0}
              />
              <SelectField
                label="Willing to Relocate?"
                options={RELOCATE_OPTIONS}
                value={(formData as any)?.willing_relocate}
                onValueChange={(value) =>
                  handleChange("willing_relocate", value)
                }
                placeholder="Select"
              />

              {/* Row 2 — Willing to Travel + Current Availability */}
              <SelectField
                label="Willing to Travel?"
                options={TRAVEL_OPTIONS}
                value={(formData as any)?.willing_travel}
                onValueChange={(value) =>
                  handleChange("willing_travel", value)
                }
                placeholder="Select"
              />
              <SelectField
                label="Current Availability"
                options={AVAILABILITY_OPTIONS}
                value={(formData as any)?.availability}
                onValueChange={(value) => handleChange("availability", value)}
                placeholder="Select"
              />

              {/* Row 3 — Full Address (full-width textarea) */}
              <div className="sm:col-span-2">
                <TextareaField
                  label="Full Address"
                  placeholder="Complete address for contracts and correspondence..."
                  value={(formData as any)?.address ?? ""}
                  onChange={(e) => handleChange("address", e.target.value)}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
