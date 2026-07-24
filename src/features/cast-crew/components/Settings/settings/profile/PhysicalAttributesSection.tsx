"use client";

import { useEffect, useMemo, useState } from "react";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import { api } from "@/lib/api/client";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, PersonStanding } from "lucide-react";
import { cn } from "@/lib/utils";

interface PhysicalAttributesSectionProps {
  formData: CastProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

interface AttributeOption {
  label: string;
  value: string;
  id: string;
}

export const VISIBLE_TATTOO_OPTIONS = [
  { id: "yes", name: "Yes" },
  { id: "no", name: "No" },
  { id: "can_cover", name: "Can Cover" },
];

export const PIERCING_OPTIONS = [
  { id: "ear_only", name: "Ears only" },
  { id: "none", name: "None" },
  { id: "multiple", name: "Multiple" },
];

export function PhysicalAttributesSection({
  formData,
  onFormDataChange,
}: PhysicalAttributesSectionProps) {
  const [attributesMap, setAttributesMap] = useState<
    Record<string, AttributeOption[]>
  >({});
  const [isOpen, setIsOpen] = useState(false);

  const physical = formData.physical_attribute;

  const handlePhysicalChange = (
    field: string,
    value: string | number | boolean,
  ) => {
    onFormDataChange({
      physical_attribute: {
        ...physical,
        [field]: value,
      },
    });
  };

  useEffect(() => {
    // Backend wraps array responses inside a `{ status_code, status, message,
    // data: [...] }` envelope. Some endpoints return the array directly, others
    // under `.results`. Probe each shape so this isn't fragile to drift.
    const unwrap = (res: any): any[] => {
      if (Array.isArray(res)) return res;
      if (Array.isArray(res?.data)) return res.data;
      if (Array.isArray(res?.data?.results)) return res.data.results;
      if (Array.isArray(res?.results)) return res.results;
      return [];
    };

    const fetchAttributes = async () => {
      try {
        const res: any = await api.get("/audition-projects/list-attributes/");
        const list = unwrap(res);

        const mapped: Record<string, AttributeOption[]> = {};
        list.forEach((item: any) => {
          mapped[item.category] = (item.attributes ?? []).map((attr: any) => ({
            label: attr.name,
            value: attr.id,
            id: attr.id,
          }));
        });

        setAttributesMap(mapped);
      } catch (error) {
        console.error("Failed to load attributes", error);
      }
    };

    fetchAttributes();
  }, []);

  // Helper to convert the {label, value, id} attribute map into the
  // {id, name} shape SelectField expects.
  const optionsFor = (category: string) =>
    (attributesMap[category] ?? []).map((o) => ({ id: o.id, name: o.label }));

  // Completion: required fields per design (Height, Body Type, Complexion).
  // Weight and the Hair/Eye fields are optional. Costume details sub-section
  // is fully optional regardless of toggle state.
  const isCompleted = useMemo(() => {
    return (
      !!String(physical.height ?? "").trim() &&
      !!physical.body_type &&
      !!physical.complexion
    );
  }, [physical]);

  const showCostumeDetails = !!physical.has_costume_details;

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — collapsible toggle. Icon chip + title + completion badge
          on the left, chevron on the right. */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <PersonStanding className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Physical Attributes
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
            {/* Row 1 — Basic measurements (4 cols) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <TextField
                label="Height (cm)"
                required
                type="number"
                placeholder="165"
                value={physical.height || ""}
                onChange={(e) =>
                  handlePhysicalChange("height", e.target.value || 0)
                }
              />
              <TextField
                label="Weight (kg)"
                type="number"
                placeholder="55"
                value={physical.weight || ""}
                onChange={(e) =>
                  handlePhysicalChange("weight", e.target.value || 0)
                }
              />
              <SelectField
                label="Body Type"
                required
                options={optionsFor("Body Type")}
                value={physical.body_type}
                onValueChange={(value) =>
                  handlePhysicalChange("body_type", value)
                }
                placeholder="Select body type"
              />
              <SelectField
                label="Complexion"
                required
                options={optionsFor("Skin Tone")}
                value={physical.complexion}
                onValueChange={(value) =>
                  handlePhysicalChange("complexion", value)
                }
                placeholder="Select complexion"
              />
            </div>

            {/* Row 2 — Hair & Eyes (4 cols, all optional) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <SelectField
                label="Eye Color"
                options={optionsFor("Eye Color")}
                value={physical.eye_color}
                onValueChange={(value) =>
                  handlePhysicalChange("eye_color", value)
                }
                placeholder="Select eye color"
              />
              <SelectField
                label="Hair Color"
                options={optionsFor("Hair Color")}
                value={physical.hair_color}
                onValueChange={(value) =>
                  handlePhysicalChange("hair_color", value)
                }
                placeholder="Select hair color"
              />
              <SelectField
                label="Hair Length"
                options={optionsFor("Hair Length")}
                value={physical.hair_length}
                onValueChange={(value) =>
                  handlePhysicalChange("hair_length", value)
                }
                placeholder="Select hair length"
              />
              <SelectField
                label="Hair Type"
                options={optionsFor("Hair Type")}
                value={physical.hair_type}
                onValueChange={(value) =>
                  handlePhysicalChange("hair_type", value)
                }
                placeholder="Select hair type"
              />
            </div>

            {/* Vital Statistics & Costume Details — dashed-border subcard
                with a toggle. Body collapses with the toggle. */}
            <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/60 overflow-hidden">
              {/* The whole header toggles the section so the switch isn't the
                  only affordance — the switch itself is decorative
                  (pointer-events-none) so we never double-toggle. */}
              <div
                role="button"
                tabIndex={0}
                aria-pressed={showCostumeDetails}
                onClick={() =>
                  handlePhysicalChange(
                    "has_costume_details",
                    !showCostumeDetails,
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePhysicalChange(
                      "has_costume_details",
                      !showCostumeDetails,
                    );
                  }
                }}
                className="pl-5 pr-6 py-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-zinc-100/70 transition-colors"
              >
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-zinc-900">
                      Vital Statistics &amp; Costume Details
                    </span>
                    <span className="text-xs text-zinc-400 font-normal">
                      (Optional)
                    </span>
                    <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider border border-zinc-200 px-2 py-0.5 rounded-full bg-white">
                      Confidential
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-[12px] mt-1 leading-relaxed",
                      showCostumeDetails
                        ? "text-[#007FFF] font-medium"
                        : "text-zinc-500",
                    )}
                  >
                    {showCostumeDetails
                      ? "Details are confidential and visible only to the Costume Department."
                      : "Enable to add private measurements for the Costume Dept."}
                  </span>
                </div>
                {/* Display-only toggle reflecting `showCostumeDetails`. The
                    header row owns the click. Thumb is inset (4px gap all
                    round) so it reads as inside the track, not fused to it. */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full px-1 transition-colors duration-200",
                    showCostumeDetails ? "bg-[#007FFF]" : "bg-zinc-300",
                  )}
                >
                  <span
                    className={cn(
                      "h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
                      showCostumeDetails ? "translate-x-5" : "translate-x-0",
                    )}
                  />
                </span>
              </div>

              {showCostumeDetails && (
                <div className="px-5 pb-5 pt-1 border-t border-dashed border-zinc-200 animate-in fade-in slide-in-from-top-1 duration-200 space-y-5">
                  {/* Row A — measurements (4 cols) */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <TextField
                      label="Chest / Bust (in)"
                      type="number"
                      placeholder="--"
                      value={physical.chest || ""}
                      onChange={(e) =>
                        handlePhysicalChange("chest", e.target.value || 0)
                      }
                    />
                    <TextField
                      label="Waist (in)"
                      type="number"
                      placeholder="--"
                      value={physical.waist || ""}
                      onChange={(e) =>
                        handlePhysicalChange("waist", e.target.value || 0)
                      }
                    />
                    <TextField
                      label="Hips (in)"
                      type="number"
                      placeholder="--"
                      value={physical.hips || ""}
                      onChange={(e) =>
                        handlePhysicalChange("hips", e.target.value || 0)
                      }
                    />
                    <TextField
                      label="Shoe Size (UK)"
                      type="number"
                      placeholder="--"
                      value={physical.shoe_size || ""}
                      onChange={(e) =>
                        handlePhysicalChange("shoe_size", e.target.value || 0)
                      }
                    />
                  </div>

                  {/* Row B — Clothing Size + Tattoos + Piercings (3 cols) */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <TextField
                      label="Clothing Size"
                      type="text"
                      placeholder="e.g. M / 40"
                      value={physical.clothing_size || ""}
                      onChange={(e) =>
                        handlePhysicalChange("clothing_size", e.target.value)
                      }
                    />
                    <SelectField
                      label="Visible Tattoos"
                      options={VISIBLE_TATTOO_OPTIONS}
                      value={physical.visible_tatoo}
                      onValueChange={(value) =>
                        handlePhysicalChange("visible_tatoo", value)
                      }
                      placeholder="Select"
                    />
                    <SelectField
                      label="Piercings"
                      options={PIERCING_OPTIONS}
                      value={physical.piercing}
                      onValueChange={(value) =>
                        handlePhysicalChange("piercing", value)
                      }
                      placeholder="Select"
                    />
                  </div>

                  {/* Textarea + its footnote form one unit — the note is a
                      caption attached just below the field, not a separate
                      20px-spaced row. */}
                  <div className="space-y-2">
                    <TextareaField
                      label="Distinctive Features"
                      placeholder="Describe unique features like scars, birthmarks, etc..."
                      value={physical.features ?? ""}
                      onChange={(e) =>
                        handlePhysicalChange("features", e.target.value)
                      }
                    />
                    <p className="text-[11px] text-zinc-500 leading-relaxed">
                      These details are strictly for the{" "}
                      <strong className="text-zinc-700">Costume Department</strong>{" "}
                      and are{" "}
                      <strong className="text-zinc-700">not visible</strong> on
                      your public profile.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
