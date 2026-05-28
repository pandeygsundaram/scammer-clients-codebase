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
  Download,
  Edit,
  Eye,
  MoreVertical,
  Send,
  Share2,
  Trash2,
} from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

interface QuickActionsProps {
  IMdetail?: boolean;
  audition: string;
  setAuditionTab: any;
  setViewMode: (val: boolean) => void;
  setDeadline: (val: boolean) => void;
  trigger?: React.ReactNode;
}

export default function QuickActions({
  IMdetail,
  setAuditionTab,
  audition,
  setViewMode,
  setDeadline,
  trigger,
}: QuickActionsProps) {
  const queryClient = useQueryClient();
  const { setAuditionMode } = useAuditionStore();
  const movieId = useSelectedMovieId();

  const deleteMutation = useMutation({
    mutationFn: async (auditionId: string) => {
      return apiClient.delete(`/audition-projects/all-auditions/${auditionId}/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
    },
  });

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this audition?"))
      return;

    try {
      await deleteMutation.mutateAsync(audition);
      // Optional: toast.success("Audition deleted");
    } catch (error) {
      console.error("❌ Failed to delete audition", error);
    }
  }

  function handleCreate() {
    setAuditionTab("create");
    setAuditionMode({ id: audition, status: true });
  }

  async function shareLink() {
    if (!movieId || !audition) return;

    const url = `${window.location.origin}/cast-crew/audition-jobs/${movieId}?role=${audition}`;

    if (navigator.share) {
      await navigator.share({
        title: "Audition Link",
        text: "Check out this audition",
        url,
      });
    } else {
      await navigator.clipboard.writeText(url);
      // toast.success("Link copied");
    }
  }

  return (
    <div className={`${IMdetail ? "w-[3%]" : "flex-1"}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          {trigger ? (
            trigger
          ) : (
            <Button
              variant="outline"
              size="sm"
              className={`${!IMdetail && "w-full h-11 font-semibold"}`}
            >
              <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
              {!IMdetail && "Actions"}
            </Button>
          )}
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel className="text-xs">
            Quick Actions
          </DropdownMenuLabel>

          <DropdownMenuItem onClick={() => setViewMode(true)}>
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => handleCreate()}>
            <Edit className="w-4 h-4 mr-2" />
            Edit Audition
          </DropdownMenuItem>

          <DropdownMenuItem>
            <Send className="w-4 h-4 mr-2" />
            Message Applicants
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setDeadline(true)}>
            <Calendar className="w-4 h-4 mr-2" />
            Extend Deadline
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => shareLink()}>
            <Share2 className="w-4 h-4 mr-2" />
            Share Link
          </DropdownMenuItem>

          <DropdownMenuItem>
            <Download className="w-4 h-4 mr-2" />
            Export Applications
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => handleDelete()}
            disabled={deleteMutation.isPending}
            className="text-red-600 focus:text-red-600 data-disabled:opacity-60"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {deleteMutation.isPending ? "Deleting…" : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

