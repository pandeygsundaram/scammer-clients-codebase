"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Contact, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import type { BaseProfileFormData } from "@/features/cast-crew/types/baseProfile";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

interface Props {
  formData: BaseProfileFormData | any;
  onFormDataChange: (updates: Partial<BaseProfileFormData>) => void;
}

type RawCity = { id: string; name: string };
type RawState = { id: string; name: string; cities?: RawCity[] };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Optional country prefix + 10–13 digits (after stripping spaces / dashes /
// parens). Lenient enough for international numbers, strict enough to catch
// obviously-malformed input.
const PHONE_RE = /^\+?\d{10,13}$/;

export function ManagerDetailsSection({ formData, onFormDataChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [states, setStates] = useState<RawState[]>([]);

  const update = (key: keyof BaseProfileFormData, value: string) =>
    onFormDataChange({ [key]: value });

  // Load states (with nested cities) once, same endpoint Basic Info uses.
  useEffect(() => {
    const unwrap = (res: any): any[] => {
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      if (Array.isArray(res?.data)) return res.data;
      return [];
    };
    (async () => {
      try {
        const res: any = await api.get("/hoarding/state-list/?paginate=false");
        setStates(unwrap(res));
      } catch (err) {
        console.error("Failed to load states for Manager & Agent", err);
      }
    })();
  }, []);

  // Prefill the agent's State / City from the user's own (cast/crew) profile
  // location, once, so the dropdowns default to the user's details. Guarded
  // so a later manual change isn't overwritten.
  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current) return;
    const updates: Partial<BaseProfileFormData> = {};
    if (!formData?.contact_person_state && formData?.state) {
      updates.contact_person_state = formData.state;
    }
    if (!formData?.contact_person_city && formData?.city) {
      updates.contact_person_city = formData.city;
    }
    if (Object.keys(updates).length) onFormDataChange(updates);
    // Mark done only once the user's location has actually hydrated.
    if (formData?.state || formData?.city) prefilled.current = true;
  }, [
    formData?.state,
    formData?.city,
    formData?.contact_person_state,
    formData?.contact_person_city,
    onFormDataChange,
  ]);

  // Cities for the currently-selected state. We store the city *name* (not an
  // id) to match the Basic Info convention, so options use the name as value.
  // The current value is kept as an option even if it isn't in the list (e.g.
  // a free-text city carried over from the user's profile) so it still shows.
  const selectedState = states.find(
    (s) => s.id === formData?.contact_person_state,
  );
  const cityOptions = useMemo(() => {
    const base = (selectedState?.cities ?? []).map((c) => ({
      id: c.name,
      name: c.name,
    }));
    const cur = formData?.contact_person_city;
    if (cur && !base.some((o) => o.id === cur)) {
      return [{ id: cur, name: cur }, ...base];
    }
    return base;
  }, [selectedState, formData?.contact_person_city]);

  const handleStateChange = (stateId: string) => {
    // Changing state invalidates the previously-picked city.
    onFormDataChange({ contact_person_state: stateId, contact_person_city: "" });
  };

  const emailVal: string = formData?.contact_person_email ?? "";
  const emailError =
    emailVal && !EMAIL_RE.test(emailVal.trim())
      ? "Enter a valid email address"
      : undefined;

  // Stored without the dial code - the field renders a static "+91" prefix and
  // accepts exactly 10 digits.
  const phoneVal: string = formData?.contact_person_phone ?? "";
  const phoneError =
    phoneVal && phoneVal.replace(/\D/g, "").length !== 10
      ? "Enter a valid 10-digit phone number"
      : undefined;

  // Section is "Completed" once the user fills an actual manager/agent detail.
  // State + city are deliberately EXCLUDED: they're auto-prefilled from the
  // user's own profile location above, so counting them would mark the section
  // complete before anything was entered.
  const isCompleted = useMemo(() => {
    return (
      !!formData?.contact_person?.trim() ||
      !!formData?.contact_person_designation?.trim() ||
      !!formData?.contact_person_email?.trim() ||
      !!formData?.contact_person_phone?.trim() ||
      !!formData?.contact_person_agency?.trim()
    );
  }, [
    formData?.contact_person,
    formData?.contact_person_designation,
    formData?.contact_person_email,
    formData?.contact_person_phone,
    formData?.contact_person_agency,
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
                label="Contact Person Name"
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
                label="Email ID"
                type="email"
                placeholder="manager@example.com"
                value={formData?.contact_person_email ?? ""}
                onChange={(e) => update("contact_person_email", e.target.value)}
                error={emailError}
              />

              <TextField
                label="Phone Number"
                type="tel"
                inputMode="numeric"
                prefix="+91"
                maxLength={10}
                placeholder="XXXXX XXXXX"
                value={formData?.contact_person_phone ?? ""}
                // Digits only, hard-capped at 10 (Indian mobile number).
                onChange={(e) =>
                  update(
                    "contact_person_phone",
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
                error={phoneError}
              />

              {/* Agency details */}
              <TextField
                containerClassName="md:col-span-2"
                label="Agency Name"
                placeholder="e.g. CAA, Matrix, KWAN"
                value={formData?.contact_person_agency ?? ""}
                onChange={(e) => update("contact_person_agency", e.target.value)}
              />

              <SelectField
                label="State"
                options={states}
                value={formData?.contact_person_state ?? ""}
                onValueChange={handleStateChange}
                placeholder="Select state"
              />

              <SelectField
                label="City"
                options={cityOptions}
                value={formData?.contact_person_city ?? ""}
                onValueChange={(v) => update("contact_person_city", v)}
                placeholder={
                  formData?.contact_person_state
                    ? "Select city"
                    : "Pick a state first"
                }
                disabled={!formData?.contact_person_state}
              />
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
