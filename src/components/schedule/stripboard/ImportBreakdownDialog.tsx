"use client";

import { useState, useEffect } from "react";
import { FileText, Film, MapPin, Users } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  onClose: () => void;
  onImport: () => void;
}

interface Breakdown {
  id: string;
  title: string;
  pages: number;
  scenes: number;
  locations: number;
  cast: number;
}

export default function ImportBreakdownDialog({ open, onClose, onImport }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [breakdowns, setBreakdowns] = useState<Breakdown[]>([]);
  const { fetchBreakdownScenes } = useStripBoardStore();
  const { selectedMovie } = useAuditionStore();

  useEffect(() => {
    if (!open || !selectedMovie?.id) return;
    // List available screenplays for this movie, then enrich with breakdown counts
    apiClient.get(DJANGO_STRIPBOARD.screenplayListing(), { params: { movie: selectedMovie.id } })
      .then((res: any) => {
        const data: any[] = res?.data ?? res?.results ?? (Array.isArray(res) ? res : []);
        setBreakdowns(data.map((b: any) => ({
          id: String(b.id),
          title: b.title ?? b.name ?? "Untitled",
          pages: b.screenplay_pages ?? b.pages ?? 0,
          scenes: b.scene_count ?? b.scenes ?? 0,
          locations: b.location_count ?? b.locations ?? 0,
          cast: b.cast_count ?? b.cast ?? 0,
        })));
      })
      .catch(() => {});
  }, [open, selectedMovie?.id]);

  async function handleGenerate() {
    if (!selected) return;
    // selected is the screenplay ID — fetch its scenes via ?screenplay=
    await fetchBreakdownScenes(selected);
    onClose();
    onImport();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg p-0 rounded-2xl overflow-hidden gap-0">
        {/* Header */}
        <div className="flex items-start justify-between px-8 pt-8 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Import & Sync Breakdown</h2>
              <p className="text-sm text-gray-400 mt-0.5">Select or drop a script to generate your Strip Board</p>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="px-8 pb-6">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Existing Breakdowns</p>
          <div className="space-y-3">
            {breakdowns.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">No breakdowns found for this project.</p>
            )}
            {breakdowns.map((bd) => (
              <div
                key={bd.id}
                onClick={() => setSelected(bd.id)}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                  selected === bd.id ? "border-blue-400 bg-blue-50" : "border-gray-100 hover:border-gray-200"
                }`}
              >
                {/* Radio */}
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition ${selected === bd.id ? "border-blue-500" : "border-gray-300"}`}>
                  {selected === bd.id && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                </div>
                {/* Icon */}
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-gray-400" />
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{bd.title}</p>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <Film className="w-3 h-3" />{bd.pages} pages
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <FileText className="w-3 h-3" />{bd.scenes} scenes
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <MapPin className="w-3 h-3" />{bd.locations} loc.
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-gray-400">
                      <Users className="w-3 h-3" />{bd.cast} cast
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
          <span className="text-sm text-gray-400">{selected ? "1 script selected" : "No script selected"}</span>
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2">
              Cancel
            </button>
            <button
              onClick={handleGenerate}
              disabled={!selected}
              className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              Generate Strip Board
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
