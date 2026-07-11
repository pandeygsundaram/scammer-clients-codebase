"use client";

import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import StripboardCreatingAnimation from "./StripboardCreatingAnimation";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE, DJANGO_SCREENPLAY, DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronUp, ChevronDown, Check } from "lucide-react";
import { format } from "date-fns";

interface Props {
  open: boolean;
  mode: "breakdown" | "blank";
  movieId: string;
  onClose: () => void;
  onCreated: () => void;
}

interface BreakdownOption {
  screenplayId: string;
  name: string;
  version: number;
  editedAt: Date | null;
}

function asApiList(v: any): any[] {
  if (Array.isArray(v)) return v;
  if (Array.isArray(v?.data)) return v.data;
  if (Array.isArray(v?.results)) return v.results;
  if (Array.isArray(v?.revisions)) return v.revisions;
  if (Array.isArray(v?.data?.results)) return v.data.results;
  if (Array.isArray(v?.data?.revisions)) return v.data.revisions;
  return [];
}

function unwrapApiObject(v: any): any {
  return v?.data?.data ?? v?.data ?? v;
}

export async function getOrCreateEventId(movieId: string): Promise<string | null> {
  try {
    const timelinesRes: any = await apiClient.get(DJANGO_SCHEDULE.timelines(), { params: { movie: movieId } });
    for (const tl of asApiList(timelinesRes)) {
      const detail: any = await apiClient.get(DJANGO_SCHEDULE.timeline(String(tl.id))).catch(() => null);
      const d = detail?.data?.data ?? detail?.data ?? detail;
      for (const phase of d?.phases ?? [])
        for (const cat of phase.categories ?? [])
          for (const event of cat.events ?? [])
            if (event?.id) return String(event.id);
    }
  } catch {}

  try {
    const timelineRes: any = await apiClient.post(DJANGO_SCHEDULE.timelines(), {
      movie: movieId, name: "Main Shooting", is_scripted: true,
    });
    const timeline = unwrapApiObject(timelineRes);
    const timelineId = timeline?.id ? String(timeline.id) : "";
    if (!timelineId) return null;

    const phaseRes: any = await apiClient.post(DJANGO_SCHEDULE.phases(), {
      timeline: timelineId, name: "Production", categories: [{ name: "Principal Photography" }],
    });
    const phase = unwrapApiObject(phaseRes);
    const phaseId = phase?.id ? String(phase.id) : "";
    if (!phaseId) return null;

    let categoryId = phase?.categories?.[0]?.id ? String(phase.categories[0].id) : "";
    if (!categoryId) {
      const catRes: any = await apiClient.post(DJANGO_SCHEDULE.categories(), { phase: phaseId, name: "Principal Photography" });
      categoryId = unwrapApiObject(catRes)?.id ? String(unwrapApiObject(catRes).id) : "";
    }
    if (!categoryId) return null;

    const today = format(new Date(), "yyyy-MM-dd");
    const fd = new FormData();
    fd.append("name", "Principal Photography");
    fd.append("phase", phaseId);
    fd.append("category", categoryId);
    fd.append("start_date", today);
    fd.append("end_date", today);
    fd.append("status", "in_progress");
    fd.append("note", "Created from stripboard breakdown sync.");
    const eventRes: any = await apiClient.post(DJANGO_SCHEDULE.events(), fd, { headers: { "Content-Type": "multipart/form-data" } });
    const ev = unwrapApiObject(eventRes);
    return ev?.id ? String(ev.id) : null;
  } catch {
    return null;
  }
}

