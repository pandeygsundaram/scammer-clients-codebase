"use client";

import { X, RefreshCw } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onClose: () => void;
  onSync: () => void;
}

const OLD_SCENES = [
  { num: 1, slug: "INT. Jack's House / Kitchen — Morning", pages: "2/8", changed: false, removed: false },
  { num: 2, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false },
  { num: 3, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false },
  { num: 4, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: true,  removed: false },
  { num: 5, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false },
  { num: 6, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false },
  { num: 7, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: true  },
  { num: 8, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false },
];

const NEW_SCENES = [
  { num: 1, slug: "INT. Jack's House / Kitchen — Morning", pages: "2/8", isNew: false, changed: false },
  { num: 2, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false },
  { num: 3, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false },
  { num: 4, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: true  },
  { num: 5, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false },
  { num: 6, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false },
  { num: 7, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: true,  changed: false },
  { num: 8, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false },
];

export default function SyncScriptDialog({ open, onClose, onSync }: Props) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl p-0 rounded-2xl overflow-hidden gap-0">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <RefreshCw className="w-5 h-5 text-blue-500" />
            <h2 className="text-base font-bold text-gray-900">Re-Sync Script</h2>
            <span className="flex items-center gap-1.5 bg-orange-100 text-orange-600 text-xs font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              Scene Changed · 1
            </span>
            <span className="flex items-center gap-1.5 bg-red-100 text-red-600 text-xs font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              Scene Removed · 2
            </span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Two column diff */}
        <div className="flex" style={{ maxHeight: 420 }}>
          {/* Current Script */}
          <div className="flex-1 border-r border-gray-100 overflow-y-auto">
            <div className="sticky top-0 bg-gray-50 border-b border-gray-100 px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase">V1 Current Script</span>
              <span className="text-xs text-gray-400">8 scenes</span>
            </div>
            <div className="divide-y divide-gray-50">
              {OLD_SCENES.map((s) => (
                <div
                  key={s.num}
                  className={`flex items-center gap-3 px-4 py-2.5 ${
                    s.removed ? "bg-red-50 opacity-60 line-through" :
                    s.changed ? "bg-orange-50" : ""
                  }`}
                >
                  <span className="text-xs font-bold text-gray-400 w-4">{s.num}</span>
                  <span className="text-xs text-gray-700 flex-1 truncate">{s.slug}</span>
                  <span className="text-[10px] text-gray-400">{s.pages}</span>
                </div>
              ))}
            </div>
          </div>

          {/* New Script */}
          <div className="flex-1 overflow-y-auto">
            <div className="sticky top-0 bg-blue-50 border-b border-gray-100 px-4 py-2 flex items-center justify-between">
              <span className="text-xs font-bold text-blue-500 uppercase">V2 New Script</span>
              <span className="text-xs text-gray-400">8 scenes</span>
            </div>
            <div className="divide-y divide-gray-50">
              {NEW_SCENES.map((s) => (
                <div
                  key={s.num}
                  className={`flex items-center gap-3 px-4 py-2.5 ${
                    s.isNew ? "bg-green-50" :
                    s.changed ? "bg-orange-50" : ""
                  }`}
                >
                  <span className="text-xs font-bold text-gray-400 w-4">{s.num}</span>
                  <span className="text-xs text-gray-700 flex-1 truncate">{s.slug}</span>
                  <span className="text-[10px] text-gray-400">{s.pages}</span>
                  {s.isNew && (
                    <span className="text-[10px] font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded">NEW</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50">
          <p className="text-xs text-gray-400">Syncing will update your Strip Board with the changes shown above.</p>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">Cancel</button>
            <button
              onClick={() => { onSync(); onClose(); }}
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Sync Script
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
