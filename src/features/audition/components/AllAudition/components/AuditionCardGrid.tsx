"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@radix-ui/react-checkbox";
import {
  Camera,
  Clapperboard,
  Clock,
  DollarSign,
  Edit,
  ExternalLink,
  Eye,
  Film,
  MapPin,
  MoreVertical,
  Trash2,
  User,
} from "lucide-react";
import { Badge } from "../../ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import QuickActions from "./QuickActions";
import RoleDetailsDrawer from "@/features/cast-crew/components/Audition&jobs/RoleDetailsDrawer";
import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { useAuditionStore } from "@/features/audition/store/useAuditionStore";
import { useRouter, useSearchParams } from "next/navigation";
import ExtendDeadline from "./ExtendDeadline";
import { useAuditionTab } from "@/features/audition/lib/hooks";

// Grid Card Component - Updated for real data
export default function AuditionCardGrid({
  audition,
  isSelected,
  setauditionsAll,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const [viewMode, setViewMode] = useState(false);
  const [deadline, setDeadline] = useState(false);
  const [role, setRole] = useState(null);

  const { setAuditionTab } = useAuditionTab();

  const fetchRoleDetails = async (roleId: string) => {
    return api.getWithParams("/audition-projects/audition-role-listing/", {
      role: roleId,
    });
  };

  useEffect(() => {
    async function fetchRole() {
      const res: any = await fetchRoleDetails(audition.id);
      setRole(res);
    }
    viewMode === true && fetchRole();
  }, [viewMode]);

  const isCrew = audition.type?.toLowerCase().includes("crew");

  const endDate = audition.audition_end_date
    ? new Date(audition.audition_end_date)
    : null;

  const totalApplications = audition.no_of_application ?? 0;
  const shortlisted = audition.shortlisted ?? 0;

  const getHealthStatus = () => {
    if (!endDate) {
      return {
        status: "unknown",
        color: "bg-slate-400",
        label: "No Deadline",
      };
    }

    const daysUntilDeadline = Math.ceil(
      (endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );

    if (daysUntilDeadline < 3 && totalApplications < 10) {
      return {
        status: "critical",
        color: "bg-red-500",
        label: "Critical",
      };
    }

    if (totalApplications < 20) {
      return {
        status: "attention",
        color: "bg-amber-500",
        label: "Needs Attention",
      };
    }

    return {
      status: "healthy",
      color: "bg-green-500",
      label: "Healthy",
    };
  };

  const health = getHealthStatus();

  const setSelectedAuditionId = useAuditionStore((state: any) => state.setSelectedAuditionId);

  return (
    <Card
      className={`relative transition-all hover:shadow-lg ${
        isSelected ? "ring-2 ring-blue-600" : ""
      }`}
    >
      <CardContent className="p-5">
        {/* Health Indicator */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${health.color}`}
            title={health.label}
          />
        </div>

        {/* Selection */}
        <div className="flex items-start justify-between mb-3">
          <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />
        </div>

        {/* Project + Role */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Film className="w-4 h-4 text-slate-500" />
            <p className="text-sm font-medium text-slate-600">
              {audition.project_setup?.project_name || "Untitled Project"}
            </p>
          </div>

          <h3 className="pr-20 text-lg font-bold text-slate-900 line-clamp-2">
            {audition.title}
          </h3>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          {/* Not available in API → kept hard-coded */}
          {getStatusBadge?.("open")}
          {getPriorityBadge?.("medium")}

          <Badge
            variant="outline"
            className={
              isCrew
                ? "bg-slate-50 text-slate-700 border-slate-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }
          >
            {isCrew ? (
              <Clapperboard className="w-3 h-3 mr-1" />
            ) : (
              <Camera className="w-3 h-3 mr-1" />
            )}
            {isCrew ? "Crew" : "Cast"}
          </Badge>
        </div>

        {/* Details */}
        <div className="mb-4 space-y-2 text-sm">
          {/* Location not in API → hard-coded */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <User className="w-4 h-4" />
            <span>{audition?.experience_level}</span>
          </div>

          {/* Payment */}
          <div className="flex items-center gap-2 text-muted-foreground" suppressHydrationWarning>
            <DollarSign className="w-4 h-4" />
            <span>
              {audition?.payment?.total_amount
                ? `₹${Number(audition.payment?.total_amount).toLocaleString('en-IN')}`
                : "Payment TBD"}
            </span>
          </div>

          {/* Deadline */}
          <div className="flex items-center gap-2 text-muted-foreground" suppressHydrationWarning>
            <Clock className="w-4 h-4" />
            <span className="text-xs">
              Deadline:{" "}
              {endDate ? endDate.toLocaleDateString('en-IN') : "Not specified"}
            </span>
          </div>
        </div>

        <Separator className="mb-4" />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-3 text-center text-sm">
          <div>
            <div className="font-bold text-blue-600">{totalApplications}</div>
            <div className="text-xs text-muted-foreground">Applications</div>
          </div>

          <div>
            <div className="font-bold text-green-600">{shortlisted}</div>
            <div className="text-xs text-muted-foreground">Shortlisted</div>
          </div>

          {/* Selected not available → hard-coded */}
          <div>
            <div className="font-bold text-purple-600">0 - Hard</div>
            <div className="text-xs text-muted-foreground">Selected</div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            className="w-full bg-blue-600 hover:bg-blue-700"
            onClick={() => {
              setAuditionTab("pipeline");
              setSelectedAuditionId(audition.id);
            }}
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            Go to Pipeline
          </Button>

          {viewMode && (
            <>
              {/* Backdrop */}
              <div
                className={`fixed inset-0 bg-black/20 z-40 transition-opacity duration-300`}
              />

              {/* Drawer */}
              <div
                className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] md:w-[480px] bg-white shadow-2xl transition-transform duration-300 cubic-bezier(0.22, 1, 0.36, 1)`}
              >
                {<RoleDetailsDrawer setViewMode={setViewMode} role={role} />}
              </div>
            </>
          )}

          {deadline && (
            <ExtendDeadline
              setauditionsAll={setauditionsAll}
              auditionId={audition.id}
              setDeadline={setDeadline}
            />
          )}

          <QuickActions
            setAuditionTab={setAuditionTab}
            audition={audition.id}
            setDeadline={setDeadline}
            setViewMode={setViewMode}
          />
        </div>
      </CardContent>
    </Card>
  );
}

