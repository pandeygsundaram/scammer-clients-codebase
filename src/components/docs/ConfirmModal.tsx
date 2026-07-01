"use client";

import { X, AlertTriangle } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Destructive-action confirmation, styled to match the Create Screenplay /
 * docs modals. Replaces native `window.confirm` for deletes.
 */
export function ConfirmModal({
  open,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Delete",
  busy,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />

      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-4 top-4 rounded p-1 text-zinc-400 transition-colors hover:text-zinc-700"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pb-5 pt-6">
          <h2 className="flex items-center gap-2.5 text-lg font-semibold text-zinc-800">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-50">
              <AlertTriangle className="h-5 w-5 text-red-500" />
            </span>
            {title}
          </h2>
          <p className="mt-3.5 text-sm leading-relaxed text-zinc-500">{message}</p>
        </div>

        <div className="flex items-center gap-3 border-t border-zinc-100 px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="h-11 flex-1 rounded-xl border border-zinc-200 font-semibold text-zinc-900 transition-colors hover:bg-zinc-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="h-11 flex-[1.6] rounded-xl bg-red-500 font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
