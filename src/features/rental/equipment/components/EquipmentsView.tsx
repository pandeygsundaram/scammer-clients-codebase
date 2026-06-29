"use client";

import { useState } from "react";
import { Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InventoryHeaderCard } from "@/features/rental/studio/components/InventoryHeaderCard";
import { AddEquipmentModal } from "./AddEquipmentModal";
import { EquipmentGuideModal } from "./EquipmentGuideModal";
import { EquipmentForm } from "../types";
import { toast } from "react-hot-toast";

export const EquipmentsView = () => {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [guideModalOpen, setGuideModalOpen] = useState(false);

  const handleSaveEquipment = (data: EquipmentForm) => {
    // For now, this is a mock save handler.
    // It will show a success toast and output details to console.
    console.log("Equipment saved successfully:", data);
    toast.success(`Equipment "${data.name || data.model}" added successfully!`);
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

      {/* Add Equipment Modal */}
      <AddEquipmentModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={handleSaveEquipment}
      />

      {/* Equipment Guide Modal */}
      <EquipmentGuideModal
        open={guideModalOpen}
        onClose={() => setGuideModalOpen(false)}
      />
    </div>
  );
};
