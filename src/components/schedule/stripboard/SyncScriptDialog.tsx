"use client";

import { RefreshCw, X, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onClose: () => void;
  onSync: () => void;
}

const OLD_SCENES = [
  { num: 1, slug: "INT. Jack's House / Kitchen — Morning", pages: "2/8", changed: false, removed: false, expanded: true },
  { num: 2, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false, expanded: false },
  { num: 3, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false, expanded: false },
  { num: 4, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: true,  expanded: false },
  { num: 5, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false, expanded: false },
  { num: 6, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: true,  expanded: false },
  { num: 7, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: true,  expanded: false },
  { num: 8, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", changed: false, removed: false, expanded: false },
];

const NEW_SCENES = [
  { num: 1, slug: "INT. Jack's House / Kitchen — Morning", pages: "2/8", isNew: false, changed: true,  expanded: true, diffLines: ["ADJAKALSDJS SAM", "HOW ARE YOU", "im good how are you", "ASCASCASCASC", "SASAS", "sasas", "SASASAS", "sdfsdfsdfls", "sasa", "saascasc", "fsdfsdfascascasc"] },
  { num: 2, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, expanded: false },
  { num: 3, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, expanded: false },
  { num: 4, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, removed: true, expanded: false },
  { num: 5, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, expanded: false },
  { num: 6, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, removed: true, expanded: false },
  { num: 7, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: true,  changed: false, expanded: false },
  { num: 8, slug: "INT. Jack's House / Kitchen — Morning", pages: "1/8", isNew: false, changed: false, expanded: false },
];

/* ── Top dot strip: LEFT aligned with brighter blue bg ── */
function TopDotStrip() {
  return (
    <div className="bg-blue-100/70 py-2 px-6">
      <div className="flex items-center gap-2.5">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="w-2 h-2 rounded-full bg-blue-200" />
        ))}
      </div>
    </div>
  );
}

/* ── Bottom dot strip: RIGHT aligned with brighter blue bg ── */
function BottomDotStrip() {
  return (
    <div className="bg-blue-100/70 py-2 px-6">
      <div className="flex items-center justify-end gap-2.5">
        {Array.from({ length: 20 }).map((_, i) => (
          <div key={i} className="w-2 h-2 rounded-full bg-blue-200" />
        ))}
      </div>
    </div>
  );
}

