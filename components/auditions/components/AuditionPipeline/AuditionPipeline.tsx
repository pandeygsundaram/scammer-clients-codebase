// "use client";

// import { useState } from "react";
// import { DndProvider } from "react-dnd";
// import { HTML5Backend } from "react-dnd-html5-backend";
// import { Card, CardContent, CardDescription, CardTitle } from "../ui/card";
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from "../ui/select";
// import { Button } from "../ui/button";
// import { Loader } from "lucide-react";
// import { cn } from "../ui/utils";
// import { useUpdateApplicationStatusMutation } from "@/components/auditions/api/applicationListingApi";
// import {
//   STATUS_OPTIONS,
//   PIPELINE_STAGE_LABELS,
//   STAGE_ACCENTS,
// } from "./constants";
// import type { PipelineApplication } from "./types";
// import { PipelineColumn } from "./PipelineColumn";
// import { ApplicationDetailModal } from "./ApplicationDetailModal";

// export function AuditionPipeline({
//   selectedAuditionId,
// }: {
//   selectedAuditionId?: string | null;
// }) {
//   return (
//     <DndProvider backend={HTML5Backend}>
//       <AuditionPipelineContent selectedAuditionId={selectedAuditionId} />
//     </DndProvider>
//   );
// }

// function AuditionPipelineContent({
//   selectedAuditionId,
// }: {
//   selectedAuditionId?: string | null;
// }) {
//   const [selectedRole, setSelectedRole] = useState<string>(
//     selectedAuditionId ?? "all",
//   );
//   const [selectedApplication, setSelectedApplication] =
//     useState<PipelineApplication | null>(null);
//   const [maximizedStage, setMaximizedStage] = useState<string | null>(null);
//   const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(
//     new Set(),
//   );

//   const [updateStatus, { isLoading: isUpdating }] =
//     useUpdateApplicationStatusMutation();

//   const handleMove = async (applicationId: string, newStatus: string) => {
//     try {
//       await updateStatus({ id: applicationId, status: newStatus }).unwrap();
//       setSelectedApplication((prev) =>
//         prev?.id === applicationId ? { ...prev, status: newStatus } : prev,
//       );
//     } catch (err) {
//       console.error("Failed to update application status:", err);
//     }
//   };

//   const handleDrop = (id: string, newStatus: string) => {
//     handleMove(id, newStatus);
//   };

//   const toggleColumnCollapse = (stageValue: string) => {
//     setCollapsedColumns((prev) => {
//       const next = new Set(prev);
//       if (next.has(stageValue)) next.delete(stageValue);
//       else next.add(stageValue);
//       return next;
//     });
//   };

//   const getAgreementBadge = (status?: string) => {
//     if (!status || status === "Not Initiated") return null;
//     return (
//       <span className="text-[10px] px-1.5 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200">
//         {status}
//       </span>
//     );
//   };

//   return (
//     <div className="space-y-6 w-full max-w-[85vw] px-4">
// <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
//   <div>
//     <h2 className="text-2xl font-bold tracking-tight">
//       Audition Pipeline
//     </h2>
//     <p className="text-muted-foreground mt-1">
//       Drag and drop applications to move between stages
//     </p>
//   </div>
//   <Select value={selectedRole} onValueChange={setSelectedRole}>
//     <SelectTrigger className="w-[300px] h-11 border-slate-300 bg-white shadow-sm">
//       <SelectValue placeholder="Choose a role (optional)..." />
//     </SelectTrigger>
//     <SelectContent>
//       <SelectItem value="all">All Roles</SelectItem>
//       {/* Roles can be wired to an API later */}
//     </SelectContent>
//   </Select>
// </div>

// {/* <div className="grid grid-cols-8 gap-3 pb-4 pt-1 px-1">
// {STATUS_OPTIONS.map((opt) => (
//   <Card
//     key={opt.value}
//     className={cn(
//       "min-w-0 border-t-[3px] shadow-sm hover:shadow-md transition-all cursor-pointer bg-white",
//       STAGE_ACCENTS[opt.label] ?? "border-slate-300",
//     )}
//   >
//     <CardContent className="p-3 lg:p-4 flex flex-col justify-between h-full">
//       <div className="flex justify-between items-start mb-2">
//         <span
//           className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate w-full pr-2"
//           title={opt.label}
//         >
//           {opt.label}
//         </span>
//       </div>
//       <div className="flex items-end gap-1.5 lg:gap-2 mt-auto">
//         <span className="text-2xl lg:text-3xl font-bold leading-none text-slate-900 tracking-tight">
//           —
//         </span>
//         <span className="text-[10px] lg:text-[11px] font-medium text-slate-400 mb-0.5 lg:mb-1">
//           (per column)
//         </span>
//       </div>
//     </CardContent>
//   </Card>
// ))}
// </div> */}

//       <div
//         className={cn(
//           "relative w-full max-w-full overflow-hidden",
//           maximizedStage ? "h-[calc(100vh-200px)]" : "",
//         )}
//       >
//         <div className="flex gap-3 overflow-x-auto overscroll-x-contain pb-4 pr-2 w-full">
//           {STATUS_OPTIONS.map((opt) => {
//             if (maximizedStage && maximizedStage !== opt.value) return null;

//             return (
//               <PipelineColumn
//                 key={opt.value}
//                 stageValue={opt.value}
//                 stageLabel={opt.label}
//                 onDrop={handleDrop}
//                 onSelect={setSelectedApplication}
//                 onMove={handleMove}
//                 isMaximized={maximizedStage === opt.value}
//                 onToggleMaximize={() =>
//                   setMaximizedStage(
//                     maximizedStage === opt.value ? null : opt.value,
//                   )
//                 }
//                 onInitiateAgreement={(id) => {}}
//                 getAgreementBadge={getAgreementBadge}
//                 isCollapsed={collapsedColumns.has(opt.value)}
//                 onToggleCollapse={() => toggleColumnCollapse(opt.value)}
//               />
//             );
//           })}
//         </div>
//       </div>

