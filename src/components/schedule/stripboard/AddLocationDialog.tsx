"use client";

import { Check, X } from "lucide-react";

export type LocationDraft = {
  name: string;
  area: string;
  city: string;
  state: string;
  link: string;
};

interface AddLocationDialogProps {
  draft: LocationDraft;
  onDraftChange: (draft: LocationDraft) => void;
  onClose: () => void;
  onSave: () => void;
}

export default function AddLocationDialog({ draft, onDraftChange, onClose, onSave }: AddLocationDialogProps) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/35 px-4">
      <div className="relative bg-white rounded-[24px] shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white">
          <h3 className="text-lg font-black uppercase tracking-[0.1em] text-gray-900">Add New Location</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-full transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8">
          <div className="mt-1 bg-white space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Location Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Film City"
                  value={draft.name}
                  onChange={(e) => onDraftChange({ ...draft, name: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Area / Locality</label>
                <input
                  type="text"
                  placeholder="e.g. Goregaon East"
                  value={draft.area}
                  onChange={(e) => onDraftChange({ ...draft, area: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">City</label>
                <input
                  type="text"
                  placeholder="e.g. Mumbai"
                  value={draft.city}
                  onChange={(e) => onDraftChange({ ...draft, city: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">State</label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtra"
                  value={draft.state}
                  onChange={(e) => onDraftChange({ ...draft, state: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all"
                />
              </div>
              <div className="col-span-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">Address Link</label>
                <input
                  type="text"
                  placeholder="Paste Google Maps link here..."
                  value={draft.link}
                  onChange={(e) => onDraftChange({ ...draft, link: e.target.value })}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 bg-gray-50/50 transition-all font-mono"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-lg px-4 py-2.5 transition-colors"
              >
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
              <button
                type="button"
                disabled={!draft.name.trim()}
                onClick={onSave}
                className="flex items-center gap-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-6 py-2.5 shadow-md shadow-blue-100 transition-colors"
              >
                <Check className="w-3.5 h-3.5" /> Save Location
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
