"use client";

import { format, parseISO } from "date-fns";
import { ArrowRight, Bell, Check, CheckCheck, Clock, Download, Mail, MapPin, MessageCircle, Moon, Share2, Sun, Users, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStripBoardStore, type StripboardDay } from "@/store/useStripBoardStore";

interface CallSheet {
  id: string;
  name: string;
  from_time?: string;
  to_time?: string;
}

function formatShootLocation(value: unknown): string {
  if (!value) return "";

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value !== "object") {
    return String(value);
  }

  const location = value as Record<string, unknown>;

  const name =
    typeof location.name === "string"
      ? location.name.trim()
      : "";

  const setName =
    typeof location.set_name === "string"
      ? location.set_name.trim()
      : "";

  const nameLine = [name, setName].filter(Boolean).join(" - ");
  if (nameLine) return nameLine;

  return [
    location.address,
    location.city,
    location.state,
    location.pincode,
  ]
    .filter(
      (part): part is string =>
        typeof part === "string" && part.trim().length > 0,
    )
    .map((part) => part.trim())
    .join(", ");
}

interface CallSheetSuccessViewProps {
  day: StripboardDay;
  dayIndex: number;
  castCount: number;
  crewCount: number;
  activeGeneralCall: string;
  location: string;
  totalPages: number;
  enabledBlocks: CallSheet[];
  sceneCSMap: Record<string, string>;
  /** Every other shooting day in this stripboard, so the whole board's progress shows here, not just the one just published. */
  otherDays: StripboardDay[];
  onClose: () => void;
  onDownloadPDF: () => void;
}

function parseSceneLabel(label: string): { locationLine: string } {
  const match = label.match(/^(INT|EXT)[./\s-]+(.+?)(?:\s*[-–]\s*(DAY|NIGHT|DUSK|DAWN|CONTINUOUS|LATER|MORNING|EVENING))?$/i);
  if (match) return { locationLine: `${match[2].trim()} - ${match[1].toUpperCase()}` };
  return { locationLine: label };
}

// Mirrors CallSheetOverlay's getPlacementCallSheetId fallback chain — a scene only
// appears in sceneCSMap once it's been explicitly assigned to a call sheet via
// switchSceneCallSheet, which most scenes never need (only relevant when a day
// has more than one call sheet to disambiguate between).
function resolvePlacementCallSheetId(
  placement: StripboardDay["scenes"][number],
  sceneCSMap: Record<string, string>,
  callSheets: CallSheet[]
): string | undefined {
  const fromMap = sceneCSMap[String(placement.id)];
  if (fromMap && callSheets.some((cs) => cs.id === fromMap)) return fromMap;
  const raw = placement.call_sheet;
  const rawId = typeof raw === "string" ? raw : (raw as any)?.id;
  if (rawId && callSheets.some((cs) => cs.id === rawId)) return rawId;
  const label = placement.breakdown?.scene_label ?? "";
  const nightSheet = callSheets.find((cs) => /night/i.test(cs.name));
  const daySheet = callSheets.find((cs) => /regular|day/i.test(cs.name)) ?? callSheets[0];
  if (/\bNIGHT\b/i.test(label) && nightSheet) return nightSheet.id;
  return daySheet?.id;
}