export default function ImportBreakdownDialog({ open, movieId, onClose, onCreated }: Props) {
  const { createStripboard, fetchScreenplays, fetchBreakdownScenes, breakdownScenes, deleteStripboard } = useStripBoardStore();

  const [phase, setPhase] = useState<"select" | "creating" | "scenes">("select");
  const [options, setOptions] = useState<BreakdownOption[]>([]);
  const [selected, setSelected] = useState<BreakdownOption | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [expandedScenes, setExpandedScenes] = useState<Record<string, boolean>>({});
  const createdStripboardId = useRef<string | null>(null);
  const didCreate = useRef(false);
  const scrollBoxRef = useRef<HTMLDivElement>(null);
  const [thumbTop, setThumbTop] = useState(0);

  function handleSceneScroll() {
    const el = scrollBoxRef.current;
    if (!el) return;
    const ratio = el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight);
    setThumbTop(Math.round(ratio * (737 - 134)));
  }

  useEffect(() => {
    if (!open || !movieId) return;
    setLoadingList(true);
    fetchScreenplays(movieId).then(async () => {
      const sps = useStripBoardStore.getState().screenplays;
      const opts: BreakdownOption[] = [];
      await Promise.all(
        sps.map(async (sp) => {
          try {
            const res: any = await apiClient.get(DJANGO_SCREENPLAY.revisions(sp.id));
            const revisions = asApiList(res);
            if (revisions.length === 0) return;
            revisions.sort((a: any, b: any) => {
              const da = new Date(a.updated_at ?? a.created_at ?? 0).getTime();
              const db = new Date(b.updated_at ?? b.created_at ?? 0).getTime();
              if (db !== da) return db - da;
              return (b.version ?? 0) - (a.version ?? 0);
            });
            const latest = revisions[0];
            opts.push({
              screenplayId: sp.id,
              name: sp.title || sp.name || "Untitled",
              version: latest.version ?? revisions.length,
              editedAt: latest.updated_at ? new Date(latest.updated_at) : null,
            });
          } catch {}
        })
      );
      setOptions(opts);
      if (opts.length > 0) setSelected(opts[0]);
    }).finally(() => setLoadingList(false));
  }, [open, movieId]);

  useEffect(() => {
    if (!open) {
      setPhase("select");
      setOptions([]);
      setSelected(null);
      setDropdownOpen(false);
      setExpandedScenes({});
      didCreate.current = false;
      createdStripboardId.current = null;
    }
  }, [open]);

  async function handleConfirm() {
    if (!selected || didCreate.current) return;
    didCreate.current = true;
    setPhase("creating");

    // Run API calls — always move to scenes phase regardless of success/failure
    try {
      const eventId = await getOrCreateEventId(movieId);
      if (eventId) {
        const id = await createStripboard(eventId, []);
        if (id) {
          createdStripboardId.current = id;
          try { await fetchBreakdownScenes(selected.screenplayId, id); } catch {}
        }
      }
    } catch {}

    setPhase("scenes");
  }

  const hasMultiple = options.length > 1;

  // ── Scenes overlay (phase === "scenes") ─────────────────────────────────
  if (open && phase === "scenes") {
    // X: DELETE /api/stripboard/stripboard/{id}/ then back to welcome screen
    async function handleCloseScenes() {
      if (createdStripboardId.current) {
        try {
          await apiClient.delete(`${DJANGO_STRIPBOARD.boards()}${createdStripboardId.current}/`);
          // Clean up store so welcome screen shows
          useStripBoardStore.setState({
            stripboardMasters: [],
            activeStripboardId: null,
            hasBoard: false,
            breakdownScenes: [],
            placedSceneMap: {},
          });
        } catch {}
      }
      onClose();
    }

    // 11 collapsed rows fill 780px exactly
    const ROW_H = 780 / 11; // ≈ 70.9px per item

    return (
      <div
        className="fixed inset-0 z-[200] overflow-y-auto"
        style={{ background: "rgba(0,0,0,0.35)", padding: "16px" }}
      >
        <div style={{ minHeight: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          width: 1373,
          maxWidth: "100%",
          background: "#F5F6FA", borderRadius: 12, overflow: "hidden",
          boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
          display: "flex", flexDirection: "column",
        }}>

          {/* Top bar: 70px */}
          <div style={{ height: 70, flexShrink: 0, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 30px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="17" height="18" viewBox="0 0 17 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 0V18H15V11.25H13.5V16.5H1.5V1.5H13.5V6.75H15V0H0ZM8.625 5.25L5.39062 8.46094L4.875 9L5.39062 9.53906L8.625 12.75L9.67969 11.6953L7.73438 9.75H16.5V8.25H7.73438L9.67969 6.30469L8.625 5.25Z" fill="#202224"/>
              </svg>
              <span style={{ fontFamily: "Inter", fontWeight: 500, fontSize: 14, letterSpacing: "0.3px", color: "#202224" }}>Import scenes</span>
            </div>
            <button onClick={handleCloseScenes} style={{ width: 37, height: 37, background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="37" height="37" viewBox="0 0 37 37" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path fillRule="evenodd" clipRule="evenodd" d="M4.625 18.5C4.625 26.163 10.837 32.375 18.5 32.375C26.163 32.375 32.375 26.163 32.375 18.5C32.375 10.837 26.163 4.625 18.5 4.625C10.837 4.625 4.625 10.837 4.625 18.5ZM14.582 13.168C14.1915 12.7774 13.5585 12.7774 13.168 13.168C12.7774 13.5585 12.7774 14.1915 13.168 14.582L17.0859 18.5L13.168 22.418C12.7774 22.8085 12.7774 23.4415 13.168 23.832C13.5585 24.2226 14.1915 24.2226 14.582 23.832L18.5 19.9141L22.418 23.832C22.8085 24.2226 23.4415 24.2226 23.832 23.832C24.2226 23.4415 24.2226 22.8085 23.832 22.418L19.9141 18.5L23.832 14.582C24.2226 14.1915 24.2226 13.5585 23.832 13.168C23.4415 12.7774 22.8085 12.7774 22.418 13.168L18.5 17.0859L14.582 13.168Z" fill="#24252A"/>
              </svg>
            </button>
          </div>

          {/* Center: 879×780 white box + custom scrollbar to the right */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 32px" }}>
            <div style={{ position: "relative", width: "100%", maxWidth: 879 }}>
              {/* 879×780 scene list box — native scrollbar hidden */}
              <div
                ref={scrollBoxRef}
                onScroll={handleSceneScroll}
                style={{
                  width: "100%", height: 780,
                  background: "#FFFFFF", border: "0.3px solid #B9B9B9", borderRadius: 5,
                  overflowY: "scroll", overflowX: "hidden",
                  scrollbarWidth: "none" as const,
                }}
                className="no-scrollbar"
              >
                <style>{`.no-scrollbar::-webkit-scrollbar { display: none; }`}</style>

                {breakdownScenes.length === 0 ? (
                  <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "#9CA3AF", fontFamily: "Inter", fontSize: 14 }}>
                    No scenes found in this breakdown.
                  </div>
                ) : breakdownScenes.map((scene, idx) => {
                  const key = scene.id ?? String(idx);
                  const isExpanded = !!expandedScenes[key];
                  const rawLabel = scene.scene_label !== "-" ? scene.scene_label : "";
                  const label = rawLabel
                    || (scene.setting !== "-" ? scene.setting : "")
                    || scene.description
                    || `Scene ${scene.scene_number}`;
                  const hPad = (879 - 794.61) / 2;   // 42.2px — centers 794.61px row in 879px box
                  const divPad = (879 - 824.04) / 2;  // 27.5px — centers 824px divider

                  return (
                    <div key={key} style={{ display: "flex", flexDirection: "column" }}>
                      {/* Collapsed row */}
                      <div
                        onClick={() => setExpandedScenes(p => ({ ...p, [key]: !p[key] }))}
                        style={{ height: ROW_H, display: "flex", alignItems: "center", padding: `0 ${hPad}px`, cursor: "pointer", boxSizing: "border-box" }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <div style={{ width: 794.61, display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                          {/* Left: chevron + number + label */}
                          <div style={{ display: "flex", alignItems: "center", gap: 7.36, minWidth: 0, flex: 1 }}>
                            <div style={{ width: 35.32, height: 35.32, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: isExpanded ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform 0.2s" }}>
                              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M17.45 21.8643L9.3315 13.7458C9.14611 13.5604 9.27741 13.2434 9.53961 13.2434L25.7766 13.2434C26.0388 13.2434 26.1701 13.5604 25.9847 13.7458L17.8662 21.8643C17.7513 21.9793 17.5649 21.9793 17.45 21.8643Z" fill="#24252A" stroke="#24252A" strokeWidth="2.94301"/>
                              </svg>
                            </div>
                            <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 20, letterSpacing: "0.441px", color: "#202224", flexShrink: 0 }}>
                              {scene.scene_number}
                            </span>
                            <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 20, letterSpacing: "0.441px", color: "#202224", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {label}
                            </span>
                          </div>
                          {/* Right: cast IDs + pages */}
                          <div style={{ display: "flex", alignItems: "center", gap: 24, flexShrink: 0, paddingLeft: 16 }}>
                            <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 20, letterSpacing: "0.441px", color: "#202224" }}>
                              {scene.characters && scene.characters.length > 0 ? scene.characters.join(", ") : "-"}
                            </span>
                            {scene.pages && (
                              <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 20, letterSpacing: "0.441px", color: "#202224" }}>
                                {scene.pages}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Expanded content: 691×110px area, centered, no bg/border */}
                      {isExpanded && (() => {
                        const cardLeft = hPad + (794.61 - 691) / 2; // ≈ 94px from box left edge
                        return (
                          <div style={{ width: 691, marginLeft: cardLeft, minHeight: 110, paddingTop: 8, paddingBottom: 8, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
                            {/* Row: number | scene name bold | scene number right */}
                            <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 32px", alignItems: "baseline", gap: "0 8px" }}>
                              <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 14, color: "#202224", textAlign: "left" }}>
                                {scene.scene_number}
                              </span>
                              <span style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 14, color: "#202224", letterSpacing: "0.3px" }}>
                                {label}
                              </span>
                              <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 14, color: "#202224", textAlign: "right" }}>
                                {scene.scene_number}
                              </span>
                            </div>
                            {/* Description: indented to align with scene name (col 2) */}
                            {scene.description && (
                              <div style={{ display: "grid", gridTemplateColumns: "32px 1fr 32px", gap: "0 8px" }}>
                                <span />
                                <span style={{ fontFamily: "Inter", fontWeight: 400, fontSize: 12, color: "#6B7280", lineHeight: "18px", overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical" } as any}>
                                  {scene.description}
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })()}

                      {/* Divider: 824.04px, centered, 1.47px */}
                      <div style={{ paddingLeft: divPad, paddingRight: divPad, boxSizing: "border-box" }}>
                        <div style={{ height: 0, borderTop: "0.588601px solid #979797", opacity: 0.6 }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Custom scrollbar: 6px track × 737px, thumb 134px, inside the box right edge */}
              <div style={{ position: "absolute", right: 8, top: (780 - 737) / 2, width: 6, height: 737, background: "#DEE6F6", borderRadius: 2 }}>
                <div style={{ position: "absolute", left: 0, width: 6, height: 134, background: "#4880FF", borderRadius: 2, top: thumbTop, transition: "top 0.1s" }} />
              </div>
            </div>
          </div>

          {/* Footer — generous padding, button 423px wide */}
          <div style={{ flexShrink: 0, background: "#FFFFFF", padding: "24px 30px", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <button
              onClick={onCreated}
              style={{ width: 423, maxWidth: "100%", height: 51, borderRadius: 10, border: "none", background: "#4880FF", fontFamily: "Inter", fontWeight: 600, fontSize: 15, color: "#FFFFFF", cursor: "pointer", letterSpacing: "0.2px" }}
            >
              Import Script
            </button>
          </div>
        </div>
        </div>
      </div>
    );
  }

  // ── Dialog (select + creating phases) ────────────────────────────────────
  return (
    <Dialog open={open && phase !== "scenes"} onOpenChange={(v) => { if (!v && phase === "select") onClose(); }}>
      <DialogContent
        className="p-0 overflow-hidden gap-0 [&>button]:hidden"
        style={{
          width: 512,
          maxWidth: 512,
          height: phase === "creating" ? 420 : 358,
          borderRadius: 24,
          background: "#FFFFFF",
          boxShadow: "0px 20px 50px rgba(0,0,0,0.1)",
          transition: "height 0.3s ease",
        }}
      >
        <VisuallyHidden><DialogTitle>Confirm your Breakdown</DialogTitle></VisuallyHidden>

        <AnimatePresence mode="wait">
          {phase === "creating" ? (
            <motion.div
              key="creating"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col h-full"
            >
              <StripboardCreatingAnimation />
            </motion.div>
          ) : (
            <motion.div
              key="select"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ position: "relative", width: "100%", height: "100%" }}
            >
              {/* Close */}
              <button
                onClick={onClose}
                style={{ position: "absolute", right: 24, top: 24, width: 14, height: 14 }}
                className="flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={14} />
              </button>

              {/* Header */}
              <div style={{ position: "absolute", left: 32, top: 32, display: "flex", alignItems: "center", gap: 12 }}>
                <svg width="24" height="24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
                <h2 style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 20, lineHeight: "28px", color: "#111827" }}>
                  Confirm your Breakdown
                </h2>
              </div>

              {/* Description */}
              <p style={{
                position: "absolute", left: 32, right: 37, top: 75,
                fontFamily: "Inter", fontWeight: 400, fontSize: 14, lineHeight: "23px", color: "#6B7280",
              }}>
                Select an existing Breakdown to use for this project. You can preview it after confirming.
              </p>

              {/* Selection */}
              <div style={{ position: "absolute", left: 32, right: 32, top: 153.5 }}>
                <p style={{
                  fontFamily: "Inter", fontWeight: 700, fontSize: 12, lineHeight: "16px",
                  letterSpacing: "0.6px", textTransform: "uppercase", color: "#6B7280", marginBottom: 8,
                }}>
                  Select Version
                </p>

                {/* Dropdown trigger */}
                <div
                  onClick={() => {
                    if (options.length === 0) return;
                    if (hasMultiple) { setDropdownOpen((o) => !o); return; }
                    setSelected((prev) => (prev ? null : options[0]));
                  }}
                  style={{
                    display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center",
                    padding: 16, width: "100%", background: "#FFFFFF",
                    border: `1px solid ${selected ? "#2563EB" : "#E5E7EB"}`,
                    borderRadius: 16, cursor: "pointer", boxSizing: "border-box",
                    transition: "border-color 0.2s",
                  }}
                >
                  {loadingList ? (
                    <div className="flex items-center justify-center w-full">
                      <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                  ) : options.length === 0 ? (
                    <p style={{ fontFamily: "Inter", fontSize: 14, color: "#9CA3AF" }}>No breakdowns found</p>
                  ) : (
                    <>
                      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                        {/* Version badge */}
                        <span style={{
                          padding: "4px 10px", background: "#DBEAFE",
                          border: "1px solid rgba(191,219,254,0.5)", borderRadius: 6,
                          fontFamily: "Inter", fontWeight: 700, fontSize: 10, lineHeight: "10px",
                          letterSpacing: "0.5px", textTransform: "uppercase", color: "#1D4ED8",
                          whiteSpace: "nowrap",
                        }}>
                          V{(selected ?? options[0]).version}
                        </span>
                        <div>
                          <p style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 14, lineHeight: "20px", color: "#111827" }}>
                            {(selected ?? options[0]).name}
                          </p>
                          {(selected ?? options[0]).editedAt && (
                            <p style={{ fontFamily: "Inter", fontWeight: 500, fontSize: 11, lineHeight: "11px", color: "#6B7280", marginTop: 4 }}>
                              Edited {format((selected ?? options[0]).editedAt!, "MMM d, yyyy 'at' h:mm a")}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Right side: checkmark or chevron */}
                      {hasMultiple ? (
                        <div style={{
                          width: 32, height: 32, borderRadius: 9999,
                          background: "#F9FAFB", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                        }}>
                          {dropdownOpen ? <ChevronUp size={12} color="#9CA3AF" /> : <ChevronDown size={12} color="#9CA3AF" />}
                        </div>
                      ) : (
                        <div style={{
                          width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          background: selected ? "#2563EB" : "transparent",
                          border: selected ? "none" : "2px solid #D1D5DB",
                          boxShadow: selected ? "0 0 0 4px rgba(37,99,235,0.15)" : "none",
                          transition: "all 0.2s ease",
                        }}>
                          <AnimatePresence mode="wait">
                            {selected && (
                              <motion.div
                                key="check"
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                transition={{ type: "spring", stiffness: 600, damping: 22 }}
                              >
                                <Check size={13} color="#fff" strokeWidth={3} />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Dropdown list */}
                <AnimatePresence>
                  {dropdownOpen && hasMultiple && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: "absolute", left: 0, right: 0, bottom: "calc(100% + 4px)",
                        background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 16,
                        overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.08)", zIndex: 10,
                      }}
                    >
                      {options.map((opt) => (
                        <button
                          key={opt.screenplayId}
                          onClick={() => { setSelected(opt); setDropdownOpen(false); }}
                          style={{
                            width: "100%", display: "flex", alignItems: "center", gap: 16,
                            padding: "12px 16px", textAlign: "left",
                            background: selected?.screenplayId === opt.screenplayId ? "#EFF6FF" : "#FFFFFF",
                            border: "none", cursor: "pointer",
                          }}
                          className="hover:bg-blue-50 transition-colors"
                        >
                          <div style={{
                            width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            background: selected?.screenplayId === opt.screenplayId ? "#2563EB" : "transparent",
                            border: selected?.screenplayId === opt.screenplayId ? "none" : "2px solid #D1D5DB",
                            boxShadow: selected?.screenplayId === opt.screenplayId ? "0 0 0 4px rgba(37,99,235,0.15)" : "none",
                            transition: "all 0.2s ease",
                          }}>
                            <AnimatePresence>
                              {selected?.screenplayId === opt.screenplayId && (
                                <motion.div
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0, opacity: 0 }}
                                  transition={{ type: "spring", stiffness: 600, damping: 22 }}
                                >
                                  <Check size={12} color="#fff" strokeWidth={3} />
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                          <span style={{
                            padding: "4px 10px", background: "#DBEAFE",
                            border: "1px solid rgba(191,219,254,0.5)", borderRadius: 6,
                            fontFamily: "Inter", fontWeight: 700, fontSize: 10, letterSpacing: "0.5px",
                            textTransform: "uppercase", color: "#1D4ED8", whiteSpace: "nowrap",
                          }}>
                            V{opt.version}
                          </span>
                          <div>
                            <p style={{ fontFamily: "Inter", fontWeight: 700, fontSize: 14, color: "#111827" }}>{opt.name}</p>
                            {opt.editedAt && (
                              <p style={{ fontFamily: "Inter", fontWeight: 500, fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                                Edited {format(opt.editedAt, "MMM d, yyyy 'at' h:mm a")}
                              </p>
                            )}
                          </div>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Action Buttons */}
              <div style={{
                position: "absolute", left: 32, right: 32, top: 278,
                display: "flex", flexDirection: "row", justifyContent: "flex-end",
                alignItems: "center", gap: 12, height: 40,
              }}>
                <button
                  onClick={onClose}
                  style={{
                    padding: "10px 24px", borderRadius: 12, border: "none", background: "transparent",
                    fontFamily: "Inter", fontWeight: 700, fontSize: 14, color: "#6B7280",
                    cursor: "pointer",
                  }}
                  className="hover:text-gray-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!selected || loadingList}
                  style={{
                    padding: "10px 32px", width: 200, height: 40, borderRadius: 12, border: "none",
                    background: "#2563EB", boxShadow: "0px 4px 14px rgba(37,99,235,0.39)",
                    fontFamily: "Inter", fontWeight: 700, fontSize: 14, color: "#FFFFFF",
                    cursor: selected ? "pointer" : "not-allowed", opacity: selected ? 1 : 0.4,
                    transition: "opacity 0.2s",
                  }}
                >
                  Confirm Breakdown
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
