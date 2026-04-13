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
import apiClient from "@/lib/api-client";
import { STAGE_ACCENTS, STATUS_OPTIONS } from "./constants";
import type { PipelineApplication } from "./types";
import { PipelineColumn } from "./PipelineColumn";
import { ApplicationDetailModal } from "./ApplicationDetailModal";
import { Card, CardContent } from "@/components/ui/card";

export function AuditionPipeline({
  selectedAuditionId,
}: {
  selectedAuditionId?: string | null;
}) {
  return (
    <DndProvider backend={HTML5Backend}>
      <AuditionPipelineContent selectedAuditionId={selectedAuditionId} />
    </DndProvider>
  );
}

function AuditionPipelineContent({
  selectedAuditionId,
}: {
  selectedAuditionId?: string | null;
}) {
  const queryClient = useQueryClient();
  const [selectedRole, setSelectedRole] = useState<string>(
    selectedAuditionId ?? "all",
  );
  const [stats, setStats] = useState<any>({});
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
      const response = await apiClient.get("/audition-projects/role-dropdown/", {
        params: { project: selectedProjectId }
      });
      return response;
    },
    enabled: !!selectedProjectId,
  });

  const roles = rolesData?.results ?? [];

  useEffect(() => {
    if (!selectedAuditionId && roles.length > 0 && selectedRole === "all") {
      setSelectedRole(roles[0]?.id);
    }
  }, [roles, selectedAuditionId, selectedRole]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, application_status }: { id: string, application_status: string }) => {
      return apiClient.patch(`/audition-projects/application-listing/${id}/status/`, {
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
      <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border shrink-0">
        {/* header */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Audition Pipeline
          </h2>
          <p className="text-muted-foreground mt-1">
            Drag and drop applications to move between stages
          </p>
        </div>

        {/* 3. Populated Select Component */}
        <Select value={selectedRole} onValueChange={setSelectedRole}>
          <SelectTrigger className="w-[300px] h-11 border-slate-300 bg-white shadow-sm">
            <SelectValue placeholder="Choose a role..." />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>

            {/* Optional: Loading State */}
            {isLoadingRoles && (
              <div className="px-2 py-1.5 text-sm text-muted-foreground text-center">
                Loading roles...
              </div>
            )}

            {/* Map Roles */}
            {roles?.map((role: any) => (
              <SelectItem key={role.id} value={role.id}>
                {role.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {/* <div className="grid grid-flow-col auto-cols-max gap-3 pb-4 pt-1 px-1 overflow-x-auto"></div> */}
      <div className="grid grid-flow-col overflow-x-auto gap-3 pb-4 pt-1 px-1">
        {STATUS_OPTIONS.map((opt: any) => {
          const value = opt.value as string;

          const count: any = stats[value] ?? 0;

          const total: any = Object.values(stats).reduce(
            (sum: any, v: any) => sum + v,
            0,
          );

          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <Card
              key={opt.value}
              onClick={() => toggleColumnCollapse(opt.value)}
              className={cn(
                "min-w-0 border-t-[3px] shadow-sm hover:shadow-md transition-all cursor-pointer bg-white hover:-translate-y-1 duration-300 group font-['Poppins']",
                STAGE_ACCENTS[opt.label] || "border-slate-300",
              )}
            >
              <CardContent className="p-3 lg:p-4 flex flex-col justify-between h-full">
                {/* Top Row */}
                <div className="flex justify-between items-start lg:items-center mb-2">
                  <span
                    className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate w-full group-hover:text-slate-800 transition-colors pr-2"
                    title={opt.label}
                  >
                    {opt.label}
                  </span>

                  {/* Accent Dot */}
                  <div
                    className={cn(
                      "w-2 h-2 rounded-full shadow-sm shrink-0",
                      STAGE_ACCENTS[opt.label]?.replace("border-t-", "bg-") ||
                        "bg-slate-500",
                    )}
                  />
                </div>

                {/* Bottom Row */}
                <div className="flex items-end gap-1.5 lg:gap-2 mt-auto">
                  <span className="text-2xl lg:text-3xl font-bold leading-none text-slate-900 tracking-tight">
                    {count}
                  </span>

                  <span
                    className="text-[10px] lg:text-[11px] font-medium text-slate-400 mb-0.5 lg:mb-1 cursor-help border-b border-dotted border-slate-300"
                    title="% of total applications"
                  >
                    {percentage}%
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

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

