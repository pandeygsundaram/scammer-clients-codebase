"use client";

import { Lock, Unlock, X } from "lucide-react";

interface LockConfirmModalProps {
  open: boolean;
  /** Current lock state — drives the copy + icon (locking vs unlocking). */
  locked: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/**
 * Lock / unlock confirmation for a document, styled to mirror the Screenwrite
 * lock modal (blue theme, icon, title, description, "Apply Now" button).
 */
export function LockConfirmModal({
  open,
  locked,
  onCancel,
  onConfirm,
}: LockConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />

      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-4 top-4 rounded p-1 text-gray-400 transition-colors hover:text-gray-700"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
            {locked ? (
              <Unlock className="h-7 w-7 text-blue-500" strokeWidth={2} />
            ) : (
              <Lock className="h-7 w-7 text-blue-500" strokeWidth={2} />
            )}
          </div>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">
            {locked ? "Unlock this document?" : "Lock this document?"}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-gray-600">
            {locked
              ? "Unlocking lets you edit this document again."
              : "Locking makes this document read-only so it can't be edited by accident. You can unlock it again anytime."}
          </p>
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-gray-200 px-8 py-3.5 text-base font-semibold text-gray-900 transition-colors hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-2xl bg-blue-500 px-10 py-3.5 text-base font-semibold text-white transition-colors hover:bg-blue-600"
          >
            {locked ? "Unlock" : "Lock"}
          </button>
        </div>
      </div>
    </div>
  );
}
