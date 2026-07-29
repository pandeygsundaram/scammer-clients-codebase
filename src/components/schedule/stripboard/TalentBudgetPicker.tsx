"use client";

import { useEffect, useState } from "react";
import { X, Search, Check, Calendar, MessageCircle } from "lucide-react";
import { format, addMonths } from "date-fns";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import AvailabilityCalendarPopup, {
  AVAILABILITY_LEGEND,
  getAvailabilityStatus,
  statusClasses,
  type DayAvailability,
} from "@/components/schedule/stripboard/AvailabilityCalendarPopup";
import { useBookingChatStore } from "@/store/useBookingChatStore";

interface TalentBudgetPickerProps {
  open: boolean;
  /** "talent" = user-list API, "budget" = budget-listing API */
  mode?: "talent" | "budget";
  selectionMode?: "multiple" | "single";
  confirmLabel?: string;
  movieId?: string;
  onClose: () => void;
  onConfirm: (selectedTalents: any[]) => void | Promise<void>;
  onOpenChat?: (talent: any) => void;
}

export default function TalentBudgetPicker({
  open,
  mode = "talent",
  selectionMode = "multiple",
  confirmLabel,
  movieId,
  onClose,
  onConfirm,
  onOpenChat,
}: TalentBudgetPickerProps) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("All");
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [talents, setTalents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [monthOffsetByTalent, setMonthOffsetByTalent] = useState<Record<string, number>>({});
  const [activeCalendarTalentId, setActiveCalendarTalentId] = useState<string | null>(null);
  const [calendarAnchor, setCalendarAnchor] = useState<{ left: number; top: number } | null>(null);

  // Real chat: opening a row's chat pushes a window onto the global booking-chat
  // dock (same WebSocket engine as "Chat with Studio" / booking chats). `panels`
  // is read so a row highlights while its chat window is open.
  const openChat = useBookingChatStore((s) => s.open);
  const chatPanels = useBookingChatStore((s) => s.panels);

  // Talent-mode rows carry the auth User id directly on `id` (it's posted as the
  // `user` FK when adding cast), and may be a talent, agency, or marketing user.
  // Budget-mode rows key `id` to a budget line, so prefer an explicit user id
  // when the row exposes one.
  function chatUserId(talent: any) {
    return String(
      talent.user_id ??
        talent.user_account ??
        (typeof talent.user === "string" ? talent.user : talent.user?.id) ??
        talent.id,
    );
  }

  function handleOpenChat(talent: any) {
    // Agency/marketing users aren't in the talent database, so `preResolved`
    // skips that lookup and chats with the user directly for every type.
    openChat({
      userId: chatUserId(talent),
      name: talent.name || talent.full_name || talent.screen_name || "Unnamed",
      image: talent.image || undefined,
      userType: talent.user_type,
      preResolved: true,
    });
    onOpenChat?.(talent);
  }

  // Department pills are only backed by a real filter for talent mode (the
  // user-list endpoint accepts `&department=<id>`); budget-listing has no
  // confirmed department param, so budget mode never shows the pill row.
  useEffect(() => {
    if (!open || mode !== "talent") return;
    apiClient.get(DJANGO_STRIPBOARD.departmentList())
      .then((res: any) => {
        const raw = res?.data?.data ?? res?.data ?? res;
        setDepartments((raw?.results ?? []).map((d: any) => ({ id: String(d.id), name: d.name })));
      })
      .catch(() => setDepartments([]));
  }, [open, mode]);

  useEffect(() => {
    if (!open) return;
    if (mode === "budget" && !movieId) { setLoading(false); setTalents([]); return; }
    setLoading(true);
    const url = mode === "budget"
      ? DJANGO_STRIPBOARD.budgetListing(movieId!)
      : DJANGO_STRIPBOARD.userList("cast", departmentFilter !== "All" ? departmentFilter : undefined);

    apiClient.get(url)
      .then((res: any) => {
        const raw = res?.data?.data ?? res?.data ?? res;
        if (mode === "budget") {
          setTalents(raw?.cast ?? []);
        } else {
          setTalents(Array.isArray(raw) ? raw : []);
        }
      })
      .catch(() => setTalents([]))
      .finally(() => setLoading(false));
  }, [open, mode, movieId, departmentFilter]);

  useEffect(() => {
    if (!open) {
      setSearch("");
      setDepartmentFilter("All");
      setSelected(new Set());
    }
  }, [open]);

  const filtered = talents.filter((t) => {
    const name = t.name ?? t.full_name ?? t.screen_name ?? "";
    const dept = t.department ?? t.subdepartment ?? "";
    return `${name} ${dept}`.toLowerCase().includes(search.toLowerCase());
  });

  function toggleSelect(talent: any) {
    const id = String(talent.id);

    if (selectionMode === "single") {
      setSelected((current) =>
        current.has(id) ? new Set() : new Set([id]),
      );
      return;
    }

    const next = new Set(selected);

    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }

    setSelected(next);
  }

  function toggleSelectAll() {
    const filteredIds = filtered.map((talent) => String(talent.id));
    const allFilteredSelected =
      filteredIds.length > 0 &&
      filteredIds.every((id) => selected.has(id));

    const next = new Set(selected);

    if (allFilteredSelected) {
      filteredIds.forEach((id) => next.delete(id));
    } else {
      filteredIds.forEach((id) => next.add(id));
    }

    setSelected(next);
  }

  async function handleAddSelectedCast() {
    const selectedTalents = talents.filter((talent) =>
      selected.has(String(talent.id)),
    );

    if (selectedTalents.length === 0 || confirming) return;

    setConfirming(true);
    try {
      await onConfirm(
        selectionMode === "single"
          ? selectedTalents.slice(0, 1)
          : selectedTalents,
      );
    } finally {
      setConfirming(false);
    }
  }

  if (!open) return null;

  const activeCalendarTalent = activeCalendarTalentId
    ? filtered.find((t: any) => String(t.id) === activeCalendarTalentId) ?? null
    : null;

  const allFilteredSelected =
    filtered.length > 0 &&
    filtered.every((talent) => selected.has(String(talent.id)));

  const selectedCount = selected.size;

  const title = mode === "budget" ? "Approved Budget List" : "Talent Database";
  const subtitle =
    selectionMode === "single"
      ? "Select one artist for the selected character"
      : mode === "budget"
        ? "Select cast from your approved budget"
        : "Select and manage cast allocation for this schedule";

  return (
    <div className="fixed inset-0 z-[60] bg-black/10 backdrop-blur-[1px] p-6 flex items-start justify-center">
      <div className="w-full max-w-[780px] h-[700px] rounded-2xl border border-zinc-200 bg-white shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-zinc-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold text-zinc-900 leading-tight">{title}</p>
              <p className="text-xs text-zinc-500">{subtitle}</p>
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
          {departments.length > 0 && (
            <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => setDepartmentFilter("All")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border cursor-pointer transition ${
                  departmentFilter === "All"
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                }`}
              >
                All
              </button>
              {departments.slice(0, 7).map((dept) => (
                <button
                  key={dept.id}
                  onClick={() => setDepartmentFilter(dept.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border cursor-pointer transition ${
                    departmentFilter === dept.id
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-100"
                  }`}
                >
                  {dept.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between px-5 pt-3">
          <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
            {loading ? "Loading…" : `${filtered.length} Results`}
          </span>
          <div className="flex items-center gap-2">
            {/* <button
              type="button"
              onClick={toggleSelectAll}
              disabled={loading || filtered.length === 0}
              className="text-[11px] font-bold text-blue-600 hover:text-blue-700 uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            >
              {allFilteredSelected ? "Deselect All" : "Select All"}
            </button> */}

            {selectedCount > 0 && (
              <button
                type="button"
                onClick={handleAddSelectedCast}
                disabled={confirming}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {confirming
                  ? "Saving..."
                  : selectionMode === "single"
                    ? confirmLabel ?? "Select Artist"
                    : `Add ${selectedCount} Cast`}
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3 space-y-2">
          {loading ? (
            <div className="flex items-center justify-center h-full text-sm text-zinc-400">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center h-full text-sm text-zinc-400">No results found</div>
          ) : filtered.map((talent: any) => {
            const id = String(talent.id);
            const isSelected = selected.has(id);
            const photo = talent.image || null;
            const name = talent.name || talent.full_name || talent.screen_name || "Unnamed";
            const dept = talent.department ?? talent.subdepartment ?? "—";
            const inits = name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

            // Availability map for the calendar strip (real API data, keyed by yyyy-MM-dd)
            const availMap: Record<string, DayAvailability> = talent.availability ?? {};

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
                        : <span className="text-xs font-bold text-zinc-500">{inits}</span>
                      }
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-zinc-900 truncate">{name}</p>
                      <p className="text-[12px] font-medium text-zinc-600 truncate">{dept}</p>
                    </div>
                    <div className="w-px h-6 bg-zinc-200 mx-1" />
                    <div className="flex items-center gap-2 text-zinc-400 ml-1">
                      {/* <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
                          setCalendarAnchor({ left: rect.left + rect.width / 2, top: rect.bottom });
                          setActiveCalendarTalentId((prev) => (prev === id ? null : id));
                        }}
                        className={`h-6 w-6 rounded-full flex items-center justify-center transition cursor-pointer ${
                          activeCalendarTalentId === id ? "bg-zinc-800 text-white" : "hover:bg-zinc-100 hover:text-zinc-700"
                        }`}
                        title="View calendar"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                      </button> */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenChat(talent);
                        }}
                        className={`relative h-7 w-7 rounded-full flex items-center justify-center transition-all ${
                          chatPanels.some((p) => p.target.userId === chatUserId(talent)) ? "bg-blue-500 text-white" : "text-zinc-400 hover:text-blue-600 hover:bg-blue-100/50"
                        }`}
                        title="Open chat"
                      >
                        <MessageCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className={`h-7 w-7 rounded-md border flex items-center justify-center shrink-0 ${isSelected ? "bg-zinc-900 border-zinc-900" : "bg-white border-zinc-300"}`}>
                    {isSelected && <Check className="h-4 w-4 text-white" />}
                  </div>
                </div>

                {/* Availability strip */}
                {Object.keys(availMap).length > 0 && (
                  <div className="mt-2 pt-2 border-t border-zinc-100">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5">
                        <div className="inline-flex items-center rounded-md border border-zinc-200 bg-white overflow-hidden">
                          <button
                            onClick={(e) => { e.stopPropagation(); setMonthOffsetByTalent((prev) => ({ ...prev, [id]: (prev[id] ?? 0) - 1 })); }}
                            className="h-4.5 w-4.5 text-[10px] font-bold text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 leading-none cursor-pointer"
                          >&lt;</button>
                            <div className="h-4.5 w-px bg-zinc-200" />

                          <span className="text-[10px] px-2 font-bold text-zinc-600 uppercase tracking-wider">
                            {format(
                              addMonths(new Date(new Date().getFullYear(), new Date().getMonth(), 1), monthOffsetByTalent[id] ?? 0),
                              "MMM yyyy"
                            )}
                          </span>
                        
                          <div className="h-4.5 w-px bg-zinc-200" />
                          <button
                            onClick={(e) => { e.stopPropagation(); setMonthOffsetByTalent((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 })); }}
                            className="h-4.5 w-4.5 text-[10px] font-bold text-zinc-500 hover:text-zinc-800 hover:bg-zinc-50 leading-none cursor-pointer"
                          >&gt;</button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] font-bold text-zinc-500">
                        {AVAILABILITY_LEGEND.map((entry) => (
                          <span key={entry.status} className="inline-flex items-center gap-1">
                            <span className={`w-1.5 h-1.5 rounded-[1px] ${entry.dot}`} />
                            {entry.label}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-[1px] w-full">
                      {Array.from({ length: 31 }, (_, i) => {
                        const rowMonth = addMonths(new Date(new Date().getFullYear(), new Date().getMonth(), 1), monthOffsetByTalent[id] ?? 0);
                        const dayDate = new Date(rowMonth.getFullYear(), rowMonth.getMonth(), i + 1);
                        const dateStr = format(dayDate, "yyyy-MM-dd");
                        const status = getAvailabilityStatus(dayDate, availMap[dateStr]);
                        const isToday = dateStr === format(new Date(), "yyyy-MM-dd");
                        return (
                          <div
                            key={i}
                            title={`${dateStr} — ${status}`}
                            className={`flex-1 h-[14px] rounded-[1px] flex items-center justify-center text-[8px] font-bold tabular-nums select-none transition-all ${statusClasses(status)} ${isToday ? "ring-2 ring-zinc-900 ring-offset-[1px] z-10 scale-110" : ""}`}
                          >
                            {i + 1}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <AvailabilityCalendarPopup
        open={Boolean(activeCalendarTalentId && activeCalendarTalent)}
        anchor={calendarAnchor}
        talent={
          activeCalendarTalent
            ? {
                id: String(activeCalendarTalent.id),
                name: activeCalendarTalent.name || activeCalendarTalent.full_name || "Unnamed",
                role: activeCalendarTalent.department ?? "—",
                image: activeCalendarTalent.image || null,
                availability: activeCalendarTalent.availability ?? undefined,
              }
            : null
        }
        initialMonthOffset={activeCalendarTalentId ? (monthOffsetByTalent[activeCalendarTalentId] ?? 0) : 0}
        onClose={() => setActiveCalendarTalentId(null)}
      />
    </div>
  );
}