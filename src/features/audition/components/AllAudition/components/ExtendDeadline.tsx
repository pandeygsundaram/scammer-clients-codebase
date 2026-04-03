"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateDeadlineMutation } from "@/features/audition/lib/api/queries";
import { normalizeAuditionDetailToListItem } from "@/features/audition/lib/hooks";

interface ExtendDeadlineProps {
  setDeadline: (val: boolean) => void;
  setauditionsAll: any;
  auditionId?: string;
}

export default function ExtendDeadline({
  setDeadline,
  setauditionsAll,
  auditionId,
}: ExtendDeadlineProps) {
  const [date, setDate] = useState("");
  const { mutateAsync: updateDeadline, isPending: isLoading } = useUpdateDeadlineMutation();

  async function handleUpdate() {
    if (!date) return;

    try {
      const data = await updateDeadline({ auditionId, date });
      console.log("DATA", data);
      function updateAuditionFromDetail(detail: any) {
        const normalized = normalizeAuditionDetailToListItem(detail);
        console.log("Hiii");

        setauditionsAll((prev: any) =>
          prev.map((item: any) =>
            item.id === normalized.id
              ? {
                  ...item, // keep list-only fields
                  ...normalized, // overwrite normalized fields
                }
              : item,
          ),
        );
      }
      updateAuditionFromDetail(data);

      setDeadline(false); // close modal on success
    } catch (error) {
      console.error("❌ Deadline update failed", error);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && setDeadline(false)}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-200">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold text-slate-900">
              Extend Deadline
            </DialogTitle>
            <p className="text-sm text-slate-500 mt-1">
              Choose a new date to keep applications open longer.
            </p>
          </DialogHeader>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="deadline"
              className="text-sm font-medium text-slate-700"
            >
              New deadline
            </Label>

            <Input
              id="deadline"
              type="date"
              value={date}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setDate(e.target.value)}
              className="h-10"
            />

            <p className="text-xs text-slate-500">
              Applicants will be able to apply until this date.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => setDeadline(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>

          <Button
            onClick={handleUpdate}
            disabled={!date || isLoading}
            className="bg-blue-600 hover:bg-blue-700 min-w-[140px]"
          >
            {isLoading ? "Updating…" : "Update Deadline"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
