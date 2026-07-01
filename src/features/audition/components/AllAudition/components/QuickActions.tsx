"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Calendar,
  Edit,
  Eye,
  MoreVertical,
  Send,
  Trash2,
  XCircle,
  Archive,
  Check,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useState } from "react";
import { ConfirmModal } from "@/components/docs/ConfirmModal";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";

interface QuickActionsProps {
  // Whether this instance is rendered inside a compact detail-drawer
  // context (icon-only trigger, no "Actions" label). Renamed from
  // IMdetail per PR #277 review finding #129.
  isInDetail?: boolean;
  audition: string;
  auditionName?: string;
  setAuditionTab: any;
  setViewMode: (val: boolean) => void;
  setDeadline: (val: boolean) => void;
  trigger?: React.ReactNode;
  status?: string;
}

export default function QuickActions({
  isInDetail,
  setAuditionTab,
  audition,
  auditionName,
  setViewMode,
  setDeadline,
  trigger,
  status,
}: QuickActionsProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuditionMode } = useAuditionStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async (auditionId: string) => {
      return apiClient.delete(`/audition-projects/all-auditions/${auditionId}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
      setShowDeleteConfirm(false);
    },
  });

  async function handleDelete() {
    try {
      await deleteMutation.mutateAsync(audition);
    } catch (error) {
      console.error("Failed to delete audition", error);
      toast.error("Failed to delete audition.");
    }
  }

  function handleViewDetails() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "create");
    params.set("role_id", audition);
    params.set("details", "basic");
    router.push(`?${params.toString()}`);

    setAuditionMode({ id: audition, status: true });
  }

  function handleEdit() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "create");
    params.set("role_id", audition);
    params.delete("details");
    router.push(`?${params.toString()}`);

    setAuditionMode({ id: audition, status: true });
  }

  const isDraft = status?.toLowerCase() === "draft";

  async function handleUpdateStatus(newStatus: string) {
    try {
      await apiClient.post("/audition-projects/audition/bulk-update-status/", {
        roles: [audition],
        status: newStatus.toLowerCase(),
      });
      toast.success(`Audition status updated to ${newStatus}!`);
      // Single source of truth is the ["all-auditions"] query; the
      // previously-passed setauditionsAll shadow state was removed
      // when AllAudition dropped its local mirror of the server list
      // (see finding #129 for the rename rationale).
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
    } catch (error) {
      console.error(`Failed to update status to ${newStatus}`, error);
      toast.error(`Failed to update status to ${newStatus}.`);
    }
  }

  return (
    <div className={`${isInDetail ? "w-[3%]" : "flex-1"}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ? (
            trigger
          ) : (
            <Button
              variant="outline"
              size={isInDetail ? "icon" : "sm"}
              className={isInDetail ? "h-9 w-9 rounded-lg border border-slate-200 text-slate-500 bg-white hover:bg-slate-50 flex items-center justify-center" : "w-full h-11 font-semibold"}
            >
              <MoreVertical className={`w-4 h-4 ${!isInDetail ? "mr-1.5" : ""}`} />
              {!isInDetail && "Actions"}
            </Button>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs">
            Quick Actions
          </DropdownMenuLabel>

          <DropdownMenuItem onClick={() => handleViewDetails()}>
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </DropdownMenuItem>

          {isDraft && (
            <DropdownMenuItem onClick={() => handleUpdateStatus("Active")}>
              <Check className="w-4 h-4 mr-2" />
              Publish Audition
            </DropdownMenuItem>
          )}

          <DropdownMenuItem onClick={() => handleEdit()}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Audition
          </DropdownMenuItem>

          <DropdownMenuItem disabled>
            <Send className="w-4 h-4 mr-2" />
            Message Applicants
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setDeadline(true)}>
            <Calendar className="w-4 h-4 mr-2" />
            Extend Deadline
          </DropdownMenuItem>

          {status?.toLowerCase() !== "closed" && (
            <DropdownMenuItem onClick={() => handleUpdateStatus("Closed")}>
              <XCircle className="w-4 h-4 mr-2" />
              Close Audition
            </DropdownMenuItem>
          )}

          {status?.toLowerCase() !== "archived" && (
            <DropdownMenuItem onClick={() => handleUpdateStatus("Archived")}>
              <Archive className="w-4 h-4 mr-2" />
              Archive Audition
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deleteMutation.isPending}
            className="text-red-600 focus:text-red-600 data-disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmModal
        open={showDeleteConfirm}
        title="Delete Audition?"
        message={`Are you sure you want to delete the audition "${auditionName || 'this audition'}"? This action cannot be undone.`}
        confirmLabel="Delete"
        busy={deleteMutation.isPending}
        onCancel={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
