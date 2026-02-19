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
import React from "react";
import { useDeleteAuditionMutation } from "@/components/auditions/api/auditionApi";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import { routerServerGlobal } from "next/dist/server/lib/router-utils/router-server-context";
import { useRouter } from "next/navigation";
import { setAuditionMode } from "@/components/auditions/redux/auditionSlice";

interface QuickActionsProps {
  IMdetail?: boolean;
  audition: string;
  setAuditionTab: any;
  setViewMode: (val: boolean) => void;
  setDeadline: (val: boolean) => void;
}

export default function QuickActions({
  IMdetail,
  setAuditionTab,
  audition,
  setViewMode,
  setDeadline,
}: QuickActionsProps) {
  const [deleteAudition, { isLoading: isDeleting }] =
    useDeleteAuditionMutation();

  const dispatch = useAppDispatch();
  const { selectedMovie } = useAppSelector((state) => state.audition);

  async function handleDelete() {
    // const confirmed = window.confirm(
    //   "Are you sure you want to delete this audition? This action cannot be undone.",
    // );

    // if (!confirmed) return;

    try {
      await deleteAudition({ auditionId: audition }).unwrap();
      // Optional: toast.success("Audition deleted");
    } catch (error) {
      console.error("❌ Failed to delete audition", error);
      // Optional: toast.error("Failed to delete audition");
    }
  }

  function handleCreate() {
    console.log("create-create");
    setAuditionTab("create");
    dispatch(setAuditionMode({ id: audition, status: true }));
  }

  async function shareLink() {
    if (!selectedMovie?.id || !audition) return;

    const url = `${window.location.origin}/cast-crew/audition-jobs/${selectedMovie.id}?role=${audition}`;

    if (navigator.share) {
      await navigator.share({
        title: "Audition Link",
        text: "Check out this audition",
        url,
      });

      console.log("URL", url);
    } else {
      await navigator.clipboard.writeText(url);
      // toast.success("Link copied");
    }
  }

  return (
    <div className={`${IMdetail ? "w-[3%]" : "w-full"}`}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={`${!IMdetail && "w-full"}`}
          >
            <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
            {!IMdetail && "Actions"}
          </Button>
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

          {/* Delete */}
          <DropdownMenuItem
            onClick={() => handleDelete()}
            disabled={isDeleting}
            className="text-red-600 focus:text-red-600 data-[disabled]:opacity-60"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            {isDeleting ? "Deleting…" : "Delete"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
