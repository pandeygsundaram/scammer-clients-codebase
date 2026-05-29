"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";

interface BudgetListDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The list's current name — surfaced in the confirm copy. */
  listName: string;
  /**
   * Returns whether the delete succeeded. The dialog closes only on
   * success so backend errors leave the modal open for the user to retry.
   */
  onConfirm: () => Promise<boolean> | boolean;
}

/**
 * Destructive confirmation for removing a Budget List. Matches the
 * widths/spacing of [[BudgetListNameDialog]] so both modals feel like
 * part of the same family. Used from both the sidebar's 3-dots menu and
 * the dashboard cards' kebab menu.
 */
export function BudgetListDeleteDialog({
  open,
  onOpenChange,
  listName,
  onConfirm,
}: BudgetListDeleteDialogProps) {
  const [submitting, setSubmitting] = useState(false);

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const ok = await onConfirm();
      if (ok) onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 rounded-2xl border border-gray-200 shadow-xl sm:max-w-none gap-0"
        style={{ width: 540, maxWidth: "calc(100vw - 2rem)" }}
      >
        {/* Header: red trash icon + title. The default DialogContent close
            button sits at top-4 right-4, so the right padding leaves room. */}
        <div className="flex items-center gap-3 px-8 pt-7 pb-2 pr-12">
          <div className="flex items-center justify-center w-9 h-9 rounded-full bg-red-50">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <DialogTitle className="text-[22px] font-semibold text-gray-900 leading-none">
            Delete Budget List
          </DialogTitle>
        </div>

        {/* Body: explanatory copy referencing the list name so the user
            can sanity-check what's about to be removed. */}
        <div className="px-8 pt-4">
          <DialogDescription className="text-sm text-gray-600 leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-gray-900">
              &ldquo;{listName}&rdquo;
            </span>
            ? This will remove the list and all of its line items, shooting
            days, and resources. This action cannot be undone.
          </DialogDescription>
        </div>

        {/* Actions: Cancel (outline) + Delete (red solid) */}
        <div className="flex items-center gap-4 px-8 pt-8 pb-8">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="flex-1 h-12 rounded-xl border border-gray-200 text-gray-900 font-semibold hover:bg-gray-50 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="flex-[2] h-12 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "Deleting..." : "Delete Budget List"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
