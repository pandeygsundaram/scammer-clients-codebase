"use client";

import { Trash2, X } from "lucide-react";

interface DeleteConfirmationDialogProps {
  open: boolean;
  title: string;
  itemLabel: string;
  confirmLabel: string;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}

export default function DeleteConfirmationDialog({
  open,
  title,
  itemLabel,
  confirmLabel,
  deleting = false,
  onCancel,
  onConfirm,
}: DeleteConfirmationDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/35 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirmation-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) {
          onCancel();
        }
      }}
    >
      <div className="relative w-full max-w-[430px] rounded-[12px] border border-[#E5E7EB] bg-white px-5 py-5 shadow-[0_18px_45px_rgba(15,23,42,0.24)] sm:px-6 sm:py-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={deleting}
          className="absolute right-4 top-4 flex h-7 w-7 items-center justify-center rounded-full text-[#6B7280] transition hover:bg-gray-100 hover:text-[#111827] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Close confirmation"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-start gap-4 pr-7">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#FECACA] bg-[#FFF1F2]">
            <X className="h-4 w-4 text-[#FF4D5E]" strokeWidth={2.4} />
          </div>

          <div className="min-w-0 flex-1">
            <h2
              id="delete-confirmation-title"
              className="text-[20px] font-black leading-7 text-[#111111]"
            >
              {title}
            </h2>

            <p className="mt-2 text-[13px] font-medium leading-5 text-[#6B7280]">
              Are you sure you want to delete this{" "}
              <strong className="font-black text-[#111827]">{itemLabel}</strong>?
              <br />
              This action cannot be undone.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="h-10 rounded-[12px] border border-[#D1D5DB] bg-white px-5 text-[13px] font-bold text-[#111827] shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>

          <button
            type="button"
            onClick={() => void onConfirm()}
            disabled={deleting}
            className="flex h-10 items-center justify-center gap-2 rounded-[12px] bg-[#FF8E98] px-5 text-[13px] font-bold text-white shadow-[0_5px_12px_rgba(255,142,152,0.28)] transition hover:bg-[#FF7B88] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {deleting ? "Deleting..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}