"use client";

import { useState } from "react";
import {
  useDeleteStudio,
  useGetServicesField,
  useRentalCategories,
  useStudiosListAgency,
  useUpdateStudio,
  useViewBookings,
} from "../api/queries";
import { Studio, StudioType } from "../types/addStudio";
import { AddStudioPanel } from "./addStudio/AddStudioPanel";
import { StudioResearchPanel } from "./addStudio/StudioResearchPanel";
import { addStudio } from "../api";
import { StudioGridCard } from "./StudioGridCard";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { buildFormData } from "../utils/addStudio";
import { useQueryClient } from "@tanstack/react-query";
import { StudioListRow } from "./StudioListCard";
import { StudioBookingsPanel } from "./StudioBookingsPanel";

interface StudiosViewProps {
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  researchOpen: boolean;
  setResearchOpen: (open: boolean) => void;
  viewMode: "grid" | "list";
  activeTab: string;
  searchQuery: string;
}

export const StudiosView = ({
  panelOpen,
  setPanelOpen,
  researchOpen,
  setResearchOpen,
  viewMode,
  activeTab,
  searchQuery,
}: StudiosViewProps) => {
  const [studioType, setStudioType] = useState<StudioType>("Audio");
  const [bookingsPanelStudio, setBookingsPanelStudio] = useState<Studio | null>(
    null,
  );
  const { data: studiosList } = useStudiosListAgency();

  const { mutate: deleteStudioById, isPending } = useDeleteStudio();
  const { mutate } = useUpdateStudio();
  const { data, isLoading, error } = useRentalCategories("studio");
  const { data: serviceFields } = useGetServicesField(
    data?.data?.results?.filter((item: any) =>
      item?.name?.includes(studioType),
    )?.[0]?.code,
  );

  const queryClient = useQueryClient();
  // const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [editingStudio, setEditingStudio] = useState<any | null>(null);

  // Handle save from the Add Studio panel
  const handlePanelSave = async (data: any) => {
    try {
      if (editingStudio) {
        // Handle edit/update logic here if needed, or update mutation
        // Since we are updating, we can call mutate or handle it
        const formData = buildFormData(data, serviceFields, true);
        mutate({ id: editingStudio.id, body: formData });
      } else {
        await addStudio(buildFormData(data, serviceFields, false));
      }
    } catch (error) {
      console.error(error);
    }
    setPanelOpen(false);
    setEditingStudio(null);
  };

  // if (isLoading) return <div>Loading...</div>;
  // if (isError) return <div>Error loading studios</div>;

  const filteredStudios = studiosList?.data?.results?.filter((s: any) => {
    const categoryName = s?.rental_item?.category?.name || "";
    const matchesTab =
      activeTab === "all" ||
      categoryName.toLowerCase().includes(activeTab.toLowerCase());

    const name = s?.rental_item?.name || "";
    const cityName = s?.rental_item?.city?.name || "";
    const stateName = s?.rental_item?.state?.name || "";
    const description = s?.rental_item?.description || "";

    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      searchQuery === "" ||
      name.toLowerCase().includes(searchLower) ||
      cityName.toLowerCase().includes(searchLower) ||
      stateName.toLowerCase().includes(searchLower) ||
      description.toLowerCase().includes(searchLower);

    return matchesTab && matchesSearch;
  });

  const handleDeleteStudio = (id: string) => {
    deleteStudioById(id);
    queryClient.invalidateQueries({ queryKey: ["studios-agency"] });
  };

  const handleArchiveStudio = (id: string) => {
    const formData = new FormData();
    formData.append("rental_item[is_archived]", "true");
    mutate({ id, body: formData });
  };

  const handleChangeStatus = (id: string, status: string) => {
    const formData = new FormData();
    formData.append("rental_item[status]", status);
    mutate({ id, body: formData });
  };

  const handleEditStudio = (studio: any) => {
    setEditingStudio(studio);
    const type = studio?.rental_item?.category?.name?.split(" ")?.[0] as StudioType;
    if (type) {
      setStudioType(type);
    }
    setPanelOpen(true);
  };

  const handleClosePanel = () => {
    setPanelOpen(false);
    setEditingStudio(null);
  };

  return (
    <div>
      <AddStudioPanel
        open={panelOpen}
        onClose={handleClosePanel}
        onSave={handlePanelSave}
        studioType={studioType}
        setStudioType={setStudioType}
        editingStudio={editingStudio}
      />
      <StudioResearchPanel
        open={researchOpen}
        onClose={() => setResearchOpen(false)}
      />
      <StudioBookingsPanel
        open={bookingsPanelStudio ? true : false}
        onClose={() => setBookingsPanelStudio(null)}
        studio={bookingsPanelStudio}
      />

      {filteredStudios?.length === 0 ? (
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="py-16 flex flex-col items-center justify-center text-center">
            <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
              <Search className="h-5 w-5 text-zinc-400" />
            </div>
            <h3 className="text-[15px] font-semibold text-zinc-700">
              No studios found
            </h3>
            <p className="text-[13px] text-zinc-400 mt-1">
              Try adjusting your search or filter, or add a new studio.
            </p>
            <Button
              size="sm"
              className="mt-4 gap-1.5 text-[12px] bg-[#007FFF] hover:bg-[#0066CC]"
              onClick={() => setPanelOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Studio
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 justify-items-center [&>*]:w-full [&>*]:max-w-[300px]">
          {filteredStudios?.map((studio: any) => (
            <div key={studio.id}>
              {!studio?.rental_item?.is_archived && (
                <div key={studio?.id}>
                  {!studio?.rental_item?.is_archived && (
                    <StudioGridCard
                      studio={studio}
                      onDelete={handleDeleteStudio}
                      onArchive={handleArchiveStudio}
                      onStatusChange={handleChangeStatus}
                      onViewBookings={setBookingsPanelStudio}
                      onEdit={handleEditStudio}
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredStudios.map((studio: any) => (
            <div key={studio?.id}>
              {!studio?.rental_item?.is_archived && (
                <StudioListRow
                  key={studio.id}
                  studio={studio}
                  onDelete={handleDeleteStudio}
                  onArchive={handleArchiveStudio}
                  onStatusChange={handleChangeStatus}
                  onViewBookings={setBookingsPanelStudio}
                  onEdit={handleEditStudio}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