export default function SyncScriptDialog({ open, onClose, onSync }: Props) {
  const changedCount = NEW_SCENES.filter(s => s.changed).length;
  const removedCount = OLD_SCENES.filter(s => s.removed).length;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[85vw] max-w-5xl sm:max-w-5xl p-0 rounded-2xl overflow-hidden gap-0 [&>button]:hidden">
        <DialogTitle className="sr-only">Re-Sync Script</DialogTitle>

        {/* Top blue dot decoration — LEFT aligned */}
        <TopDotStrip />

        {/* ═══════════════════════════════════════════
            HEADER
           ═══════════════════════════════════════════ */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-blue-500" />
            </div>
            <h2 className="text-[15px] font-bold text-gray-900">Re-Sync Script</h2>

            <span className="flex items-center gap-1.5 bg-blue-100 text-blue-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              Scene Changed · {changedCount}
            </span>

            <span className="flex items-center gap-1.5 bg-red-50 text-red-500 text-[11px] font-semibold px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              Scene Removed · {removedCount}
            </span>
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* ═══════════════════════════════════════════
            TWO COLUMN DIFF
           ═══════════════════════════════════════════ */}
        <div className="flex" style={{ maxHeight: 420 }}>
          {/* ── V1 Current Script ── */}
          <div className="flex-1 border-r border-gray-100 overflow-y-auto">
            <div className="sticky top-0 bg-[#F9FAFB] border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white bg-gray-400 px-1.5 py-0.5 rounded">V1</span>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Current Script</span>
              </div>
              <span className="text-xs text-gray-400">{OLD_SCENES.length} scenes</span>
            </div>
            <div className="divide-y divide-gray-100">
              {OLD_SCENES.map((s) => (
                <div
                  key={s.num}
                  className={`${
                    s.removed ? "bg-red-50/30" : 
                    s.changed ? "bg-orange-50/30" : ""
                  }`}
                >
                  <div className="flex items-start gap-2 px-4 py-2">
                    <div className="flex items-center gap-1 mt-0.5">
                      {s.expanded ? (
                        <ChevronDown className="w-3 h-3 text-gray-400" />
                      ) : (
                        <div className="w-3 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-gray-300" />
                        </div>
                      )}
                      <span className={`text-xs font-bold w-4 ${s.removed ? "text-red-400" : "text-gray-400"}`}>
                        {s.num}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className={`text-xs block truncate ${s.removed ? "text-red-400 line-through" : "text-gray-700"}`}>
                        {s.slug}
                      </span>
                    </div>
                    <span className={`text-[10px] ${s.removed ? "text-red-400" : "text-gray-400"}`}>
                      {s.pages}
                    </span>
                  </div>
                  {s.expanded && s.changed && (
                    <div className="px-4 pb-2.5 pl-10 space-y-0.5">
                      <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">ADJKALSDJS SAM</p>
                      <p className="text-[11px] text-gray-400">HOW ARE YOU</p>
                      <p className="text-[11px] text-gray-400">im good how are you</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ── V2 New Script ── */}
          <div className="flex-1 overflow-y-auto">
            <div className="sticky top-0 bg-blue-100/60 backdrop-blur-sm border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white bg-blue-500 px-1.5 py-0.5 rounded">V2</span>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">New Script</span>
              </div>
              <span className="text-xs text-gray-400">{NEW_SCENES.length} scenes</span>
            </div>
            <div className="divide-y divide-gray-100">
              {NEW_SCENES.map((s) => (
                <div
                  key={s.num}
                  className={`${
                    s.changed ? "bg-blue-100/30" : 
                    s.isNew ? "bg-green-50/20" : 
                    s.removed ? "bg-red-50/20" : ""
                  }`}
                >
                  <div className="flex items-start gap-2 px-4 py-2">
                    <div className="flex items-center gap-1 mt-0.5">
                      {s.expanded ? (
                        <ChevronDown className="w-3 h-3 text-gray-400" />
                      ) : (
                        <div className="w-3 flex items-center justify-center">
                          <div className="w-1 h-1 rounded-full bg-gray-300" />
                        </div>
                      )}
                      <span className={`text-xs font-bold w-4 ${s.changed ? "text-blue-500" : s.removed ? "text-red-400" : "text-gray-400"}`}>
                        {s.num}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs block truncate flex-1 ${s.changed ? "text-blue-600 font-semibold" : s.removed ? "text-red-400 line-through" : "text-gray-700"}`}>
                          {s.slug}
                        </span>
                        {s.isNew && (
                          <span className="text-[10px] font-bold text-green-600 bg-green-100 px-1.5 py-0.5 rounded flex-shrink-0">
                            NEW
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`text-[10px] ${s.removed ? "text-red-400 line-through" : "text-gray-400"}`}>
                      {s.pages}
                    </span>
                  </div>
                  {s.expanded && s.changed && s.diffLines && (
                    <div className="px-4 pb-2.5 pl-10 space-y-1">
                      <p className="text-[11px] text-gray-500 font-medium">ASCASCASCASC</p>
                      <p className="text-[11px] text-gray-400">SASAS</p>
                      <p className="text-[11px] text-gray-400">sasas</p>
                      <div className="space-y-1 mt-1">
                        {s.diffLines.slice(6).map((line, i) => (
                          <div key={i} className="bg-blue-200 text-blue-800 text-[11px] px-2 py-1 rounded font-medium">
                            {line}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════
            BOTTOM DOT STRIP — above footer
           ═══════════════════════════════════════════ */}
        <BottomDotStrip />

        {/* ═══════════════════════════════════════════
            FOOTER
           ═══════════════════════════════════════════ */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-[#F9FAFB]">
          <p className="text-xs text-gray-400">
            Syncing will update your Strip Board with the changes shown above.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2"
            >
              Cancel
            </button>
            <button
              onClick={() => { onSync(); onClose(); }}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-sm"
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