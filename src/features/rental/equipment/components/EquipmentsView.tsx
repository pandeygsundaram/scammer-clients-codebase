"use client";

import { useState } from "react";
import { Plus, Settings, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InventoryHeaderCard } from "@/features/rental/studio/components/InventoryHeaderCard";
import { AddEquipmentModal } from "./AddEquipmentModal";
import { EquipmentGuideModal } from "./EquipmentGuideModal";
import { EquipmentListingSection } from "./EquipmentListingSection";
import { CategoryDefaultsModal } from "./CategoryDefaultsModal";
import { EquipmentSavePayload, EquipmentDetail } from "../types";
import { buildEquipmentFormData } from "../utils/buildEquipmentFormData";
import { useCreateEquipment, useUpdateEquipment } from "../api/queries";
import { toast } from "react-hot-toast";
import axios from "axios";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as Record<string, unknown> | string | undefined;
    if (typeof data === "string" && data.trim()) return data;
    if (data && typeof data === "object") {
      for (const value of Object.values(data)) {
        if (Array.isArray(value) && value[0]) return String(value[0]);
        if (typeof value === "string" && value.trim()) return value;
      }
    }
  }
  return "Failed to save equipment. Please try again.";
}

export const EquipmentsView = () => {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);
  const [defaultsModalOpen, setDefaultsModalOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<EquipmentDetail | null>(null);

  const createEquipment = useCreateEquipment();
  const updateEquipment = useUpdateEquipment();

  const handleSaveEquipment = async (payload: EquipmentSavePayload) => {
    try {
      const formData = buildEquipmentFormData(payload);

      const label =
        payload.form.name ||
        [payload.form.brand, payload.form.model].filter(Boolean).join(" ") ||
        "Equipment";

      if (editingEquipment) {
        await updateEquipment.mutateAsync({
          id: editingEquipment.id,
          body: formData,
        });
        toast.success(`${label} updated successfully!`);
      } else {
        await createEquipment.mutateAsync(formData);
        toast.success(`${label} added to inventory!`);
      }

      setAddModalOpen(false);
      setEditingEquipment(null);
    } catch (err) {
      console.error("Save equipment error:", err);
      toast.error(getErrorMessage(err));
    }
  };

  const handleEditEquipment = (equipment: EquipmentDetail) => {
    setEditingEquipment(equipment);
    setAddModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <InventoryHeaderCard
        title="Equipment Inventory"
        description="Manage cameras, lenses, lights, drones, stabilizers, and all production gear"
      >
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 h-8 text-[12px] border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg px-4"
            onClick={() => setGuideModalOpen(true)}
          >
            <TrendingUp className="h-3.5 w-3.5 text-[#007FFF]" />
            Equipment Guide
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 h-8 text-[12px] border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg px-4"
            onClick={() => setDefaultsModalOpen(true)}
          >
            <Settings className="h-3.5 w-3.5 text-[#007FFF]" />
            Category Defaults
          </Button>
          <Button
            size="sm"
            className="gap-1.5 h-8 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-4"
            onClick={() => {
              setEditingEquipment(null);
              setAddModalOpen(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Equipment
          </Button>
        </div>
      </InventoryHeaderCard>

      {/* Equipment Listing with Filters, Search, Sort, Grid/List Toggle */}
      <EquipmentListingSection onEdit={handleEditEquipment} />

      <AddEquipmentModal
        open={addModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          setEditingEquipment(null);
        }}
        onSave={handleSaveEquipment}
        isSaving={createEquipment.isPending || updateEquipment.isPending}
        editingEquipment={editingEquipment}
      />

      <EquipmentGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
      />

      <CategoryDefaultsModal
        open={defaultsModalOpen}
        onClose={() => setDefaultsModalOpen(false)}
      />
    </div>
  );
};