//       {selectedApplication && (
//         <ApplicationDetailModal
//           application={selectedApplication}
//           onClose={() => setSelectedApplication(null)}
//           onMove={handleMove}
//           onInitiateAgreement={(id) => {}}
//           getAgreementBadge={getAgreementBadge}
//         />
//       )}

//       {isUpdating && (
//         <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg">
//           <Loader className="w-4 h-4 animate-spin" />
//           <span className="text-sm">Updating status...</span>
//         </div>
//       )}
//     </div>
//   );
// }

"use client";

import { useState } from "react";
import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Loader } from "lucide-react";
import { cn } from "../ui/utils";
import {
  useUpdateApplicationStatusMutation,
  useGetProjectRolesQuery,
} from "@/components/auditions/api/applicationListingApi";
import { STAGE_ACCENTS, STATUS_OPTIONS } from "./constants";
import type { PipelineApplication } from "./types";
import { PipelineColumn } from "./PipelineColumn";
import { ApplicationDetailModal } from "./ApplicationDetailModal";
import { useAppSelector } from "@/shared/store/hooks";
import { Card, CardContent } from "../ui/card";

// Helper interface for the Redux state
interface RootState {
  auditionSlice: {
    selectedMovie: {
      id: string;
    } | null;
  };
}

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
  const [selectedRole, setSelectedRole] = useState<string>(
    selectedAuditionId ?? "all",
  );
  const [selectedApplication, setSelectedApplication] =
    useState<PipelineApplication | null>(null);
  const [maximizedStage, setMaximizedStage] = useState<string | null>(null);
  const [collapsedColumns, setCollapsedColumns] = useState<Set<string>>(
    new Set(),
  );

  // 1. Get Project ID from Redux
  // 2. Fetch Roles based on selectedProjectId
  const selectedProjectId = useAppSelector(
    (state) => state.audition?.selectedMovie?.id,
  );

  const {
    data,
    isLoading: isLoadingRoles,
    isFetching,
    isError,
    error,
  } = useGetProjectRolesQuery(selectedProjectId!, {
    skip: !selectedProjectId,
  });

  const roles = data?.results ?? [];

  console.log("roles", roles);

  const [updateStatus, { isLoading: isUpdating }] =
    useUpdateApplicationStatusMutation();

  const handleMove = async (applicationId: string, newStatus: string) => {
    try {
      await updateStatus({ id: applicationId, status: newStatus }).unwrap();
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

  const getAgreementBadge = (status?: string) => {
    if (!status || status === "Not Initiated") return null;
    return (
      <span className="text-[10px] px-1.5 py-0.5 rounded border bg-slate-50 text-slate-600 border-slate-200">
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6 w-full max-w-[83vw] px-4">
      <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm border">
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

      <div className="flex w-full gap-2 px-1">
        {STATUS_OPTIONS.map((opt) => (
          <div
            key={opt.value}
            className={cn(
              // Base Layout & Animation
              "relative flex-1 min-w-0 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]",
              // Hover Interaction: The magic happens here.
              // When hovered, this item grows to flex-[3] (3x size), squishing others.
              "hover:flex-[3] hover:shadow-xl",
              // Styling
              "rounded-xl overflow-hidden cursor-pointer group",
            )}
          >
            <Card
              className={cn(
                " w-full border-t-[4px] border-x-0 border-b-0 rounded-none bg-white",
                // Keep your existing color logic
                STAGE_ACCENTS[opt.label] ?? "border-slate-300",
              )}
            >
              <CardContent className="p-3 lg:p-4 flex flex-col justify-between whitespace-nowrap">
                {/* Top Section: Status Label */}
                <div className="flex justify-between items-start">
                  <span
                    className={cn(
                      "text-[10px] lg:text-[11px] font-bold uppercase tracking-wider text-slate-500 transition-colors",
                      "group-hover:text-slate-800",
                    )}
                  >
                    {opt.label}
                  </span>

                  {/* Optional: Icon that only appears on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-slate-400">
                    {/* <ChevronRight className="w-4 h-4" /> */}
                  </div>
                </div>

                {/* Bottom Section: Count & Details */}
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold text-slate-900 leading-none">
                    0
                  </span>
                </div>

                {/* Extra Details: Only visible when expanded (hovered) */}
                {/* <div className="h-0 opacity-0 group-hover:h-auto group-hover:opacity-100 transition-all duration-500 delay-75 overflow-hidden">
                    <p className="text-[10px] text-slate-500 mt-2 font-medium">
                      View details &rarr;
                    </p>
                  </div> */}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      <div
        className={cn(
          "relative w-full max-w-full overflow-hidden",
          maximizedStage ? "h-[calc(100vh-200px)]" : "",
        )}
      >
        <div className="flex gap-3 overflow-x-auto overscroll-x-contain pb-4 pr-2 w-full">
          {STATUS_OPTIONS.map((opt) => {
            if (maximizedStage && maximizedStage !== opt.value) return null;

            return (
              <PipelineColumn
                key={opt.value}
                selectedRole={selectedRole}
                stageValue={opt.value}
                stageLabel={opt.label}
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
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onMove={handleMove}
          onInitiateAgreement={(id) => {}}
          getAgreementBadge={getAgreementBadge}
        />
      )}

      {isUpdating && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg shadow-lg">
          <Loader className="w-4 h-4 animate-spin" />
          <span className="text-sm">Updating status...</span>
        </div>
      )}
    </div>
  );
}
