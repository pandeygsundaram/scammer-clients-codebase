"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Settings as SettingsIcon } from "lucide-react";
import apiClient from "@/lib/api-client";
import {
  CrewSelectionSection,
  type SelectionCategory,
} from "./CrewSelectionSection";

/**
 * "Equipment & Gear Operation" for the crew audition role form.
 *
 * Styled to match the crew profile settings section; the data it writes stays
 * on the audition role model - `equipmentTools` (catalog uuids, sent as
 * `equipment_gear`) and `otherEquipments` (free text, sent as
 * `other_equipments`).
 */
export default function CrewEquipmentSection({
  formData,
  toggleArrayField,
}: any) {
  const { data: categories = [] } = useQuery<SelectionCategory[]>({
    queryKey: ["equipment-list", "categories"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/audition-projects/equipment-list/",
      );
      const list = data?.results ?? data ?? [];
      return (list as any[]).map((c) => ({
        id: c.id,
        name: c.name,
        items: c.crew_equipment ?? [],
      }));
    },
    staleTime: 15 * 60 * 1000,
  });

  const selectedIds: string[] = useMemo(
    () => formData.equipmentTools ?? [],
    [formData.equipmentTools],
  );
  const others: string[] = useMemo(
    () => formData.otherEquipments ?? [],
    [formData.otherEquipments],
  );

  return (
    <CrewSelectionSection
      value="equipment"
      title="Equipment & Gear Operation"
      borderClass="border-b-cyan-500"
      infoClass="bg-cyan-50 border-l-[#0891B2]"
      icon={<SettingsIcon className="w-5 h-5 text-cyan-600" />}
      infoIcon={
        <SettingsIcon className="w-5 h-5 text-[#0891B2] shrink-0 mt-0.5" />
      }
      infoTitle="Equipment Proficiency"
      infoText="Select the professional gear this role should be able to operate. This helps match applicants with the right technical requirements."
      categories={categories}
      gridHeading={(name) => `Professional ${name}`}
      quickAddPlaceholder="e.g., RED Camera, DJI Ronin, Aputure 600D..."
      otherLabel="Add Other Equipment Proficiency"
      otherPlaceholder="Type equipment name and press Enter..."
      selectedIds={selectedIds}
      others={others}
      onToggleItem={(id) => toggleArrayField("equipmentTools", id)}
      onAddOther={(name) => {
        if (!others.includes(name)) toggleArrayField("otherEquipments", name);
      }}
      onRemoveOther={(name) => toggleArrayField("otherEquipments", name)}
    />
  );
}
