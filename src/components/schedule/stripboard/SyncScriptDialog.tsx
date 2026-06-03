"use client";

import { useState, useEffect } from "react";
import { RefreshCw, ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useStripBoardStore, type BreakdownScene } from "@/store/useStripBoardStore";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  onClose: () => void;
  onSync: () => void;
}

export default function SyncScriptDialog({ open, onClose, onSync }: Props) {
  const { breakdownScenes, screenplays, stripboardMasters, activeStripboardId, fetchBreakdownScenes } = useStripBoardStore();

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
      <DialogContent className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[1203px] max-w-none sm:max-w-none h-[93.08vh] p-0 border-0 rounded-[5px] overflow-hidden gap-0 bg-transparent shadow-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Re-Sync Script</DialogTitle>

        <div className="flex h-full flex-col">

          {/* ── Top Bar — Frame 1321316663: 1203×70px, padding 8px 30px, gap 580px ── */}
          <div style={{
            height: 70, background: "#FFFFFF", padding: "8px 30px",
            display: "flex", flexDirection: "row", alignItems: "center",
            justifyContent: "space-between", flexShrink: 0,
          }}>
            {/* Frame 1321316689: left nav group 530×24, gap 20 */}
            <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 20, width: 530, height: 24 }}>

              {/* Frame 1321316654: item 1 — 120×24, gap 10 */}
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: 120, height: 24 }}>
                {/* Transition icon — two-arrow transfer, 24×24 per spec */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
                  <path d="M8.2033 12.6426C8.2033 13.7985 8.2033 14.9544 8.2033 16.1453C11.7662 16.1453 15.3291 16.1453 19 16.1453C19 16.6077 19 17.0701 19 17.5464C15.4371 17.5464 11.8742 17.5464 8.2033 17.5464C8.2033 18.7023 8.2033 19.8582 8.2033 21.0492C7.87878 20.771 7.87878 20.771 7.73152 20.6236C7.69819 20.5903 7.66485 20.557 7.6305 20.5227C7.57715 20.4691 7.57715 20.4691 7.52272 20.4145C7.48449 20.3763 7.44627 20.338 7.40688 20.2987C7.30285 20.1946 7.19895 20.0905 7.09507 19.9863C6.98619 19.8772 6.8772 19.7682 6.76822 19.6591C6.56222 19.453 6.35632 19.2468 6.15046 19.0405C5.91594 18.8055 5.68131 18.5707 5.44667 18.3358C4.96431 17.853 4.48211 17.3701 4 16.8871C4.06071 16.7467 4.13911 16.6553 4.24693 16.5475C4.28131 16.513 4.31569 16.4784 4.35112 16.4428C4.3889 16.4053 4.42669 16.3677 4.46562 16.329C4.50578 16.2888 4.54592 16.2486 4.58604 16.2084C4.69491 16.0993 4.80404 15.9905 4.91322 15.8817C5.02735 15.768 5.14126 15.654 5.2552 15.54C5.44646 15.3488 5.63787 15.1577 5.82939 14.9668C6.05112 14.7457 6.27262 14.5244 6.494 14.303C6.70676 14.0902 6.91963 13.8776 7.13257 13.665C7.22332 13.5744 7.31403 13.4837 7.40471 13.3931C7.51133 13.2865 7.61805 13.18 7.72485 13.0736C7.78296 13.0157 7.84097 12.9577 7.89898 12.8996C7.93324 12.8656 7.9675 12.8315 8.00281 12.7963C8.03275 12.7665 8.06269 12.7366 8.09353 12.7058C8.16209 12.6426 8.16209 12.6426 8.2033 12.6426Z" fill="black"/>
                  <path d="M14.7967 3C15.1212 3.27816 15.1212 3.27816 15.2685 3.42561C15.3018 3.45889 15.3351 3.49217 15.3695 3.52646C15.4229 3.58003 15.4229 3.58003 15.4773 3.63469C15.5155 3.67291 15.5537 3.71113 15.5931 3.75051C15.6971 3.85453 15.8011 3.95867 15.9049 4.06284C16.0138 4.17198 16.1228 4.28099 16.2318 4.39002C16.4378 4.59615 16.6437 4.80239 16.8495 5.00866C17.0841 5.24364 17.3187 5.4785 17.5533 5.71335C18.0357 6.19613 18.5179 6.67906 19 7.16209C18.9393 7.30244 18.8609 7.39388 18.7531 7.50163C18.7015 7.55346 18.7015 7.55346 18.6489 7.60633C18.6111 7.64389 18.5733 7.68144 18.5344 7.72014C18.4942 7.76034 18.4541 7.80056 18.414 7.84079C18.3051 7.94986 18.196 8.05868 18.0868 8.16744C17.9727 8.28121 17.8587 8.39519 17.7448 8.50914C17.5535 8.70036 17.3621 8.89142 17.1706 9.08238C16.9489 9.30345 16.7274 9.52474 16.506 9.74615C16.2932 9.95893 16.0804 10.1716 15.8674 10.3842C15.7767 10.4748 15.686 10.5654 15.5953 10.6561C15.4887 10.7627 15.382 10.8691 15.2751 10.9755C15.217 11.0335 15.159 11.0915 15.101 11.1495C15.0668 11.1836 15.0325 11.2177 14.9972 11.2528C14.9673 11.2827 14.9373 11.3126 14.9065 11.3433C14.8379 11.4066 14.8379 11.4066 14.7967 11.4066C14.7967 10.2507 14.7967 9.09478 14.7967 7.90385C11.2338 7.90385 7.67088 7.90385 4 7.90385C4 7.44148 4 6.97912 4 6.50275C7.56291 6.50275 11.1258 6.50275 14.7967 6.50275C14.7967 5.34684 14.7967 4.19093 14.7967 3Z" fill="black"/>
                </svg>
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 14, lineHeight: "21px", letterSpacing: "0.3px", color: "#202224", whiteSpace: "nowrap" }}>
                  {screenplays[0]?.title ?? "Project Name"}
                </span>
              </div>

              {/* Frame 1321316655: item 2 — 185×24, gap 10 */}
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: 185, height: 24 }}>
                {/* Iconset/Circle 24×24 — Vector: 16.67% inset, 2px solid #4880FF, radius 1000px */}
                <div style={{ width: 24, height: 24, flexShrink: 0, position: "relative" }}>
                  <div style={{
                    position: "absolute", left: 4, top: 4, width: 16, height: 16,
                    border: "2px solid #4880FF", borderRadius: "50%",
                  }} />
                </div>
                {/* Frame 1321316688: 161×24, gap 10 */}
                <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: 161, height: 24 }}>
                  {/* Label 127×21: Inter 400 14px #202224 */}
                  <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 400, fontSize: 14, lineHeight: "21px", letterSpacing: "0.3px", color: "#202224", width: 127, whiteSpace: "nowrap", overflow: "hidden" }}>
                    Re-Sync Script
                  </span>
                  {/* Frame 1321316664: badge 24×24 #DEE6F6 radius 5 */}
                  <div style={{ position: "relative", width: 24, height: 24, background: "#DEE6F6", borderRadius: 5, flexShrink: 0 }}>
                    <span style={{
                      position: "absolute",
                      width: 11, height: 11,
                      left: "calc(50% - 5.5px - 0.5px)", top: "calc(50% - 5.5px + 0.5px)",
                      fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 14,
                      lineHeight: "12px", textAlign: "center", letterSpacing: "0.3px", color: "#4880FF",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {changedCount + newCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Frame 1321316656: item 3 — 185×24, gap 10 */}
              <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: 185, height: 24 }}>
                {/* Iconset/Circle 24×24 — Vector: 2px solid #E41D1D, radius 1000px */}
                <div style={{ width: 24, height: 24, flexShrink: 0, position: "relative" }}>
                  <div style={{
                    position: "absolute", left: 4, top: 4, width: 16, height: 16,
                    border: "2px solid #E41D1D", borderRadius: "50%",
                  }} />
                </div>
                {/* Frame 1321316687: 156×24, gap 10 */}
                <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: 156, height: 24 }}>
                  {/* Label 122×21: Inter 400 14px #202224 */}
                  <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 400, fontSize: 14, lineHeight: "21px", letterSpacing: "0.3px", color: "#202224", width: 122, whiteSpace: "nowrap", overflow: "hidden" }}>
                    Removed Scenes
                  </span>
                  {/* Frame 1321316664: badge 24×24 #DEE6F6 radius 5 */}
                  <div style={{ position: "relative", width: 24, height: 24, background: "#DEE6F6", borderRadius: 5, flexShrink: 0 }}>
                    <span style={{
                      position: "absolute",
                      width: 11, height: 11,
                      left: "calc(50% - 5.5px - 0.5px)", top: "calc(50% - 5.5px + 0.5px)",
                      fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 14,
                      lineHeight: "12px", textAlign: "center", letterSpacing: "0.3px", color: "#4880FF",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      {removedCount}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Frame 1321316657: close button 37×37 — dark rounded square #24252A + X */}
            <button
              onClick={onClose}
              type="button"
              style={{ width: 37, height: 37, flexShrink: 0, position: "relative", background: "none", border: "none", cursor: "pointer", padding: 0 }}
            >
              {/* Vector: 27.75×27.75 at left/top 4.62px, background #24252A */}
              <div style={{
                position: "absolute", left: 4.62, top: 4.62,
                width: 27.75, height: 27.75,
                background: "#24252A", borderRadius: 6,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1.5 1.5L10.5 10.5M10.5 1.5L1.5 10.5" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
            </button>
          </div>

          {/* ── Bg ──────────────────────────────────────────────────────────── */}
          <div
            className="flex-1 min-h-0 flex flex-col"
            style={{ background: "#F3F6F9", boxShadow: "0px 13px 61px rgba(169,169,169,0.366013)", padding: "16px 30px 20px" }}
          >
            {/* Version labels row */}
            <div className="flex flex-row" style={{ marginBottom: 14 }}>
              {/* V1 label — aligned with left panel */}
              <div className="flex flex-row items-center" style={{ gap: 22, width: 560 }}>
                <div className="flex items-center justify-center" style={{ width: 35.77, height: 35.77, background: "#DEE6F6", borderRadius: 7.45, flexShrink: 0 }}>
                  <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 14.9, letterSpacing: "0.447px", color: "#4880FF" }}>V1</span>
                </div>
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 400, fontSize: 14, lineHeight: "21px", letterSpacing: "0.447px", color: "#202224" }}>
                  Current Script
                </span>
              </div>
              {/* gap between panels */}
              <div style={{ width: 20, flexShrink: 0 }} />
              {/* V2 label — aligned with right panel */}
              <div className="flex flex-row items-center" style={{ gap: 22, width: 560 }}>
                <div className="flex items-center justify-center" style={{ width: 35.77, height: 35.77, background: "#C4E0E4", borderRadius: 7.45, flexShrink: 0 }}>
                  <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 14.9, letterSpacing: "0.447px", color: "#49A1C1" }}>V2</span>
                </div>
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 400, fontSize: 14, lineHeight: "21px", letterSpacing: "0.447px", color: "#202224" }}>
                  New Script
                </span>
              </div>
            </div>

            {/* Two panels grid */}
            <div className="flex-1 min-h-0 grid grid-cols-2" style={{ gap: 20 }}>

              {/* V1 — Current Script panel */}
              <div className="min-h-0 overflow-hidden flex flex-col" style={{ background: "#FFFFFF", boxShadow: "0px 13px 61px rgba(169,169,169,0.366013)", borderRadius: 5 }}>
                <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between shrink-0">
                  <span className="text-[12px] font-semibold text-gray-500 uppercase tracking-wider">Current Script</span>
                  <span className="text-xs text-gray-400">{allCurrentScenes.length} scenes</span>
                </div>
                <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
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
                                  if (next.has(s.scene_number)) next.delete(s.scene_number);
                                  else next.add(s.scene_number);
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
                          <span className={`text-[10px] ${removed ? "text-red-400" : "text-gray-400"}`}>{s.pages}</span>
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

              {/* V2 — New Script panel */}
              <div className="min-h-0 overflow-hidden flex flex-col" style={{ background: "#FFFFFF", boxShadow: "0px 13px 61px rgba(169,169,169,0.366013)", borderRadius: 5 }}>
                <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between shrink-0">
                  <span className="text-[12px] font-semibold text-[#4B81FD] uppercase tracking-wider">New Script</span>
                  <span className="text-xs text-[#4B81FD]">{freshScenes.length} scenes</span>
                </div>
                <div className="divide-y divide-gray-100 overflow-y-auto flex-1">
                  {loading ? (
                    <div className="flex items-center justify-center py-10 text-xs text-gray-400">Fetching latest…</div>
                  ) : freshScenes.length === 0 ? (
                    <div className="flex items-center justify-center py-10 text-xs text-gray-400">No scenes found</div>
                  ) : freshScenes.map((s) => {
                    const current = currentMap.get(s.scene_number);
                    const isNew   = !current;
                    const changed = !!current && current.scene_label !== s.scene_label;
                    const expanded = expandedNew.has(s.scene_number);
                    return (
                      <div key={s.id} className={changed ? "bg-blue-100/30" : isNew ? "bg-green-50/20" : ""}>
                        <div className="flex items-start gap-2 px-4 py-2">
                          <div className="flex items-center gap-1 mt-0.5">
                            {changed ? (
                              <button
                                onClick={() => setExpandedNew((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(s.scene_number)) next.delete(s.scene_number);
                                  else next.add(s.scene_number);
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
                          <span className={`text-[10px] ${isNew ? "text-green-500" : "text-gray-400"}`}>{s.pages}</span>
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

            {/* ── Footer button ───────────────────────────────────────────── */}
            <div className="flex items-center justify-center" style={{ marginTop: 20 }}>
              <button
                onClick={handleSync}
                disabled={!hasChanges || syncing || loading}
                type="button"
                style={{
                  width: 423,
                  height: 59,
                  padding: "16px 80px",
                  background: (!hasChanges || syncing || loading) ? "#CBD5E1" : "#4880FF",
                  borderRadius: 16,
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  cursor: (!hasChanges || syncing || loading) ? "not-allowed" : "pointer",
                  border: "none",
                  transition: "background 0.15s",
                }}
              >
                {syncing && <RefreshCw style={{ width: 18, height: 18, color: "#F9F9FF", animation: "spin 1s linear infinite" }} />}
                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 18, lineHeight: "27px", color: "#F9F9FF", whiteSpace: "nowrap" }}>
                  {syncing ? "Syncing..." : "Sync Script"}
                </span>
              </button>
            </div>

          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
