"use client";

import { useEffect, useState } from "react";
import { X, FileText, Folder } from "lucide-react";

interface CreateDocModalProps {
  open: boolean;
  /** Icon + accent — documents vs folders. */
  variant?: "doc" | "folder";
  title?: string;
  label?: string;
  placeholder?: string;
  confirmLabel?: string;
  busy?: boolean;
  initialValue?: string;
  onCancel: () => void;
  onConfirm: (name: string) => void;
}

/**
 * "Name your …" dialog used for creating documents and folders, and for
 * renaming either. Styled to match the Create Screenplay modal in
 * `ScriptIntro.tsx` (underline input, close button, Cancel + primary footer).
 */
export function CreateDocModal({
  open,
  variant = "doc",
  title = "Name your docs",
  label = "Document name",
  placeholder = "Give a nice name to your document",
  confirmLabel = "Create Document",
  busy,
  initialValue = "",
  onCancel,
  onConfirm,
}: CreateDocModalProps) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    if (open) setValue(initialValue);
  }, [open, initialValue]);

  if (!open) return null;

  const Icon = variant === "folder" ? Folder : FileText;

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed) onConfirm(trimmed);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />

      <div className="relative w-full max-w-md rounded-2xl bg-white shadow-2xl">
        {/* Close */}
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close"
          className="absolute right-4 top-4 rounded p-1 text-zinc-400 transition-colors hover:text-zinc-700"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="px-6 pb-5 pt-6">
          {/* Header */}
          <h2 className="flex items-center gap-2.5 text-xl font-bold text-zinc-900">
            <Icon className="h-5 w-5 text-zinc-900" />
            {title}
          </h2>

          {/* Name */}
          <div className="mt-6">
            <label
              htmlFor="docs-modal-name"
              className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-zinc-500"
            >
              {label}
            </label>
            <input
              id="docs-modal-name"
              autoFocus
              value={value}
              placeholder={placeholder}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
                if (e.key === "Escape") onCancel();
              }}
              className="w-full border-0 border-b border-zinc-200 px-0 py-2 text-[20px] font-semibold text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>

        {/* Footer */}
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
            disabled={busy || !value.trim()}
            onClick={submit}
            className="h-11 flex-[1.6] rounded-xl bg-[#3B82F6] font-semibold text-white transition-colors hover:bg-[#2563EB] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? "Please wait…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
