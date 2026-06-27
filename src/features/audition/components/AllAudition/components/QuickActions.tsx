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
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useState } from "react";
import { ConfirmModal } from "@/components/docs/ConfirmModal";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Check } from "lucide-react";



interface QuickActionsProps {
  IMdetail?: boolean;
  audition: string;
  auditionName?: string;
  setAuditionTab: any;
  setViewMode: (val: boolean) => void;
  setDeadline: (val: boolean) => void;
  trigger?: React.ReactNode;
  status?: string;
  setauditionsAll?: any;
}

export default function QuickActions({
  IMdetail,
  setAuditionTab,
  audition,
  auditionName,
  setViewMode,
  setDeadline,
  trigger,
  status,
  setauditionsAll,
}: QuickActionsProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuditionMode } = useAuditionStore();
  const movieId = useSelectedMovieId();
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
      console.error("❌ Failed to delete audition", error);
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

  const [isPublishing, setIsPublishing] = useState(false);
  const isDraft = status?.toLowerCase() === "draft";

  async function handleUpdateStatus(newStatus: string) {
    try {
      await apiClient.post("/audition-projects/audition/bulk-update-status/", {
        roles: [audition],
        status: newStatus.toLowerCase(),
      });
      toast.success(`Audition status updated to ${newStatus}!`);
      if (setauditionsAll) {
        setauditionsAll((prev: any) =>
          prev.map((item: any) =>
            item.id === audition ? { ...item, status: newStatus } : item
          )
        );
      }
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
    } catch (error) {
      console.error(`❌ Failed to update status to ${newStatus}`, error);
      toast.error(`Failed to update status to ${newStatus}.`);
    }
  }

  // async function shareLink() {
  //   if (!movieId || !audition) return;

  //   const url = `${window.location.origin}/cast-crew/audition-jobs/${movieId}?role=${audition}`;

  //   if (navigator.share) {
  //     await navigator.share({
  //       title: "Audition Link",
  //       text: "Check out this audition",
  //       url,
  //     });
  //   } else {
  //     await navigator.clipboard.writeText(url);
  //   }
  // }

  return (
    <div className={`${IMdetail ? "w-[3%]" : "flex-1"}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ? (
            trigger
          ) : (
            <Button
              variant="outline"
              size={IMdetail ? "icon" : "sm"}
              className={IMdetail ? "h-9 w-9 rounded-lg border border-slate-200 text-slate-500 bg-white hover:bg-slate-50 flex items-center justify-center" : "w-full h-11 font-semibold"}
            >
              <MoreVertical className={`w-4 h-4 ${!IMdetail ? "mr-1.5" : ""}`} />
              {!IMdetail && "Actions"}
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
            <DropdownMenuItem onClick={() => handleUpdateStatus("Active")} disabled={isPublishing}>
              <Check className="w-4 h-4 mr-2" />
              {isPublishing ? "Publishing..." : "Publish Audition"}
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

          {/* <DropdownMenuItem onClick={() => shareLink()}>
            <Share2 className="w-4 h-4 mr-2" />
            Share Link
          </DropdownMenuItem>

          <DropdownMenuItem>
            <Download className="w-4 h-4 mr-2" />
            Export Applications
          </DropdownMenuItem> */}

          <DropdownMenuItem
            onClick={() => setShowDeleteConfirm(true)}
            disabled={deleteMutation.isPending}
            className="text-red-600 focus:text-red-600 data-disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {deleteMutation.isPending ? "Deleting…" : "Delete"}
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

