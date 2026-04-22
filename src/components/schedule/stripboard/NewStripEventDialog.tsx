"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { PHASES, PHASE_CATEGORIES } from "@/components/schedule/scheduleConstants";
import type { PhaseKey } from "@/components/schedule/scheduleTypes";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, phase: string, category: string) => void;
}

export default function NewStripEventDialog({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState("New Event");
  const [phase, setPhase] = useState<PhaseKey>("Production");
  const [category, setCategory] = useState(PHASE_CATEGORIES["Production"][0]);

  function handleNext() {
    if (!name.trim()) return;
    onCreate(name.trim(), phase, category);
    onClose();
    setName("New Event");
    setPhase("Production");
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm p-0 rounded-2xl overflow-hidden gap-0">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-5 bg-green-50 border-b border-green-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <h2 className="text-base font-bold text-gray-900">New Event</h2>
            </div>
            <p className="text-xs text-gray-500">Timeline - Main shooting &gt;</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Event Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-800 outline-none focus:border-blue-400 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Phase</label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 bg-gray-200 rounded flex items-center justify-center">
                <svg className="w-3 h-3 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
                  <rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>
                </svg>
              </div>
              <select
                value={phase}
                onChange={(e) => {
                  const p = e.target.value as PhaseKey;
                  setPhase(p);
                  setCategory(PHASE_CATEGORIES[p][0]);
                }}
                className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 text-sm text-gray-700 outline-none focus:border-blue-400 transition bg-white cursor-pointer appearance-none"
              >
                {PHASES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Category <span className="text-gray-400 font-normal">({phase})</span>
            </label>
            <div className="relative">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border-2 border-green-400 rounded-xl pl-10 pr-12 py-3 text-sm text-gray-700 outline-none focus:border-green-500 transition bg-white cursor-pointer appearance-none"
              >
                {PHASE_CATEGORIES[phase].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                {PHASE_CATEGORIES[phase].length}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 pb-6 pt-2">
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">
            Cancel
          </button>
          <button
            onClick={handleNext}
            disabled={!name.trim()}
            className="flex items-center gap-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-200 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition cursor-pointer"
          >
            Next Step &gt;
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
