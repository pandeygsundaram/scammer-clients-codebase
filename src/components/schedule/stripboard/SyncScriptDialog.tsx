"use client";

import { useState, useEffect } from "react";
import { RefreshCw, X, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useStripBoardStore, type BreakdownScene } from "@/store/useStripBoardStore";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  onClose: () => void;
  onSync: () => void;
}

/* ── Top dot strip ── */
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

/* ── Bottom dot strip ── */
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
  const { breakdownScenes, screenplays, stripboardMasters, activeStripboardId, fetchBreakdownScenes } = useStripBoardStore();

  // Build full current scene list: left-panel scenes + any placed on days (union by scene_number)
  const activeBoard = stripboardMasters.find((m) => m.id === activeStripboardId);
  const placedScenes: BreakdownScene[] = (activeBoard?.stripboard ?? [])
    .flatMap((day) => day.scenes.map((p) => p.breakdown).filter(Boolean) as BreakdownScene[]);
  const allCurrentScenes: BreakdownScene[] = [...breakdownScenes];
  const seenNums = new Set(breakdownScenes.map((s) => s.scene_number));
  placedScenes.forEach((s) => { if (!seenNums.has(s.scene_number)) allCurrentScenes.push(s); });
  allCurrentScenes.sort((a, b) => a.scene_number - b.scene_number);

  const [freshScenes, setFreshScenes] = useState<BreakdownScene[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [expandedOld, setExpandedOld] = useState<Set<number>>(new Set());
  const [expandedNew, setExpandedNew] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!open) return;
    setFreshScenes([]);
    setExpandedOld(new Set());
    setExpandedNew(new Set());
    const screenplay = screenplays[0];
    if (!screenplay) return;
    setLoading(true);
    apiClient.get(DJANGO_STRIPBOARD.breakdownListing(), {
      params: { screenplay: screenplay.id },
    }).then((res: any) => {
      const data: any[] = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.results)
          ? res.data.results
          : [];
      const parsed: BreakdownScene[] = data.map((s: any) => ({
        id: String(s.id),
        scene_number: s.scene_number ?? 0,
        scene_label: s.scene_label ?? "",
        description: s.description ?? "",
        pages: s.pages ?? "",
        shoot_location: s.shoot_location ?? null,
        notes: s.notes ?? null,
        is_present: s.is_present ?? false,
      }));
      setFreshScenes(parsed);
      // Auto-expand first changed scene in each column
      // Use a snapshot of the merged current scenes (breakdownScenes + placed) at fetch time
      const allCurrent = useStripBoardStore.getState().breakdownScenes;
      const currentMap = new Map(allCurrent.map((s) => [s.scene_number, s]));
      const firstChanged = parsed.find((s) => {
        const cur = currentMap.get(s.scene_number);
        return cur && cur.scene_label !== s.scene_label;
      });
      if (firstChanged) {
        setExpandedNew(new Set([firstChanged.scene_number]));
        setExpandedOld(new Set([firstChanged.scene_number]));
      }
    }).catch(() => {}).finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Build diff maps — V1 is the full current set (left panel + placed on days)
  const currentMap = new Map(allCurrentScenes.map((s) => [s.scene_number, s]));
  const freshMap   = new Map(freshScenes.map((s) => [s.scene_number, s]));

  const changedCount = freshScenes.filter((s) => {
    const cur = currentMap.get(s.scene_number);
    return cur && cur.scene_label !== s.scene_label;
  }).length;
  const newCount     = freshScenes.filter((s) => !currentMap.has(s.scene_number)).length;
  const removedCount = allCurrentScenes.filter((s) => !freshMap.has(s.scene_number)).length;
  const hasChanges   = changedCount + newCount + removedCount > 0;

  async function handleSync() {
    const screenplay = screenplays[0];
    if (!screenplay) return;
    const activeBoard = stripboardMasters.find((m) => m.id === activeStripboardId);
    setSyncing(true);
    await fetchBreakdownScenes(screenplay.id, activeBoard?.id);
    setSyncing(false);
    onSync();
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-[85vw] max-w-5xl sm:max-w-5xl p-0 rounded-2xl overflow-hidden gap-0 [&>button]:hidden">
        <DialogTitle className="sr-only">Re-Sync Script</DialogTitle>

        <TopDotStrip />

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
              <RefreshCw className={`w-4 h-4 text-blue-500 ${loading ? "animate-spin" : ""}`} />
            </div>
            <h2 className="text-[15px] font-bold text-gray-900">Re-Sync Script</h2>

            {!loading && changedCount > 0 && (
              <span className="flex items-center gap-1.5 bg-blue-100 text-blue-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                Scene Changed · {changedCount}
              </span>
            )}
            {!loading && removedCount > 0 && (
              <span className="flex items-center gap-1.5 bg-red-50 text-red-500 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                Scene Removed · {removedCount}
              </span>
            )}
            {!loading && newCount > 0 && (
              <span className="flex items-center gap-1.5 bg-green-50 text-green-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Scene Added · {newCount}
              </span>
            )}
            {!loading && !hasChanges && freshScenes.length > 0 && (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-400">
                No changes detected
              </span>
            )}
          </div>

          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full hover:bg-gray-100 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>

        {/* ── Two-column diff ── */}
        <div className="flex" style={{ maxHeight: 420 }}>

          {/* V1 — Current Script */}
          <div className="flex-1 border-r border-gray-100 overflow-y-auto">
            <div className="sticky top-0 bg-[#F9FAFB] border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white bg-gray-400 px-1.5 py-0.5 rounded">V1</span>
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Current Script</span>
              </div>
              <span className="text-xs text-gray-400">{allCurrentScenes.length} scenes</span>
            </div>

            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="flex items-center justify-center py-10 text-xs text-gray-400">Loading…</div>
              ) : allCurrentScenes.length === 0 ? (
                <div className="flex items-center justify-center py-10 text-xs text-gray-400">No scenes loaded</div>
              ) : allCurrentScenes.map((s) => {
                const fresh   = freshMap.get(s.scene_number);
                const removed = !fresh;
                const changed = !!fresh && fresh.scene_label !== s.scene_label;
                const expanded = expandedOld.has(s.scene_number);
                return (
                  <div key={s.id} className={removed ? "bg-red-50/30" : changed ? "bg-orange-50/30" : ""}>
                    <div className="flex items-start gap-2 px-4 py-2">
                      <div className="flex items-center gap-1 mt-0.5">
                        {changed ? (
                          <button
                            onClick={() => setExpandedOld((prev) => {
                              const next = new Set(prev);
                              next.has(s.scene_number) ? next.delete(s.scene_number) : next.add(s.scene_number);
                              return next;
                            })}
                            className="cursor-pointer"
                          >
                            {expanded
                              ? <ChevronDown className="w-3 h-3 text-gray-400" />
                              : <div className="w-3 flex items-center justify-center"><div className="w-1 h-1 rounded-full bg-gray-300" /></div>
                            }
                          </button>
                        ) : (
                          <div className="w-3 flex items-center justify-center">
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                          </div>
                        )}
                        <span className={`text-xs font-bold w-4 ${removed ? "text-red-400" : "text-gray-400"}`}>
                          {s.scene_number}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className={`text-xs block truncate ${removed ? "text-red-400 line-through" : "text-gray-700"}`}>
                          {s.scene_label}
                        </span>
                      </div>
                      <span className={`text-[10px] ${removed ? "text-red-400" : "text-gray-400"}`}>
                        {s.pages}
                      </span>
                    </div>
                    {expanded && changed && s.description && (
                      <div className="px-4 pb-2.5 pl-10 space-y-0.5">
                        <p className="text-[11px] text-gray-500 font-medium uppercase tracking-wide">{s.scene_label}</p>
                        {s.description.split(/\n|\./).filter(Boolean).slice(0, 3).map((line, i) => (
                          <p key={i} className="text-[11px] text-gray-400">{line.trim()}</p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* V2 — New Script */}
          <div className="flex-1 overflow-y-auto">
            <div className="sticky top-0 bg-blue-100/60 backdrop-blur-sm border-b border-gray-100 px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white bg-blue-500 px-1.5 py-0.5 rounded">V2</span>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">New Script</span>
              </div>
              <span className="text-xs text-gray-400">{freshScenes.length} scenes</span>
            </div>

            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="flex items-center justify-center py-10 text-xs text-gray-400">Fetching latest…</div>
              ) : freshScenes.length === 0 ? (
                <div className="flex items-center justify-center py-10 text-xs text-gray-400">No scenes found</div>
              ) : freshScenes.map((s) => {
                const current = currentMap.get(s.scene_number);
                const isNew     = !current;
                const changed   = !!current && current.scene_label !== s.scene_label;
                const expanded  = expandedNew.has(s.scene_number);
                return (
                  <div key={s.id} className={changed ? "bg-blue-100/30" : isNew ? "bg-green-50/20" : ""}>
                    <div className="flex items-start gap-2 px-4 py-2">
                      <div className="flex items-center gap-1 mt-0.5">
                        {changed ? (
                          <button
                            onClick={() => setExpandedNew((prev) => {
                              const next = new Set(prev);
                              next.has(s.scene_number) ? next.delete(s.scene_number) : next.add(s.scene_number);
                              return next;
                            })}
                            className="cursor-pointer"
                          >
                            {expanded
                              ? <ChevronDown className="w-3 h-3 text-gray-400" />
                              : <div className="w-3 flex items-center justify-center"><div className="w-1 h-1 rounded-full bg-gray-300" /></div>
                            }
                          </button>
                        ) : (
                          <div className="w-3 flex items-center justify-center">
                            <div className="w-1 h-1 rounded-full bg-gray-300" />
                          </div>
                        )}
                        <span className={`text-xs font-bold w-4 ${changed ? "text-blue-500" : isNew ? "text-green-600" : "text-gray-400"}`}>
                          {s.scene_number}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs block truncate flex-1 ${changed ? "text-blue-600 font-semibold" : isNew ? "text-green-700 font-semibold" : "text-gray-700"}`}>
                            {s.scene_label}
                          </span>
                          {isNew && (
                            <span className="text-[10px] font-bold text-green-600 bg-green-100 px-1.5 py-0.5 rounded flex-shrink-0">
                              NEW
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={`text-[10px] ${isNew ? "text-green-500" : "text-gray-400"}`}>
                        {s.pages}
                      </span>
                    </div>
                    {expanded && changed && s.description && (
                      <div className="px-4 pb-2.5 pl-10 space-y-1">
                        <p className="text-[11px] text-gray-500 font-medium">{s.scene_label}</p>
                        {s.description.split(/\n|\./).filter(Boolean).slice(0, 3).map((line, i) => (
                          <div key={i} className="bg-blue-200 text-blue-800 text-[11px] px-2 py-1 rounded font-medium">
                            {line.trim()}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <BottomDotStrip />

        {/* ── Footer ── */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-gray-100 bg-[#F9FAFB]">
          <p className="text-xs text-gray-400">
            {hasChanges
              ? "Syncing will update your Strip Board with the changes shown above."
              : freshScenes.length > 0
                ? "Your script is already up to date — no changes to sync."
                : "Syncing will update your Strip Board with the changes shown above."}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition px-4 py-2"
            >
              Cancel
            </button>
            <button
              onClick={handleSync}
              disabled={!hasChanges || syncing || loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition cursor-pointer shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing…" : "Sync Script"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
