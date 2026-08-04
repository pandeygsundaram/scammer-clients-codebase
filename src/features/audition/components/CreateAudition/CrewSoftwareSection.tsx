"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Code2 } from "lucide-react";
import apiClient from "@/lib/api-client";
import {
  CrewSelectionSection,
  type SelectionCategory,
} from "./CrewSelectionSection";

export default function CrewSoftwareSection({
  formData,
  toggleArrayField,
  updateField,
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
      infoIcon={
        <Code2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
      }
      infoTitle="Software Proficiency"
      infoText="Select the software tools this role should be comfortable using in a professional environment. Physical equipment is listed in the next section."
      categories={categories}
      gridHeading={(name) => `${name} Software`}
      quickAddPlaceholder="e.g., DaVinci Resolve, Adobe Premiere Pro..."
      otherLabel="Additional Note"
      otherPlaceholder="Enter additional software notes..."
      selectedIds={selectedIds}
      others={others}
      onToggleItem={(id) =>
        toggleArrayField("softwareTools", id)
      }

      /*
       * Existing callbacks remain because CrewSelectionSection
       * still requires them. They are not used by Additional Note
       * when otherAsTextField=true.
       */
      onAddOther={(name) => {
        if (!others.includes(name)) {
          toggleArrayField("otherSoftwares", name);
        }
      }}
      onRemoveOther={(name) =>
        toggleArrayField("otherSoftwares", name)
      }

      /*
       * Software-specific behaviour:
       * Additional Note is now an independent controlled text field.
       */
      otherAsTextField
      onOtherTextChange={(value) => {
        updateField(
          "otherSoftwares",
          value ? [value] : [],
        );
      }}
    />
  );
}