function formatTime(t: string): string {
  const [h, m] = t.split(":").map(Number);
  if (isNaN(h)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  const display = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${display}:${m.toString().padStart(2, "0")} ${suffix}`;
}

interface DaySummaryCardProps {
  day: StripboardDay;
  dayIndex: number;
  callSheets: CallSheet[];
  sceneCSMap: Record<string, string>;
  location: string;
  /** null when we don't have a live cast count for this day (e.g. a day other than the one just published) — shows a dash instead of a misleading 0. */
  castCount: number | null;
}

function DaySummaryCard({ day, dayIndex, callSheets, sceneCSMap, location, castCount }: DaySummaryCardProps) {
  const dateLabel = day.date ? format(parseISO(day.date), "MMM d, yyyy") : `Day ${dayIndex}`;
  const displayLocation = formatShootLocation(location);
  const locationCount =
    new Set(
      day.scenes
        .map((scene) =>
          formatShootLocation(scene.breakdown?.shoot_location),
        )
        .filter(Boolean),
    ).size || (displayLocation ? 1 : 0);
  const isCompleted = day.status?.toLowerCase() === "completed";

  return (
    <div className="bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1),0_2px_4px_-2px_rgba(0,0,0,0.1)]">
      {/* Card header */}
      <div className="flex items-center justify-between border-b border-[#F3F4F6] px-7 py-4">
        <div>
          <div className="text-[11px] font-semibold uppercase text-[#99A1AF] tracking-[1.65px] leading-[16px] mb-1">
            Shooting Day
          </div>
          <div className="text-[26px] font-extrabold text-[#101828] leading-[26px] tracking-[-0.65px]">
            Day {dayIndex}<span className="text-[#99A1AF] font-light mx-1">·</span>{dateLabel}
          </div>
        </div>
        {isCompleted ? (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B9F8CF] bg-[#F0FDF4]">
            <Check style={{ width: 10, height: 10, color: "#008236", strokeWidth: "2.5px" }} />
            <span className="text-[11px] font-bold uppercase tracking-[0.275px] text-[#008236] leading-[16px]">
              {callSheets.length} Published
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FEE2E2] bg-[#FEF2F2]">
            <span className="text-[11px] font-bold uppercase tracking-[0.275px] text-[#B91C1C] leading-[16px]">
              Not Yet Published
            </span>
          </div>
        )}
      </div>

      {/* Per call-sheet sections */}
      {callSheets.map((cs, csIdx) => {
        const isNight = /night/i.test(cs.name);
        const accentColor = isNight ? "#615FFF" : "#FFB900";
        const iconBg = isNight ? "#EEF2FF" : "#FFFBEB";
        const iconColor = isNight ? "#615FFF" : "#FE9A00";
        const from = formatTime(cs.from_time ?? (isNight ? "19:00" : "07:00"));
        const to = formatTime(cs.to_time ?? (isNight ? "03:00" : "18:00"));
        const scenes = day.scenes.filter(
          (p) => resolvePlacementCallSheetId(p, sceneCSMap, callSheets) === cs.id
        );

        return (
          <div
            key={cs.id}
            className={`flex${csIdx > 0 ? " border-t border-[#F3F4F6]" : ""}`}
          >
            {/* Colored left bar */}
            <div className="w-1 shrink-0 self-stretch" style={{ background: accentColor }} />

            {/* Content */}
            <div className="flex-1 px-6 py-4">
              {/* Call type + time + location row */}
              <div className="flex items-center gap-5 flex-wrap mb-3">
                <div className="flex items-center gap-2">
                  <div className="flex items-center justify-center rounded-full shrink-0"
                    style={{ width: 28, height: 28, background: iconBg }}>
                    {isNight
                      ? <Moon style={{ width: 14, height: 14, color: iconColor }} />
                      : <Sun style={{ width: 14, height: 14, color: iconColor }} />}
                  </div>
                  <span className="text-[14px] font-bold text-[#101828] leading-[21px]">{cs.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock style={{ width: 13, height: 13, color: "#99A1AF", flexShrink: 0 }} />
                  <span className="text-[13px] font-semibold text-[#364153] leading-[20px]">{from}</span>
                  <span className="text-[13px] font-medium text-[#D1D5DC] leading-[20px]">→</span>
                  <span className="text-[13px] font-semibold text-[#364153] leading-[20px]">{to}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin style={{ width: 13, height: 13, color: "#99A1AF", flexShrink: 0 }} />
                  <span className="text-[13px] font-medium text-[#6A7282] leading-[20px]">
                    {displayLocation || "No location"}
                  </span>
                </div>
              </div>

              {/* Scene list */}
              {scenes.length > 0 && (
                <div>
                  <div className="border border-[#F3F4F6] rounded-[10px] overflow-hidden">
                    {scenes.slice(0, 5).map((placement, i) => {
                      const sc = placement.breakdown;
                      if (!sc) return null;
                      const { locationLine } = parseSceneLabel(sc.scene_label);
                      const isExt = /\bEXT\b/i.test(sc.scene_label);
                      const isNightScene = /\bNIGHT\b/i.test(sc.scene_label);
                      const numColor = isNightScene ? "#615FFF" : "#101828";
                      const sceneCount = scenes.slice(0, 5).length;

                      return (
                        <div
                          key={placement.id}
                          className="flex items-center gap-2 px-[10px] py-[6px]"
                          style={{
                            background: i % 2 === 0 ? "#FFFFFF" : "rgba(249,250,251,0.6)",
                            borderBottom: i < sceneCount - 1 ? "1px solid #F3F4F6" : "none",
                            height: i === sceneCount - 1 ? 30 : 31,
                          }}
                        >
                          {/* Scene number */}
                          <div className="flex items-center justify-center shrink-0 tabular-nums"
                            style={{ width: 20, height: 18 }}>
                            <span className="text-[12px] font-black text-center leading-[18px]"
                              style={{ color: numColor }}>{sc.scene_number}</span>
                          </div>
                          {/* Separator */}
                          <div className="shrink-0 bg-[#E5E7EB]" style={{ width: 1, height: 12 }} />
                          {/* Scene name */}
                          <span className="flex-1 min-w-0 truncate text-[12px] font-medium text-[#4A5565] leading-[18px]">
                            {locationLine}
                          </span>
                          {/* Badges */}
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-[9px] font-bold leading-[14px] tracking-[0.225px] px-[6px] py-[2px] rounded"
                              style={{ background: "#F3F4F6", color: "#6A7282" }}>
                              {isExt ? "EXT" : "INT"}
                            </span>
                            <span className="text-[9px] font-bold leading-[14px] tracking-[0.225px] px-[6px] py-[2px] rounded"
                              style={isNightScene
                                ? { background: "#EEF2FF", color: "#615FFF" }
                                : { background: "#FFFBEB", color: "#E17100" }}>
                              {isNightScene ? "NIGHT" : "DAY"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Cast & Locations chips */}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-[#F9FAFB]">
                      <Users style={{ width: 12, height: 12, color: "#99A1AF", flexShrink: 0 }} />
                      <span className="text-[11px] font-medium text-[#6A7282] leading-[16px]">Cast</span>
                      <span className="text-[12px] font-bold text-[#101828] leading-[18px]">{castCount ?? "—"}</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-[#F9FAFB]">
                      <MapPin style={{ width: 12, height: 12, color: "#99A1AF", flexShrink: 0 }} />
                      <span className="text-[11px] font-medium text-[#6A7282] leading-[16px]">Locations</span>
                      <span className="text-[12px] font-bold text-[#101828] leading-[18px]">{locationCount}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function CallSheetSuccessView({
  day,
  dayIndex,
  castCount,
  crewCount,
  location,
  enabledBlocks,
  sceneCSMap,
  otherDays,
  onClose,
  onDownloadPDF,
}: CallSheetSuccessViewProps) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();
  const resetStripboard = useStripBoardStore((s) => s.reset);

  function handleTrackStatus() {
    // Force a fresh refetch of stripboard/call-sheet/screenplay data instead of
    // showing whatever this in-memory store happened to still be holding from
    // before the publish (it isn't cleared by a soft navigation on its own).
    resetStripboard();
    router.push("/schedule/shooting-days");
  }

  const callSheets = enabledBlocks.length > 0
    ? enabledBlocks
    : [{ id: "regular", name: "Regular", from_time: "07:00", to_time: "18:00" }];

  const sortedOtherDays = [...otherDays].sort((a, b) => a.day - b.day);

  function otherDayLocation(otherDay: StripboardDay): string {
    const names = otherDay.scenes
      .map((scene) =>
        formatShootLocation(scene.breakdown?.shoot_location),
      )
      .filter(Boolean);

    return names[0] ?? formatShootLocation(location);
  }

  function handleShareLink() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }).catch(() => {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <div className="flex flex-col h-full bg-[#F9FAFB]">

      {/* ── Blue header ── */}
      <div className="relative bg-[#4880FF] text-white flex-shrink-0" style={{ height: 220 }}>
        {/* Radial glow overlay */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_white_0%,_transparent_70%)]" />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute z-20 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 transition-all cursor-pointer"
          style={{ top: 16, right: 16, width: 32, height: 32 }}
          title="Close"
        >
          <X className="w-4 h-4 text-white" />
        </button>

        {/* Centered content */}
        <div className="relative z-10 flex flex-col items-center justify-center h-full gap-0">
          {/* Check icon */}
          <div className="flex items-center justify-center bg-white rounded-full mb-6 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1),0_8px_10px_-6px_rgba(0,0,0,0.1)]"
            style={{ width: 64, height: 64 }}>
            <Check className="text-[#4880FF]" style={{ width: 32, height: 32, strokeWidth: "5.33px" }} />
          </div>
          <h1 className="text-[30px] font-black uppercase tracking-[1.5px] text-white leading-[36px] text-center mb-2">
            Call Sheet Published
          </h1>
          <p className="text-[16px] font-semibold text-[#DBEAFE] text-center leading-[24px]">
            Successfully distributed to all the recipients
          </p>
        </div>
      </div>

      {/* ── Scrollable body ── */}
      <div
        id="call-sheet-printable"
        className="flex-1 overflow-y-auto"
        style={{ scrollbarWidth: "thin" }}
      >
        {/* Centered content wrapper — channels strip and card share the same 768px container */}
        <div className="flex justify-center px-6 pb-8">
          <div style={{ width: 768, maxWidth: "100%", paddingTop: 24 }}>

            {/* Distribution channels strip */}
            <div style={{
              background: "#F9FAFB",
              borderTop: "1px solid #F3F4F6",
              padding: "16px 24px",
              height: 57,
              boxSizing: "border-box",
            }}>
              <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", gap: 16 }}>
                {[
                  { label: "Web Notifications", bg: "#DBEAFE", Icon: Bell, color: "#4880FF" },
                  { label: "Email (PDF Attached)", bg: "#F3E8FF", Icon: Mail, color: "#9810FA" },
                  { label: "SMS Alerts", bg: "#FFEDD4", Icon: MessageCircle, color: "#F54900" },
                  { label: "WhatsApp", bg: "#FFEDD4", Icon: MessageCircle, color: "#F54900" },
                ].map(({ label, bg, Icon, color }) => (
                  <div key={label} style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 24, height: 24, background: bg, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon style={{ width: 12, height: 12, color }} />
                    </div>
                    <span style={{ fontFamily: "Poppins, Inter, sans-serif", fontWeight: 700, fontSize: 12, lineHeight: "16px", color: "#4A5565" }}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Day summary cards — the just-published day first, then every other shooting day in the board */}
            <div className="flex flex-col gap-4">
              <DaySummaryCard
                day={day}
                dayIndex={dayIndex}
                callSheets={callSheets}
                sceneCSMap={sceneCSMap}
                location={location}
                castCount={castCount}
              />
              {sortedOtherDays.map((otherDay) => (
                <DaySummaryCard
                  key={otherDay.id}
                  day={otherDay}
                  dayIndex={otherDay.day}
                  callSheets={otherDay.call_sheets.length > 0 ? otherDay.call_sheets : callSheets}
                  sceneCSMap={{}}
                  location={otherDayLocation(otherDay)}
                  castCount={null}
                />
              ))}
            </div>

            {/* Action buttons
            <div className="relative flex mt-6" style={{ height: 58 }}>
              <button
                onClick={onDownloadPDF}
                className="absolute flex items-center justify-center gap-2 bg-white border border-[#E5E7EB] rounded-[14px] shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] hover:border-[#4880FF] hover:text-[#4880FF] transition-all cursor-pointer group"
                style={{ left: 0, top: 0, width: 376, height: 58 }}
              >
                <Download style={{ width: 18, height: 18, color: "#99A1AF" }} className="group-hover:text-[#4880FF] transition-colors" />
                <span className="text-[16px] font-bold text-[#364153] leading-[24px] group-hover:text-[#4880FF] transition-colors"
                  style={{ fontFamily: "Poppins, Inter, sans-serif" }}>
                  Download PDF Report
                </span>
              </button>
              <button
                onClick={handleShareLink}
                className="absolute flex items-center justify-center gap-2 bg-white border border-[#E5E7EB] rounded-[14px] shadow-[0_1px_3px_rgba(0,0,0,0.1),0_1px_2px_-1px_rgba(0,0,0,0.1)] hover:border-[#4880FF] hover:text-[#4880FF] transition-all cursor-pointer group"
                style={{ left: 392, top: 0, width: 376, height: 58 }}
              >
                {copied ? (
                  <>
                    <CheckCheck style={{ width: 18, height: 18, color: "#16A34A" }} />
                    <span className="text-[16px] font-bold text-[#16A34A] leading-[24px]"
                      style={{ fontFamily: "Poppins, Inter, sans-serif" }}>Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 style={{ width: 18, height: 18, color: "#99A1AF" }} className="group-hover:text-[#4880FF] transition-colors" />
                    <span className="text-[16px] font-bold text-[#364153] leading-[24px] group-hover:text-[#4880FF] transition-colors"
                      style={{ fontFamily: "Poppins, Inter, sans-serif" }}>
                      Share Report Link
                    </span>
                  </>
                )}
              </button>
            </div> */}

            {/* Track Status button */}
            <div className="flex justify-center mt-6 mb-2">
              <button
                onClick={handleTrackStatus}
                className="flex items-center justify-center gap-3 text-white cursor-pointer transition-all active:scale-[0.99] w-full"
                style={{
                  height: 68,
                  background: "#4880FF",
                  boxShadow: "0px 10px 15px -3px rgba(190,219,255,0.5), 0px 4px 6px -4px rgba(190,219,255,0.5)",
                  borderRadius: 14,
                }}
              >
                <span className="text-[18px] font-bold uppercase tracking-[0.9px] leading-[28px]"
                  style={{ fontFamily: "Poppins, Inter, sans-serif" }}>
                  Track Status
                </span>
                <ArrowRight style={{ width: 20, height: 20, strokeWidth: "1.67px" }} />
              </button>
            </div>

          </div>
        </div>
      </div>

      {/* ── Fixed footer ── */}
      <div className="flex-shrink-0 bg-white border-t border-[#E5E7EB] px-6 py-4">
        <button
          onClick={onClose}
          className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <span className="text-[16px] font-extrabold text-[#6A7282] leading-[20px] text-center"
            style={{ fontFamily: "Inter, sans-serif" }}>
            Return to Dashboard
          </span>
          <ArrowRight style={{ width: 16, height: 16, color: "#6A7282", strokeWidth: "1.33px" }} />
        </button>
      </div>

    </div>
  );
}