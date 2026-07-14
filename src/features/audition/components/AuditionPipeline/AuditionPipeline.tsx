"use client";

import { useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { Loader } from "lucide-react";
import { toast } from "sonner";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { STATUS_OPTIONS } from "./domain/constants";
import type { PipelineApplication } from "./domain/types";
import { PipelineColumn } from "./components/PipelineColumn";
import { ApplicationDetailModal } from "./components/ApplicationDetailModal";
import { ChatPopup } from "./sections/ChatPopup";

import { PipelineHeader } from "./sections/PipelineHeader";
import { PipelineStats } from "./sections/PipelineStats";

export function AuditionPipeline({
  selectedAuditionId,
  initialRoles,
  initialStats,
}: {
  selectedAuditionId?: string | null;
  initialRoles?: any[];
  initialStats?: Record<string, number>;
}) {
  return (
    <DndProvider backend={HTML5Backend}>
      <AuditionPipelineContent
        selectedAuditionId={selectedAuditionId}
        initialRoles={initialRoles}
        initialStats={initialStats}
      />
    </DndProvider>
  );
}

function AuditionPipelineContent({
  selectedAuditionId,
  initialRoles,
  initialStats,
}: {
  selectedAuditionId?: string | null;
  initialRoles?: any[];
  initialStats?: Record<string, number>;
}) {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<string>(
    selectedAuditionId ?? "",
  );
  const [stats, setStats] = useState<Record<string, number>>(initialStats ?? {});
  const [selectedApplication, setSelectedApplication] =
    useState<PipelineApplication | null>(null);
  const [chatApplication, setChatApplication] =
    useState<PipelineApplication | null>(null);
  const [maximizedStage, setMaximizedStage] = useState<string | null>(null);
  const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(
    new Set(),
  );
  const { selectedMovie } = useAuditionStore();
  const selectedProjectId = selectedMovie?.id;

  const {
    data: rolesData,
    isLoading: isLoadingRoles,
  } = useQuery({
    queryKey: ["project-roles", selectedProjectId],
    queryFn: async () => {
      const res = await api.get("/audition-projects/role-dropdown/", {
        params: { project: selectedProjectId },
      });
      return (res as any)?.data ?? res;
    },
    enabled: Boolean(selectedProjectId) && initialRoles === undefined,
  });

  const roles =
    initialRoles ??
    (rolesData as any)?.results ??
    (rolesData as any)?.data?.results ??
    [];
  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      application_status,
    }: {
      id: string;
      application_status: string;
    }) => {
      return api.patch(`/audition-projects/application-listing/${id}/status/`, {
        application_status,
      });
    },
    onError: (error) => {
      console.error("Failed to update application status:", error);
      toast.error("Failed to move application", {
        description:
          "The application has been moved back to its previous stage.",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["application-listing"] });
    },
  });

  const handleMove = async (applicationId: string, newStatus: string) => {
    try {
      await updateStatusMutation.mutateAsync({
        id: applicationId,
        application_status: newStatus,
      });
      setSelectedApplication((prev) =>
        prev?.id === applicationId ? { ...prev, status: newStatus } : prev,
      );
    } catch {
      // The mutation's onError handler shows feedback and onSettled refetches
      // the listing so a failed optimistic drag returns to its previous stage.
    }
  };

  const handleDrop = (id: string, newStatus: string) => {
    handleMove(id, newStatus);
  };

  const toggleColumnCollapse = (stageValue: string) => {
    setCollapsedColumns((prev) => {
      const next = new Set(prev);

      if (next.has(stageValue)) {
        next.delete(stageValue);
      } else {
        next.add(stageValue);
      }

      return next;
    });

    setMaximizedStage((prev) => (prev === stageValue ? null : prev));
  };

  const getAgreementBadge = (status?: string) => {
    if (!status || status === "Not Initiated") return null;
    return (
      <span className="text-[10px] px-1.5 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200">
        {status}
      </span>
    );
  };

  return (
    <div className="flex flex-col gap-[16px] h-full  w-full max-w-full overflow-x-hidden ">
      <PipelineHeader
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        roles={roles}
        isLoadingRoles={isLoadingRoles}
      />

      <PipelineStats
        stats={stats}
        toggleColumnCollapse={toggleColumnCollapse}
      />

      <div className="w-full">
        <div className="flex gap-3 overflow-x-auto ">
          {STATUS_OPTIONS.map((opt) => {
            if (maximizedStage && maximizedStage !== opt.value) return null;

            return (
              <PipelineColumn
                key={opt.value}
                selectedRole={selectedRole}
                stageValue={opt.value}
                stageLabel={opt.label}
                setStats={setStats}
                onDrop={handleDrop}
                onSelect={setSelectedApplication}
                onMove={handleMove}
                onMessage={setChatApplication}
                isMaximized={maximizedStage === opt.value}
                onToggleMaximize={() =>
                  setMaximizedStage(
                    maximizedStage === opt.value ? null : opt.value,
                  )
                }
                getAgreementBadge={getAgreementBadge}
                isCollapsed={collapsedColumns.has(opt.value)}
                onToggleCollapse={() => toggleColumnCollapse(opt.value)}
              />
            );
          })}
        </div>
      </div>

      {selectedApplication && (
        <ApplicationDetailModal
          subapplication={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onMove={handleMove}
          getAgreementBadge={getAgreementBadge}
        />
      )}

      {chatApplication && (
        <ChatPopup
          key={chatApplication.id}
          application={chatApplication}
          onClose={() => setChatApplication(null)}
        />
      )}

      {updateStatusMutation.isPending && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg">
          <Loader className="w-4 h-4 animate-spin" />
          <span className="text-sm">Updating status...</span>
        </div>
      )}
    </div>
  );
}