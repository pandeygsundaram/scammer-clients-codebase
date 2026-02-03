"use client";

import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/cast-crew/ui/card";
import { Checkbox } from "@/components/cast-crew/ui/checkbox";
import { Badge } from "@/components/cast-crew/ui/badge";
import { Button } from "@/components/cast-crew/ui/button";
import { Separator } from "@/components/cast-crew/ui/seperator";
import { Settings } from "lucide-react";
import { api } from "@/shared/lib/api/client";

interface Props {
  formData: {
    equipments: string[];
  };
  onFormDataChange: (data: Partial<any>) => void;
}

type EquipmentCategory = {
  id: string;
  name: string;
  crew_equipment: { id: string; name: string }[];
};

export function CrewEquipmentSection({ formData, onFormDataChange }: Props) {
  const [categories, setCategories] = useState<EquipmentCategory[]>([]);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("");

  /* -------------------- FETCH EQUIPMENT -------------------- */

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        const res: any = await api.get("/audition-projects/equipment-list/");

        setCategories(res);

        if (res.length > 0) {
          setActiveCategoryId(res[0].id);
        }
      } catch (err) {
        console.error("Failed to load equipment list", err);
      }
    };

    fetchEquipment();
  }, []);

  /* -------------------- LOOKUP MAP (ID → NAME) -------------------- */

  const equipmentMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((category) => {
      category.crew_equipment.forEach((eq) => {
        map.set(eq.id, eq.name);
      });
    });
    return map;
  }, [categories]);

  const getEquipmentNameById = (id: string) => equipmentMap.get(id) ?? id;

  /* -------------------- HELPERS -------------------- */

  const isSelected = (id: string) => formData.equipments?.includes(id);

  const toggleEquipment = (id: string) => {
    const current = formData.equipments || [];

    onFormDataChange({
      equipments: current.includes(id)
        ? current.filter((e) => e !== id)
        : [...current, id],
    });
  };

  const clearAll = () => {
    onFormDataChange({ equipments: [] });
  };

  const activeCategory = categories.find((c) => c.id === activeCategoryId);

  /* -------------------- UI -------------------- */

  return (
    <Card className="p-5 rounded-xl border border-zinc-200 shadow-sm bg-white space-y-6">
      {/* HEADER */}
      <div className="flex items-center gap-2 pb-4 border-b border-zinc-100">
        <h3 className="text-zinc-900 font-bold text-lg tracking-tight">
          Equipment & Gear Operation
        </h3>
      </div>

      {/* SELECTED EQUIPMENT */}
      {formData.equipments?.length > 0 && (
        <div className="p-3 bg-zinc-50 border rounded">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-semibold text-zinc-700">
              Selected Equipment ({formData.equipments.length})
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-xs text-red-600"
              onClick={clearAll}
            >
              Clear All
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.equipments.map((id) => (
              <Badge
                key={id}
                variant="secondary"
                className="text-xs cursor-pointer"
              >
                {getEquipmentNameById(id)}
                <button
                  onClick={() => toggleEquipment(id)}
                  className="ml-1 hover:text-red-600"
                >
                  ×
                </button>
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* CATEGORY TABS */}
      <div className="border-b border-zinc-200">
        <div className="flex items-center overflow-x-auto no-scrollbar">
          {categories.map((cat, index) => (
            <div key={cat.id} className="flex items-center shrink-0">
              <button
                onClick={() => setActiveCategoryId(cat.id)}
                className={`relative px-8 pb-2.5 text-sm font-semibold transition-all whitespace-nowrap ${
                  activeCategoryId === cat.id
                    ? "text-[#007FFF]"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {cat.name}
                {activeCategoryId === cat.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#007FFF] rounded-t-full" />
                )}
              </button>
              {index < categories.length - 1 && (
                <div className="h-4 w-px bg-zinc-300" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* EQUIPMENT LIST */}
      <div className="min-h-62">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-zinc-900 font-medium text-sm">
            {activeCategory?.name}
          </h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {activeCategory?.crew_equipment.map((eq) => (
            <label
              key={eq.id}
              className={`relative flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer select-none ${
                isSelected(eq.id)
                  ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                  : "border-zinc-200 bg-white hover:border-[#007FFF] hover:shadow-sm"
              }`}
            >
              <span className="text-sm font-semibold text-zinc-900">
                {eq.name}
              </span>
              <Checkbox
                checked={isSelected(eq.id)}
                onCheckedChange={() => toggleEquipment(eq.id)}
                className="w-5 h-5"
              />
            </label>
          ))}
        </div>
      </div>

      <Separator />

      {/* INFO */}
      <div className="bg-blue-50/50 rounded-lg border border-blue-100 p-3 flex items-start gap-2.5">
        <div className="bg-blue-100 rounded-full p-1 mt-0.5">
          <Settings className="w-3.5 h-3.5 text-[#007FFF]" />
        </div>
        <div>
          <h5 className="text-[#007FFF] font-medium text-xs uppercase tracking-wide mb-0.5">
            Equipment Proficiency
          </h5>
          <p className="text-blue-700/80 text-sm leading-relaxed">
            Select the professional gear you are certified to operate. This
            helps productions match you with the right technical requirements.
          </p>
        </div>
      </div>
    </Card>
  );
}
