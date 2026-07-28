"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Code2 } from "lucide-react";
import apiClient from "@/lib/api-client";
import {
  CrewSelectionSection,
  type SelectionCategory,
} from "./CrewSelectionSection";

/**
 * "Technical Skills & Software Proficiency" for the crew audition role form.
 *
 * Styled to match the crew profile settings section; the data it writes stays
 * on the audition role model - `softwareTools` (catalog uuids, sent as
 * `software_requirements`) and `otherSoftwares` (free text, sent as
 * `other_softwares`).
 */
export default function CrewSoftwareSection({
  formData,
  toggleArrayField,
}: any) {
  const { data: categories = [] } = useQuery<SelectionCategory[]>({
    queryKey: ["software-requirements", "categories"],
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/audition-projects/software-requirements/?paginate=False",
      );
      const list = data?.results ?? data ?? [];
      return (list as any[]).map((c) => ({
        id: c.code ?? c.id,
        name: c.name,
        items: c.software_list ?? [],
      }));
    },
    staleTime: 15 * 60 * 1000,
  });

  const selectedIds: string[] = useMemo(
    () => formData.softwareTools ?? [],
    [formData.softwareTools],
  );
  const others: string[] = useMemo(
    () => formData.otherSoftwares ?? [],
    [formData.otherSoftwares],
  );

  return (
    <CrewSelectionSection
      value="software"
      title="Technical Skills & Software Proficiency"
      borderClass="border-b-blue-500"
      infoClass="bg-blue-50 border-l-[#2563EB]"
      icon={<Code2 className="w-5 h-5 text-blue-600" />}
      infoIcon={<Code2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />}
      infoTitle="Software Proficiency"
      infoText="Select the software tools this role should be comfortable using in a professional environment. Physical equipment is listed in the next section."
      categories={categories}
      gridHeading={(name) => `${name} Software`}
      quickAddPlaceholder="e.g., DaVinci Resolve, Adobe Premiere Pro..."
      otherLabel="Add Other Software"
      otherPlaceholder="Type software name and press Enter..."
      selectedIds={selectedIds}
      others={others}
      onToggleItem={(id) => toggleArrayField("softwareTools", id)}
      onAddOther={(name) => {
        if (!others.includes(name)) toggleArrayField("otherSoftwares", name);
      }}
      onRemoveOther={(name) => toggleArrayField("otherSoftwares", name)}
    />
  );
}
