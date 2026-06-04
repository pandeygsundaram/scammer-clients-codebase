"use client";

import { useEffect, useRef, useState } from "react";
import { X, Search, Check, Calendar, MessageCircle } from "lucide-react";
import { useGetTalentsQuery } from "@/features/audition/lib/api/queries";
import { addMonths, format } from "date-fns";
import AvailabilityCalendarPopup from "@/components/schedule/stripboard/AvailabilityCalendarPopup";
import TalentChatPopup from "@/components/schedule/stripboard/TalentChatPopup";

interface TalentBudgetPickerProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (selectedTalents: any[]) => void;
  onOpenChat?: (talent: any) => void;
}

function availabilityStatus(seed: string, dayNum: number): "available" | "tentative" | "booked" | "leave" {
  const base = seed.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const v = (base + dayNum * 17) % 10;
  if (v < 4) return "available";
  if (v < 6) return "tentative";
  if (v < 8) return "booked";
  return "leave";
}

function availabilityColor(status: "available" | "tentative" | "booked" | "leave") {
  if (status === "available") return "bg-emerald-400 text-white";
  if (status === "tentative") return "bg-amber-400 text-zinc-900";
  if (status === "booked") return "bg-red-400 text-white";
  return "bg-zinc-400 text-white";
}

export default function TalentBudgetPicker({ open, onClose, onConfirm, onOpenChat }: TalentBudgetPickerProps) {
  const pickerContainerRef = useRef<HTMLDivElement | null>(null);
  const [search, setSearch] = useState("");
  const [pickerType, setPickerType] = useState<"All" | "cast" | "crew">("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [monthOffsetByTalent, setMonthOffsetByTalent] = useState<Record<string, number>>({});
  const [activeCalendarTalentId, setActiveCalendarTalentId] = useState<string | null>(null);
  const [calendarAnchor, setCalendarAnchor] = useState<{ left: number; top: number } | null>(null);
  const [activeChatTalentId, setActiveChatTalentId] = useState<string | null>(null);
  const [pickerBounds, setPickerBounds] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  useEffect(() => {
    function syncBounds() {
      const rect = pickerContainerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPickerBounds({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });
    }
    if (!open) return;
    syncBounds();
    window.addEventListener("resize", syncBounds);
    window.addEventListener("scroll", syncBounds, true);
    return () => {
      window.removeEventListener("resize", syncBounds);
      window.removeEventListener("scroll", syncBounds, true);
    };
  }, [open]);

  const { data: talentData, isLoading: talentLoading } = useGetTalentsQuery({
    page: 1,
    search: search || undefined,
    user_type: pickerType === "All" ? undefined : pickerType,
  });

  const talents: any[] = talentData?.data?.results ?? [];

  function toggleSelect(talent: any) {
    const id = String(talent.id);
    const wasSelected = selected.has(id);
    const next = new Set(selected);
    if (wasSelected) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelected(next);
    if (!wasSelected) onConfirm([talent]);
  }

  if (!open) return null;

  const activeCalendarTalent = activeCalendarTalentId
    ? talents.find((t: any) => String(t.id) === activeCalendarTalentId) ?? null
    : null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/10 backdrop-blur-[1px] p-6 flex items-start justify-center">
      <div ref={pickerContainerRef} className="w-full max-w-[780px] h-[700px] rounded-2xl border border-zinc-200 bg-white shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-zinc-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold text-zinc-900 leading-tight">Master Budget 1</p>
              <p className="text-xs text-zinc-500">Select and manage cast crew allocation for this schedule</p>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-full flex items-center justify-center hover:bg-zinc-100 transition cursor-pointer"
            >
              <X className="h-4 w-4 text-zinc-500" />
            </button>
          </div>
          <div className="relative mt-3">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
            <input
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              className="w-full pl-8 pr-3 h-9 text-sm bg-zinc-50 border border-zinc-200 rounded-lg outline-none focus:bg-white focus:border-blue-300 transition"
            />
          </div>
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              onClick={() => setPickerType("All")}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border ${pickerType === "All" ? "bg-zinc-900 text-white border-zinc-900" : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100"}`}
            >
              All
            </button>
            {Array.from(new Set(talents.map((t: any) => t.user?.department).filter(Boolean))).slice(0, 7).map((dept) => (
              <span key={String(dept)} className="px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border border-zinc-200 text-zinc-600 bg-white">
                {String(dept)}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-5 pt-3">
          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            {talentLoading ? "Loading…" : `${talents.length} Results`}
          </span>
          <button
            onClick={() => setSelected(new Set(talents.map((t) => String(t.id))))}
            className="text-[11px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider cursor-pointer"
          >
            Select All
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {talentLoading ? (
            <div className="flex items-center justify-center h-full text-sm text-zinc-400">Loading…</div>
          ) : talents.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-zinc-400">No results found</div>
          ) : talents.map((talent: any) => {
            const id = String(talent.id);
            const isSelected = selected.has(id);
            const photo = talent.image || null;
            const name = talent.screen_name || "Unnamed";
            const role = talent.user?.department ?? (talent.user_type === "cast" ? "Cast" : talent.user_type === "crew" ? "Crew" : talent.user_type ?? "—");
            const initials = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

            return (
              <div
                key={id}
                onClick={() => toggleSelect(talent)}
                className={`rounded-xl border p-2 bg-white cursor-pointer transition-all ${isSelected ? "border-blue-300 bg-blue-50/20" : "border-zinc-200 hover:border-blue-200"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-full overflow-hidden bg-zinc-100 ring-1 ring-zinc-200 shrink-0 flex items-center justify-center">
                      {photo
                        ? <img src={photo} alt={name} className="h-full w-full object-cover" />
                        : <span className="text-xs font-bold text-zinc-500">{initials}</span>
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-zinc-900 truncate">{name}</p>
                      <p className="text-[12px] font-medium text-zinc-600 truncate">{role}</p>
                    </div>
                    <div className="w-px h-6 bg-zinc-200 mx-1" />
                    <div className="flex items-center gap-2 text-zinc-400 ml-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                          setCalendarAnchor({ left: rect.left + rect.width / 2, top: rect.bottom });
                          setActiveCalendarTalentId((prev) => (prev === id ? null : id));
                        }}
                        className={`h-6 w-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                          activeCalendarTalentId === id
                            ? "bg-zinc-800 text-white"
                            : "hover:bg-zinc-100 hover:text-zinc-700"
                        }`}
                        title="View calendar"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveChatTalentId((prev) => (prev === id ? null : id));
                          onOpenChat?.(talent);
                        }}
                        className={`relative h-7 w-7 rounded-full flex items-center justify-center transition-all ${
                          activeChatTalentId === id
                            ? "bg-blue-500 text-white"
                            : "text-zinc-400 hover:text-blue-600 hover:bg-blue-100/50"
                        }`}
                        title={activeChatTalentId === id ? "Close chat" : "Open chat"}
                      >
                        <MessageCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className={`h-7 w-7 rounded-md border flex items-center justify-center shrink-0 ${isSelected ? "bg-zinc-900 border-zinc-900" : "bg-white border-zinc-300"}`}>
                    {isSelected && <Check className="h-4 w-4 text-white" />}
                  </div>
                </div>

                <div className="mt-2 pt-2 border-t border-zinc-100">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-wider">
                        {format(
                          addMonths(
                            new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                            monthOffsetByTalent[id] ?? 0
                          ),
                          "MMM yyyy"
                        )}
                      </span>
                      <div className="inline-flex items-center rounded-md border border-zinc-200 bg-white overflow-hidden">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMonthOffsetByTalent((prev) => ({ ...prev, [id]: (prev[id] ?? 0) - 1 }));
                          }}
                          className="h-4.5 w-4.5 text-[10px] font-bold text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 leading-none cursor-pointer"
                          aria-label="Previous month"
                        >
                          &lt;
                        </button>
                        <div className="h-4.5 w-px bg-zinc-200" />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setMonthOffsetByTalent((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
                          }}
                          className="h-4.5 w-4.5 text-[10px] font-bold text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 leading-none cursor-pointer"
                          aria-label="Next month"
                        >
                          &gt;
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-bold text-zinc-500">
                      <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-[1px] bg-emerald-400" />Available</span>
                      <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-[1px] bg-amber-400" />Tentative</span>
                      <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-[1px] bg-red-400" />Booked</span>
                      <span className="inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-[1px] bg-zinc-400" />On Leave</span>
                    </div>
                  </div>
                  <div className="flex gap-[1px] w-full">
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
                      const status = availabilityStatus(id, d);
                      const rowMonth = addMonths(
                        new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                        monthOffsetByTalent[id] ?? 0
                      );
                      const dayDate = new Date(rowMonth.getFullYear(), rowMonth.getMonth(), d);
                      const now = new Date();
                      const isToday =
                        dayDate.getDate() === now.getDate() &&
                        dayDate.getMonth() === now.getMonth() &&
                        dayDate.getFullYear() === now.getFullYear();
                      const label = `${format(rowMonth, "MMM")} ${d} — ${
                        status.charAt(0).toUpperCase() + status.slice(1)
                      }`;
                      return (
                        <div
                          key={`${id}-${d}`}
                          title={label}
                          className={`flex-1 h-[14px] rounded-[1px] flex items-center justify-center text-[8px] font-bold tabular-nums select-none transition-all ${
                            availabilityColor(status)
                          } ${
                            isToday
                              ? "ring-2 ring-zinc-900 ring-offset-[1px] z-10 scale-110"
                              : ""
                          }`}
                        >
                          {d}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* <div className="px-5 pb-4 text-[10px] text-zinc-500 font-medium">
          Selected members are added to call sheet automatically.
        </div> */}
      </div>

      <AvailabilityCalendarPopup
        open={Boolean(activeCalendarTalentId && activeCalendarTalent)}
        anchor={calendarAnchor}
        talent={
          activeCalendarTalent
            ? {
                id: String(activeCalendarTalent.id),
                name: activeCalendarTalent.screen_name || "Unnamed",
                role:
                  activeCalendarTalent.user?.department ??
                  (activeCalendarTalent.user_type === "cast"
                    ? "Cast"
                    : activeCalendarTalent.user_type === "crew"
                    ? "Crew"
                    : activeCalendarTalent.user_type ?? "—"),
                image: activeCalendarTalent.image || null,
              }
            : null
        }
        initialMonthOffset={activeCalendarTalentId ? (monthOffsetByTalent[activeCalendarTalentId] ?? 0) : 0}
        onClose={() => setActiveCalendarTalentId(null)}
      />

      <TalentChatPopup
        open={Boolean(activeChatTalentId)}
        talent={
          activeChatTalentId
            ? (() => {
                const t = talents.find((tal: any) => String(tal.id) === activeChatTalentId);
                if (!t) return null;
                return {
                  id: String(t.id),
                  name: t.screen_name || "Unnamed",
                  role:
                    t.user?.department ??
                    (t.user_type === "cast" ? "Cast" : t.user_type === "crew" ? "Crew" : t.user_type ?? "—"),
                  image: t.image || null,
                };
              })()
            : null
        }
        contextBounds={pickerBounds}
        onClose={() => setActiveChatTalentId(null)}
      />
    </div>
  );
}
