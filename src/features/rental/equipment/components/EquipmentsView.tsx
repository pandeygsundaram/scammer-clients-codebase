"use client";

import { useState } from "react";
import { Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InventoryHeaderCard } from "@/features/rental/studio/components/InventoryHeaderCard";
import { AddEquipmentModal } from "./AddEquipmentModal";
import { EquipmentGuideModal } from "./EquipmentGuideModal";
import { EquipmentListingSection } from "./EquipmentListingSection";
import { EquipmentSavePayload } from "../types";
import { buildEquipmentFormData } from "../utils/buildEquipmentFormData";
import { useCreateEquipment } from "../api/queries";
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
  const createEquipment = useCreateEquipment();

  const handleSaveEquipment = async (payload: EquipmentSavePayload) => {
    try {
      const formData = buildEquipmentFormData(payload);
      await createEquipment.mutateAsync(formData);

      const label =
        payload.form.name ||
        [payload.form.brand, payload.form.model].filter(Boolean).join(" ") ||
        "Equipment";

      toast.success(`${label} added successfully!`);
      setAddModalOpen(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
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
            size="sm"
            className="gap-1.5 h-8 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-lg px-4"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            Add Equipment
          </Button>
        </div>
      </InventoryHeaderCard>

      {/* Equipment Listing with Filters, Search, Sort, Grid/List Toggle */}
      <EquipmentListingSection />

      <AddEquipmentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleSaveEquipment}
        isSaving={createEquipment.isPending}
      />

      <EquipmentGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
      />
    </div>
  );
};
