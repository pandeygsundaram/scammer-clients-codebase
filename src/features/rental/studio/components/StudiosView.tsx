"use client";

import { useState } from "react";
import { useStudiosListAgency } from "../api/queries";
import { initialStudios, placeholderImages } from "../config/addStudio";
import { Studio, StudioType } from "../types/addStudio";
import { AddStudioPanel } from "./addStudio/AddStudioPanel";
import { StudioResearchPanel } from "./addStudio/StudioResearchPanel";

interface StudiosViewProps {
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  researchOpen: boolean;
  setResearchOpen: (open: boolean) => void;
}

export const StudiosView = ({
  panelOpen,
  setPanelOpen,
  researchOpen,
  setResearchOpen,
}: StudiosViewProps) => {
  const [studios, setStudios] = useState<Studio[]>(initialStudios);
  const { data, isLoading, isError } = useStudiosListAgency();

  const handlePanelSave = (data: any) => {
    const studio: Studio = {
      id: `STD-${String(studios.length + 1).padStart(3, "0")}`,
      name: data.name || "Untitled Studio",
      type: data.studioType || "Audio",
      status: "Available",
      location: data.location || "Mumbai",
      capacity: 20,
      ratePerHour: data.services
        ? `₹${Object.values(data.services as Record<string, any>).find((s: any) => s.enabled)?.hourlyRate || "0"}`
        : "₹0",
      rating: 4.5,
      description: data.about || "New studio added to inventory.",
      image:
        placeholderImages[data.studioType as StudioType] ||
        placeholderImages.Audio,
      amenities: data.features || ["Standard Setup"],
      utilization: 0,
      monthlyRevenue: "₹0",
      totalBookings: 0,
      nextBooking: null,
      lastMaintenance: new Date().toISOString().split("T")[0],
      gst: data?.gst,
    };
    setStudios((prev) => [studio, ...prev]);
    setPanelOpen(false);
  };

  // if (isLoading) return <div>Loading...</div>;
  // if (isError) return <div>Error loading studios</div>;

  return (
    <div>
      <AddStudioPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handlePanelSave}
      />
      <StudioResearchPanel
        open={researchOpen}
        onClose={() => setResearchOpen(false)}
      />
    </div>
  );
};
