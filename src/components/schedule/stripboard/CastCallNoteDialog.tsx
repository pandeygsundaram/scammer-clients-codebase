"use client";

import { X } from "lucide-react";

interface CastCallNoteDialogProps {
  artist: string;
  character: string;
  note: string;
  onNoteChange: (note: string) => void;
  onClose: () => void;
}

export default function CastCallNoteDialog({
  artist,
  character,
  note,
  onNoteChange,
  onClose,
}: CastCallNoteDialogProps) {
  return (
    <div className="fixed inset-0 z-[75] bg-black/35">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cast-note-title"
        aria-describedby="cast-note-description"
        className="fixed top-[50%] left-[50%] grid w-full translate-x-[-50%] translate-y-[-50%] border border-gray-200 bg-white sm:max-w-lg max-w-sm p-0 gap-0 overflow-hidden rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200"
      >
        <div className="flex flex-col gap-2 text-left px-6 pt-6 pb-0 space-y-0">
          <h2 id="cast-note-title" className="text-base font-black text-gray-900">
            Note — {artist || "New Artist"}
          </h2>
          <p id="cast-note-description" className="text-xs text-gray-500 mt-0.5 font-medium uppercase tracking-wide">
            {character || "Role"}
          </p>
        </div>
        <div className="px-6 py-4">
          <textarea
            placeholder="Add a personal note for this cast member..."
            rows={4}
            value={note}
            onChange={(e) => onNoteChange(e.target.value)}
            className="w-full p-3 text-sm text-gray-800 border border-gray-200 rounded-xl resize-none outline-none focus:border-[#4880FF] transition-colors placeholder:text-gray-400 leading-relaxed"
          />
        </div>
        <div className="px-6 pb-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-gray-900 text-white text-xs font-bold rounded-full hover:bg-gray-700 transition-colors"
          >
            Done
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
      </div>
    </div>
  );
}
