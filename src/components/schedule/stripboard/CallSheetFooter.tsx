"use client";

import { CheckCircle2 } from "lucide-react";

interface CallSheetFooterProps {
  canPublish: boolean;
  publishing: boolean;
  onClose: () => void;
  onPublish: () => void;
}

export default function CallSheetFooter({ canPublish, publishing, onClose, onPublish }: CallSheetFooterProps) {
  return (
    <div className="mt-auto gap-2 p-4 px-6 py-4 border-t border-gray-200 bg-white shrink-0 flex flex-row justify-between items-center w-full">
      <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer transition">Cancel</button>
      {!canPublish && (
        <p className="text-xs text-amber-500 font-medium">Add at least one cast or crew member to publish</p>
      )}
      <button
        onClick={onPublish}
        disabled={publishing || !canPublish}
        className="bg-[#4880FF] hover:bg-[#3a6ce0] disabled:opacity-50 text-white px-6 py-2 rounded font-bold text-sm shadow-sm flex items-center gap-2 transition cursor-pointer"
      >
        {publishing ? (
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Publishing...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Publish Call Sheet
          </span>
        )}
      </button>
    </div>
  );
}
