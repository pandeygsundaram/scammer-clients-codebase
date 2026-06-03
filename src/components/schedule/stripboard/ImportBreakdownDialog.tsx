"use client";

import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { format, parseISO } from "date-fns";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import apiClient from "@/lib/api-client";
import { DJANGO_SCHEDULE, DJANGO_SCREENPLAY } from "@/lib/apiRoutes";

interface Props {
  open: boolean;
  mode: "breakdown" | "blank";
  movieId: string;
  onClose: () => void;
  onCreated: () => void;
}

interface ApiVersion {
  id: string;
  version: number;
  note?: string;
  updated_at?: string;
  created_at?: string;
  screenplayId?: string;
  screenplayTitle?: string;
}

interface ApiEvent {
  id: string;
  name: string;
}

function asApiList(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.results)) return value.results;
  if (Array.isArray(value?.revisions)) return value.revisions;
  if (Array.isArray(value?.versions)) return value.versions;
  if (Array.isArray(value?.data?.results)) return value.data.results;
  if (Array.isArray(value?.data?.revisions)) return value.data.revisions;
  if (Array.isArray(value?.data?.versions)) return value.data.versions;
  return [];
}

async function fetchMovieEvents(movieId: string): Promise<ApiEvent[]> {
  const timelinesRes: any = await apiClient.get(DJANGO_SCHEDULE.timelines(), {
    params: { movie: movieId },
  });
  const timelines = asApiList(timelinesRes);
  const eventGroups = await Promise.all(
    timelines.map((timeline: any) =>
      apiClient
        .get(DJANGO_SCHEDULE.timeline(String(timeline.id)))
        .then((res: any) => {
          const detail = res?.data?.data ?? res?.data ?? res;
          const events: ApiEvent[] = [];
          (detail?.phases ?? []).forEach((phase: any) => {
            (phase.categories ?? []).forEach((category: any) => {
              (category.events ?? []).forEach((event: any) => {
                events.push({
                  id: String(event.id),
                  name: event.name ?? "Untitled Event",
                });
              });
            });
          });
          return events;
        })
        .catch(() => [] as ApiEvent[])
    )
  );
  return eventGroups.flat();
}

function unwrapApiObject(value: any): any {
  return value?.data?.data ?? value?.data ?? value;
}

