"use client";

import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ChevronDown, Plus, Settings, X } from "lucide-react";
import { StatusBadge } from "@/features/cast-crew/custom-ui/StatusBadge";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import type { CastProfileFormData } from "@/features/cast-crew/types/castProfile";
import type { CrewProfileFormData } from "@/features/cast-crew/types/crewProfile";
import { cn } from "@/lib/utils";

interface CrewEquipmentSectionProps {
  formData: CastProfileFormData | CrewProfileFormData;
  onFormDataChange: (
    data: Partial<CastProfileFormData> | Partial<CrewProfileFormData>,
  ) => void;
}

// FE-only enums (BE columns TBD — see docs/backend-api-gaps.md). When BE
// confirms the enum ids, edit these constants — the rest of the
// component stays as-is.
const PROFESSIONAL_EQUIPMENT_OPTIONS = [
  { id: "yes_full_kit", name: "Yes - Full kit" },
  { id: "yes_partial", name: "Yes - Partial equipment" },
  { id: "no_require_rental", name: "No - Require rental" },
];

const VEHICLE_OPTIONS = [
  { id: "yes_car", name: "Yes - Car" },
  { id: "yes_two_wheeler", name: "Yes - Two-wheeler" },
  { id: "yes_both", name: "Yes - Both" },
  { id: "no", name: "No" },
];

export function CrewEquipmentSection({
  formData,
  onFormDataChange,
}: CrewEquipmentSectionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [newItem, setNewItem] = useState("");

  const ownProfessionalEquipment =
    ((formData as any).own_professional_equipment ?? "") as string;
  const equipmentList = ((formData as any).equipment_list ?? []) as string[];
  const ownVehicle = ((formData as any).own_vehicle ?? "") as string;

  const addItem = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    if (equipmentList.some((e) => e.toLowerCase() === name.toLowerCase()))
      return;
    onFormDataChange({
      equipment_list: [...equipmentList, name],
    } as any);
    setNewItem("");
  };

  const removeItem = (name: string) => {
    onFormDataChange({
      equipment_list: equipmentList.filter((e) => e !== name),
    } as any);
  };

  const handleAddKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addItem(newItem);
    }
  };

  // No required fields in this section per the design (no `*` markers).
  // Section is "Completed" once the user has either picked an equipment
  // option, added one chip, or picked a vehicle option.
  const isCompleted = useMemo(() => {
    return (
      !!ownProfessionalEquipment || equipmentList.length > 0 || !!ownVehicle
    );
  }, [ownProfessionalEquipment, equipmentList.length, ownVehicle]);

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      {/* Header — same chrome as every other section card */}
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-5 hover:bg-zinc-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <Settings className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md" />
          <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
            Equipment &amp; Gear Owned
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
            {/* Own Professional Equipment? — select */}
            <SelectField
              label="Own Professional Equipment?"
              options={PROFESSIONAL_EQUIPMENT_OPTIONS}
              value={ownProfessionalEquipment}
              onValueChange={(value) =>
                onFormDataChange({
                  own_professional_equipment: value,
                } as any)
              }
              placeholder="Select"
            />

            {/* Equipment List — chip picker (green-tinted per design) */}
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-2">
                Equipment List
              </label>

              {equipmentList.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {equipmentList.map((name) => (
                    // Matches the Cast SkillTag style used throughout
                    // the form — white bg, zinc border, zinc text, with
                    // a zinc close button that flips red on hover.
                    <span
                      key={name}
                      className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                    >
                      <span className="font-medium text-zinc-900">{name}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(name)}
                        className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        aria-label={`Remove ${name}`}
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
                  value={newItem}
                  onChange={(e) => setNewItem(e.target.value)}
                  onKeyDown={handleAddKey}
                  placeholder="e.g., Camera model, lenses, microphones, lighting kits..."
                  className="flex-1 min-w-0 h-11 rounded-xl border border-zinc-200 bg-zinc-50/50 px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
                />
                <Button
                  type="button"
                  onClick={() => addItem(newItem)}
                  variant="outline"
                  className="rounded-xl h-11 px-4 border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-900"
                  aria-label="Add equipment"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <p className="text-xs text-zinc-500 mt-2">
                List all professional equipment and gear you own
              </p>
            </div>

            {/* Own Vehicle for Transport? — select */}
            <SelectField
              label="Own Vehicle for Transport?"
              options={VEHICLE_OPTIONS}
              value={ownVehicle}
              onValueChange={(value) =>
                onFormDataChange({ own_vehicle: value } as any)
              }
              placeholder="Select"
            />
          </div>
        </>
      )}
    </Card>
  );
}
