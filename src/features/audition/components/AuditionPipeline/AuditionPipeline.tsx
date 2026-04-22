"use client";

import { useEffect, useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { STAGE_ACCENTS, STATUS_OPTIONS } from "./constants";
import type { PipelineApplication } from "./types";
import { PipelineColumn } from "./PipelineColumn";
import { ApplicationDetailModal } from "./ApplicationDetailModal";
import { Card, CardContent } from "@/components/ui/card";

import { PipelineHeader } from "./sections/PipelineHeader";
import { PipelineStats } from "./sections/PipelineStats";

export function AuditionPipeline({
  selectedAuditionId,
  initialRoles,
  initialStats,
}: {
  selectedAuditionId?: string | null;
  initialRoles?: any[];
  initialStats?: any;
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
  initialStats?: any;
}) {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<string>(
    selectedAuditionId ?? "all",
  );
  const [stats, setStats] = useState<any>(initialStats || {});
  const [selectedApplication, setSelectedApplication] =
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
      const res: any = await api.get("/audition-projects/role-dropdown/", {
        params: { project: selectedProjectId }
      });
      return res.data || res;
    },
    enabled: !!selectedProjectId && !initialRoles,
  });

  const roles = initialRoles || rolesData?.results || rolesData?.data?.results || [];

  useEffect(() => {
    if (!selectedAuditionId && roles.length > 0 && selectedRole === "all") {
      setSelectedRole(roles[0]?.id);
    }
  }, [roles, selectedAuditionId, selectedRole]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, application_status }: { id: string, application_status: string }) => {
      return api.patch(`/audition-projects/application-listing/${id}/status/`, {
        application_status
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["application-listing"] });
    }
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
    } catch (err) {
      console.error("Failed to update application status:", err);
    }
  };

  const handleDrop = (id: string, newStatus: string) => {
    handleMove(id, newStatus);
  };

  const toggleColumnCollapse = (stageValue: string) => {
    setCollapsedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(stageValue)) next.delete(stageValue);
      else next.add(stageValue);
      return next;
    });
  };

  useEffect(() => {
    const res = STATUS_OPTIONS[0].label;
    toggleColumnCollapse(res);
  }, []);

  const getAgreementBadge = (status?: string) => {
    if (!status || status === "Not Initiated") return null;
    return (
      <span className="text-[10px] px-1.5 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200">
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 h-screen relative w-full max-w-full overflow-x-hidden px-4">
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

      <div
        className={cn(
          "overflow-x-scroll w-screen absolute top-60 pb-4",
          maximizedStage ? "h-[calc(100vh-200px)]" : "",
        )}
      >
        <div className="flex gap-3 overflow-x-auto pr-72">
          {STATUS_OPTIONS.map((opt) => {
            if (maximizedStage && maximizedStage !== opt.value) return null;

            return (
              <PipelineColumn
                key={opt.value}
                selectedRole={selectedRole}
                stats={stats}
                stageValue={opt.value}
                stageLabel={opt.label}
                setStats={setStats}
                onDrop={handleDrop}
                onSelect={setSelectedApplication}
                onMove={handleMove}
                isMaximized={maximizedStage === opt.value}
                onToggleMaximize={() =>
                  setMaximizedStage(
                    maximizedStage === opt.value ? null : opt.value,
                  )
                }
                onInitiateAgreement={(id) => {}}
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
          onInitiateAgreement={(id) => {}}
          getAgreementBadge={getAgreementBadge}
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