async function createDefaultStripboardEvent(movieId: string): Promise<string | null> {
  const timelineRes: any = await apiClient.post(DJANGO_SCHEDULE.timelines(), {
    movie: movieId,
    name: "Main Shooting",
    is_scripted: true,
  });
  const timeline = unwrapApiObject(timelineRes);
  const timelineId = timeline?.id ? String(timeline.id) : "";
  if (!timelineId) return null;

  const phaseRes: any = await apiClient.post(DJANGO_SCHEDULE.phases(), {
    timeline: timelineId,
    name: "Production",
    categories: [{ name: "Principal Photography" }],
  });
  const phase = unwrapApiObject(phaseRes);
  const phaseId = phase?.id ? String(phase.id) : "";
  if (!phaseId) return null;

  let categoryId = phase?.categories?.[0]?.id ? String(phase.categories[0].id) : "";
  if (!categoryId) {
    const categoryRes: any = await apiClient.post(DJANGO_SCHEDULE.categories(), {
      phase: phaseId,
      name: "Principal Photography",
    });
    const category = unwrapApiObject(categoryRes);
    categoryId = category?.id ? String(category.id) : "";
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

  const eventRes: any = await apiClient.post(DJANGO_SCHEDULE.events(), fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  const event = unwrapApiObject(eventRes);
  return event?.id ? String(event.id) : null;
}

export default function ImportBreakdownDialog({ open, movieId, onClose, onCreated }: Props) {
  const { createStripboard, fetchScreenplays, loading } = useStripBoardStore();

  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [versions, setVersions] = useState<ApiVersion[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !movieId) return;
    let cancelled = false;
    setSelectedVersionId(null);
    setSelectedEventId(null);
    setVersions([]);
    setCreateError("");
    setDataLoading(true);

    const versionJob = fetchScreenplays(movieId).then(() => {
      const sps = useStripBoardStore.getState().screenplays;
      return Promise.all(
        sps.map((sp) =>
          apiClient
            .get(DJANGO_SCREENPLAY.revisions(sp.id))
            .then((res: any) => {
              const data = asApiList(res);
              return data.map((r: any) => ({
                id: String(r.id),
                version: r.version ?? 1,
                note: r.note ?? r.name ?? sp.title ?? sp.name ?? `Version ${r.version ?? 1}`,
                updated_at: r.updated_at,
                created_at: r.created_at,
                screenplayId: sp.id,
                screenplayTitle: sp.title ?? sp.name,
              } as ApiVersion));
            })
            .catch(() => [] as ApiVersion[])
          )
      );
    });
    const eventJob = fetchMovieEvents(movieId);

    Promise.all([versionJob, eventJob]).then(([results, events]) => {
      if (cancelled) return;
      const all = results.flat();
      setVersions(all);
      if (all.length === 1) setSelectedVersionId(all[0].id);
      setSelectedEventId(events[0]?.id ?? null);
    }).catch(() => {
      if (!cancelled) setVersions([]);
    }).finally(() => {
      if (!cancelled) setDataLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [open, movieId, fetchScreenplays]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleCreate() {
    setCreateError("");
    if (!selectedVersionId) return;
    setCreating(true);
    let eventId = selectedEventId;
    if (!eventId) {
      try {
        eventId = await createDefaultStripboardEvent(movieId);
        setSelectedEventId(eventId);
      } catch {
        eventId = null;
      }
    }
    if (!eventId) {
      setCreating(false);
      setCreateError("Could not create a schedule event for this stripboard. Please try again.");
      return;
    }
    const id = await createStripboard(eventId, []);
    setCreating(false);
    if (id) {
      onCreated();
    } else {
      setCreateError("Could not create the stripboard. Please try again.");
    }
  }

  const selectedVersion = versions.find((v) => v.id === selectedVersionId) ?? null;

  function versionBadge(v: ApiVersion) {
    return `V${v.version}`;
  }

  function versionSubtitle(v: ApiVersion) {
    try {
      const dateStr = v.updated_at ?? v.created_at;
      if (dateStr) return `Edited ${format(parseISO(dateStr), "MMM d, yyyy 'at' h:mm a")}`;
      return "";
    } catch {
      return "";
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="p-0 overflow-visible gap-0 [&>button]:hidden"
        style={{
          width: 512,
          maxWidth: 512,
          height: 358.5,
          borderRadius: 20,
          background: "#FFFFFF",
          boxShadow: "0px 20px 50px rgba(0,0,0,0.1)",
        }}
      >
        <VisuallyHidden><DialogTitle>Confirm your Breakdown</DialogTitle></VisuallyHidden>

        {/* Modal Header */}
        <div
          className="flex items-center"
          style={{ position: "absolute", left: 32, right: 59, top: 32, height: 28, gap: 12 }}
        >
          {/* Stripboard icon */}
          <div style={{ width: 24, height: 24, flexShrink: 0 }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="#2563EB" strokeWidth="2"/>
              <line x1="3" y1="8" x2="21" y2="8" stroke="#2563EB" strokeWidth="2"/>
              <line x1="3" y1="13" x2="21" y2="13" stroke="#2563EB" strokeWidth="2"/>
              <line x1="8" y1="3" x2="8" y2="21" stroke="#2563EB" strokeWidth="2"/>
            </svg>
          </div>
          <h2
            style={{
              fontFamily: "Inter, sans-serif",
              fontWeight: 700,
              fontSize: 20,
              lineHeight: "28px",
              color: "#111827",
              margin: 0,
              whiteSpace: "nowrap",
            }}
          >
            Confirm your Breakdown
          </h2>
        </div>

        {/* Description */}
        <p
          style={{
            position: "absolute",
            left: 32,
            right: 37,
            top: 75,
            fontFamily: "Inter, sans-serif",
            fontWeight: 400,
            fontSize: 14,
            lineHeight: "23px",
            color: "#6B7280",
            margin: 0,
          }}
        >
          Select an existing Breakdown to use for this project. You can preview it after confirming.
        </p>

        {/* Selection List */}
        <div
          style={{
            position: "absolute",
            left: 32,
            right: 32,
            top: 153.5,
            height: 93,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 8,
            padding: 0,
          }}
        >
          {/* Label */}
          <p
            style={{
              width: 444,
              height: 16,
              fontFamily: "Inter, sans-serif",
              fontWeight: 700,
              fontSize: 12,
              lineHeight: "16px",
              display: "flex",
              alignItems: "center",
              letterSpacing: "0.6px",
              textTransform: "uppercase",
              color: "#6B7280",
              margin: 0,
            }}
          >
            Select Version
          </p>

          {/* Dropdown trigger */}
          <div ref={dropdownRef} style={{ position: "relative", width: 448, height: 69 }}>
            <button
              type="button"
              onClick={() => versions.length > 0 && setShowDropdown((v) => !v)}
              style={{
                width: 448,
                height: 69,
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "flex-start",
                padding: 16,
                background: "#FFFFFF",
                border: "1px solid #E5E7EB",
                borderRadius: 16,
                cursor: versions.length > 0 ? "pointer" : "default",
                boxSizing: "border-box",
              }}
            >
              {dataLoading ? (
                <span style={{ fontFamily: "Inter, sans-serif", fontSize: 14, color: "#9CA3AF" }}>
                  Loading versions…
                </span>
              ) : selectedVersion ? (
                <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 16, width: 238, height: 35, flexShrink: 0 }}>
                  {/* Badge */}
                  <div
                    style={{
                      boxSizing: "border-box",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-start",
                      padding: "4px 10px",
                      width: 36.92,
                      height: 20,
                      background: "#DBEAFE",
                      border: "1px solid rgba(191,219,254,0.5)",
                      borderRadius: 6,
                      flex: "none",
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 700,
                        fontSize: 10,
                        lineHeight: "10px",
                        display: "flex",
                        alignItems: "center",
                        letterSpacing: "0.5px",
                        textTransform: "uppercase",
                        color: "#1D4ED8",
                      }}
                    >
                      {versionBadge(selectedVersion)}
                    </span>
                  </div>
                  {/* Name + subtitle */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", width: 185, height: 35, minWidth: 0, flexShrink: 0 }}>
                    <div
                      style={{
                        width: 185,
                        height: 20,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "flex-start",
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 700,
                        fontSize: 14,
                        lineHeight: "20px",
                        color: "#111827",
                        textAlign: "left",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {selectedVersion.note ?? `Version ${selectedVersion.version}`}
                    </div>
                    <div
                      style={{
                        width: 185,
                        height: 15,
                        paddingTop: 4,
                        fontFamily: "Inter, sans-serif",
                        fontWeight: 500,
                        fontSize: 11,
                        lineHeight: "11px",
                        color: "#6B7280",
                        textAlign: "left",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {versionSubtitle(selectedVersion)}
                    </div>
                  </div>
                </div>
              ) : (
                <span
                  style={{
                    fontFamily: "Inter, sans-serif",
                    fontSize: 14,
                    color: versions.length === 0 ? "#9CA3AF" : "#6B7280",
                  }}
                >
                  {versions.length === 0 ? "No versions found — create a screenplay revision first" : "Select a version…"}
                </span>
              )}

              {/* Margin wrapper → circle indicator */}
              <div style={{ paddingLeft: 16, marginLeft: "auto", width: 48, height: 32, flexShrink: 0 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: selectedVersion ? "#2563EB" : "#F9FAFB",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {selectedVersion ? (
                    <svg width="10.44" height="7.96" viewBox="0 0 10.44 7.96" fill="none">
                      <path d="M1 3.5L4 6.96L9.44 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg width="12" height="7.4" viewBox="0 0 12 7.4" fill="none">
                      <path d="M1 1L6 6.4L11 1" stroke="#9CA3AF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
              </div>
            </button>

            {/* Dropdown list */}
            {showDropdown && versions.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  right: 0,
                  background: "#FFFFFF",
                  border: "1px solid #E5E7EB",
                  borderRadius: 16,
                  boxShadow: "0px 12px 32px rgba(0,0,0,0.12)",
                  zIndex: 50,
                  overflow: "hidden",
                  maxHeight: 220,
                  overflowY: "auto",
                }}
              >
                {versions.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => { setSelectedVersionId(v.id); setShowDropdown(false); }}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "12px 16px",
                      background: selectedVersionId === v.id ? "#EFF6FF" : "#FFFFFF",
                      border: "none",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <div style={{ padding: "4px 8px", background: "#DBEAFE", borderRadius: 6, flexShrink: 0 }}>
                      <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 10, letterSpacing: "0.5px", textTransform: "uppercase", color: "#1D4ED8" }}>
                        {versionBadge(v)}
                      </span>
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 700, fontSize: 14, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {v.note ?? `Version ${v.version}`}
                      </div>
                      <div style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 11, color: "#6B7280", marginTop: 2 }}>
                        {versionSubtitle(v)}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div
          style={{
            position: "absolute",
            left: 32,
            right: 32,
            top: 278,
            height: 40,
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 12,
          }}
        >
          {createError && (
            <p
              style={{
                position: "absolute",
                left: 0,
                bottom: 48,
                margin: 0,
                fontFamily: "Inter, sans-serif",
                fontWeight: 500,
                fontSize: 11,
                lineHeight: "14px",
                color: "#DC2626",
              }}
            >
              {createError}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            style={{
              height: 40,
              padding: "10px 24px",
              borderRadius: 12,
              border: "none",
              background: "transparent",
              fontFamily: "Inter, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              lineHeight: "20px",
              color: "#6B7280",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            disabled={!selectedVersionId || creating || loading}
            style={{
              width: 200,
              height: 40,
              padding: "10px 32px",
              borderRadius: 12,
              border: "none",
              background: !selectedVersionId || creating || loading ? "#E5E7EB" : "#2563EB",
              boxShadow: !selectedVersionId || creating || loading ? "none" : "0px 4px 14px rgba(37,99,235,0.39)",
              fontFamily: "Inter, sans-serif",
              fontWeight: 700,
              fontSize: 14,
              lineHeight: "20px",
              color: !selectedVersionId || creating || loading ? "#9CA3AF" : "#FFFFFF",
              cursor: !selectedVersionId || creating || loading ? "not-allowed" : "pointer",
              transition: "background 0.15s, box-shadow 0.15s",
            }}
          >
            {creating ? "Creating…" : "Confirm Breakdown"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
