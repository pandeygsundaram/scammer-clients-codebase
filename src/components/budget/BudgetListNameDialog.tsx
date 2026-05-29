"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type Mode = "create" | "edit";

interface BudgetListNameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: Mode;
  /** Pre-fills the input in edit mode; ignored in create mode. */
  initialName?: string;
  /**
   * Returns whether the save succeeded. The dialog closes only on success
   * so backend errors leave the input intact for the user to retry.
   */
  onSubmit: (name: string) => Promise<boolean> | boolean;
}

/**
 * The "shapes" icon shown in the header — three overlapping geometric
 * primitives (triangle / circle / square) that match the reference design.
 * Kept inline so the dialog stays self-contained.
 */
function ShapesIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* Triangle (top-right) */}
      <path d="M15.5 3.5l3 5h-6z" />
      {/* Circle (top-left) */}
      <circle cx="7" cy="7" r="3.5" />
      {/* Square (bottom) */}
      <rect x="9" y="13" width="7" height="7" rx="0.5" />
    </svg>
  );
}

export function BudgetListNameDialog({
  open,
  onOpenChange,
  mode,
  initialName = "",
  onSubmit,
}: BudgetListNameDialogProps) {
  const [name, setName] = useState(initialName);
  const [submitting, setSubmitting] = useState(false);

  // Reset the input each time the dialog (re)opens. In edit mode this picks
  // up the current list name; in create mode it clears any stale input.
  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const title = mode === "create" ? "Create Budget List" : "Edit Budget List";
  const cta = mode === "create" ? "Save Budget List" : "Update Budget List";

  async function handleSubmit() {
    const trimmed = name.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      const ok = await onSubmit(trimmed);
      if (ok) onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* 540px fixed width per the design spec. The default close button
          from DialogContent is already positioned at top-4 right-4 — we
          rely on it instead of rolling our own. */}
      <DialogContent
        className="p-0 rounded-2xl border border-gray-200 shadow-xl sm:max-w-none gap-0"
        style={{ width: 540, maxWidth: "calc(100vw - 2rem)" }}
      >
        {/* Header: shapes icon + title */}
        <div className="flex items-center gap-3 px-8 pt-7 pb-2 pr-12">
          <ShapesIcon className="w-6 h-6 text-gray-900" />
          <DialogTitle className="text-[22px] font-semibold text-gray-900 leading-none">
            {title}
          </DialogTitle>
        </div>
        <DialogDescription className="sr-only">
          {mode === "create"
            ? "Enter a name for the new budget list."
            : "Rename this budget list."}
        </DialogDescription>

        {/* Label + underlined input */}
        <div className="px-8 pt-4">
          <p className="text-[11px] font-semibold text-gray-700 uppercase tracking-[0.08em] mb-3">
            Name your budget list
          </p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="e.g., Std Budget, Budget List 1"
            autoFocus
            className="w-full border-0 border-b border-gray-200 focus:border-blue-500 focus:outline-none focus:ring-0 px-1 py-2 text-base text-gray-900 placeholder:text-gray-300 bg-transparent transition"
          />
        </div>

        {/* Actions: Cancel (outline) + Save (blue solid) */}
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
            onClick={handleSubmit}
            disabled={submitting || !name.trim()}
            className="flex-[2] h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "Saving..." : cta}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
