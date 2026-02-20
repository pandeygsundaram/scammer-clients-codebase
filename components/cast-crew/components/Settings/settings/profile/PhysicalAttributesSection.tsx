"use client";

import { ProfileSectionCard } from "../../../../lib/custom-ui/ProfileSectionCard";
import { TextField } from "../../../../lib/custom-ui/TextField";
import { SelectField } from "../../../../lib/custom-ui/SelectField";
import type { CastProfileFormData } from "../../../../lib/types/castProfile";
import { useEffect, useState } from "react";
import { api } from "@/shared/lib/api/client";

interface PhysicalAttributesSectionProps {
  formData: CastProfileFormData;
  onFormDataChange: (data: Partial<CastProfileFormData>) => void;
}

interface AttributeOption {
  label: string;
  value: string;
  id: string;
}

interface AttributeCategory {
  category: string;
  attributes: AttributeOption[];
}

export const VISIBLE_TATTOO_OPTIONS = [
  { id: "yes", name: "Yes" },
  { id: "no", name: "No" },
  { id: "can_cover", name: "Can Cover" },
];

export const PIERCING_OPTIONS = [
  { id: "ear_only", name: "Ear Only" },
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

  const handlePhysicalChange = (
    field: string,
    value: string | number | boolean,
  ) => {
    onFormDataChange({
      physical_attribute: {
        ...formData.physical_attribute,
        [field]: value,
      },
    });
  };

  useEffect(() => {
    const fetchAttributes = async () => {
      try {
        const res: any = await api.get("/audition-projects/list-attributes/");

        const mapped: Record<string, AttributeOption[]> = {};

        res.forEach((item: any) => {
          mapped[item.category] = item.attributes.map((attr: any) => ({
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

  console.log("Physical Attributes Form Data:", formData);

  return (
    <ProfileSectionCard title="Physical Attributes">
      <div className="space-y-6">
        {/* Basic Measurements */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <TextField
            label="Height (cm)"
            required
            type="number"
            placeholder="165"
            value={formData.physical_attribute.height || ""}
            onChange={(e) =>
              handlePhysicalChange("height", parseInt(e.target.value) || 0)
            }
          />

          <TextField
            label="Weight (kg)"
            type="number"
            placeholder="55"
            value={formData.physical_attribute.weight || ""}
            onChange={(e) =>
              handlePhysicalChange("weight", parseInt(e.target.value) || 0)
            }
          />

          <SelectField
            label="Body Type"
            options={(attributesMap["Body Type"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.body_type}
            onValueChange={(value) => handlePhysicalChange("body_type", value)}
          />

          <SelectField
            label="Complexion"
            options={(attributesMap["Skin Tone"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.complexion}
            onValueChange={(value) => handlePhysicalChange("complexion", value)}
          />
        </div>

        {/* Hair & Eyes */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-zinc-100">
          <SelectField
            label="Eye Color"
            options={(attributesMap["Eye Color"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.eye_color}
            onValueChange={(value) => handlePhysicalChange("eye_color", value)}
          />

          <SelectField
            label="Hair Color"
            options={(attributesMap["Hair Color"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.hair_color}
            onValueChange={(value) => handlePhysicalChange("hair_color", value)}
          />

          <SelectField
            label="Hair Length"
            options={(attributesMap["Hair Length"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.hair_length}
            onValueChange={(value) =>
              handlePhysicalChange("hair_length", value)
            }
          />

          <SelectField
            label="Hair Type"
            options={(attributesMap["Hair Type"] || []).map((o) => ({
              id: o.id,
              name: o.label,
            }))}
            value={formData.physical_attribute.hair_type}
            onValueChange={(value) => handlePhysicalChange("hair_type", value)}
          />
        </div>

        {/* Costume Details Toggle Section */}
        <div className="mt-4 bg-gray-50/80 rounded-xl border border-dashed border-zinc-200 overflow-hidden">
          <input
            type="checkbox"
            id="vitals-toggle"
            className="peer sr-only"
            checked={formData.physical_attribute.has_costume_details}
            onChange={(e) =>
              handlePhysicalChange("has_costume_details", e.target.checked)
            }
          />

          <div className="p-4 flex items-center justify-between peer-checked:[&_.on-note]:block peer-checked:[&_.off-note]:hidden peer-checked:[&_.t-bg]:bg-[#007FFF] peer-checked:[&_.t-knob]:translate-x-5 peer-checked:[&_.t-knob]:border-white">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="vitals-toggle"
                  className="text-zinc-700 text-sm font-medium cursor-pointer select-none"
                >
                  Vital Statistics & Costume Details{" "}
                  <span className="text-zinc-400 font-normal text-xs">
                    (Optional)
                  </span>
                </label>
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider border border-zinc-200 px-2 py-0.5 rounded-full bg-white select-none">
                  Confidential
                </span>
              </div>
              <span className="off-note block text-[11px] text-zinc-400 mt-1">
                Enable to add private measurements for the Costume Dept.
              </span>
              <span className="on-note hidden text-[11px] text-[#007FFF] mt-1 font-medium">
                Details are confidential and visible only to the Costume
                Department.
              </span>
            </div>

            <label
              htmlFor="vitals-toggle"
              className="relative inline-flex items-center cursor-pointer ml-4"
            >
              <div className="t-bg w-11 h-6 bg-zinc-200 rounded-full transition-colors duration-200 ease-in-out"></div>
              <div className="t-knob absolute top-[2px] left-[2px] bg-white border border-zinc-300 rounded-full h-5 w-5 transition-transform duration-200 ease-in-out shadow-sm"></div>
            </label>
          </div>

          {formData.physical_attribute.has_costume_details && (
            <div className="p-4 pt-3 border-t border-dashed border-zinc-200 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <TextField
                  label="Chest / Bust (in)"
                  type="number"
                  placeholder="--"
                  value={formData.physical_attribute.chest || ""}
                  onChange={(e) =>
                    handlePhysicalChange("chest", parseInt(e.target.value) || 0)
                  }
                />
                <TextField
                  label="Waist (in)"
                  type="number"
                  placeholder="--"
                  value={formData.physical_attribute.waist || ""}
                  onChange={(e) =>
                    handlePhysicalChange("waist", parseInt(e.target.value) || 0)
                  }
                />
                <TextField
                  label="Hips (in)"
                  type="number"
                  placeholder="--"
                  value={formData.physical_attribute.hips || ""}
                  onChange={(e) =>
                    handlePhysicalChange("hips", parseInt(e.target.value) || 0)
                  }
                />
                <TextField
                  label="Shoe Size (UK)"
                  type="number"
                  placeholder="--"
                  value={formData.physical_attribute.shoe_size || ""}
                  onChange={(e) =>
                    handlePhysicalChange(
                      "shoe_size",
                      parseInt(e.target.value) || 0,
                    )
                  }
                />
                <TextField
                  label="Clothing Size"
                  type="text"
                  placeholder="e.g. M / 40"
                  value={formData.physical_attribute.clothing_size || ""}
                  onChange={(e) =>
                    handlePhysicalChange("clothing_size", e.target.value)
                  }
                />
                <SelectField
                  label="Visible Tattoos"
                  options={VISIBLE_TATTOO_OPTIONS.map((o) => ({
                    id: o.id,
                    name: o.name,
                  }))}
                  value={formData.physical_attribute.visible_tatoo}
                  onValueChange={(value) =>
                    handlePhysicalChange("visible_tatoo", value)
                  }
                />

                <div className="col-span-2">
                  <SelectField
                    label="Piercings"
                    options={PIERCING_OPTIONS.map((o) => ({
                      id: o.id,
                      name: o.name,
                    }))}
                    value={formData.physical_attribute.piercing}
                    onValueChange={(value) =>
                      handlePhysicalChange("piercing", value)
                    }
                  />
                </div>
              </div>

              <p className="text-[11px] text-zinc-400 mt-3 leading-tight">
                These details are strictly for the{" "}
                <strong>Costume Department</strong> and are{" "}
                <strong>not visible</strong> on your public profile.
              </p>
            </div>
          )}
        </div>
      </div>
    </ProfileSectionCard>
  );
}
