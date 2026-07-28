"use client";

import { format, parseISO } from "date-fns";
import {
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleX,
  FileText,
  Mail,
  MapPin,
  MoreVertical,
  Palette,
  Pencil,
  Search,
  Smartphone,
  Sun,
  Users,
  Video,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { StripboardDay } from "@/store/useStripBoardStore";

interface Props {
  day: StripboardDay;
  dayIndex: number;
  location: string;
  v2Day?: any;
  onClose: () => void;
  onEdit: () => void;
  onCancelShootDay?: () => void;
}

type MemberFilter = "ALL" | "CONFIRMED" | "PENDING";

type MemberRow = {
  id: string;
  name: string;
  role: string;
  image?: string | null;
  status: string;
  activity: string;
  via: "app" | "email" | "sms";
};

const DEFAULT_CALL_SHEETS = [
  { id: "regular-call", name: "Regular Call", from_time: "07:00", to_time: "18:00" },
  { id: "night-call", name: "Night Call", from_time: "19:00", to_time: "03:00" },
];

function fmtTime(value?: string): string {
  if (!value) return "-";
  const [hoursText, minutesText = "00"] = value.split(":");
  const hours = Number(hoursText);
  if (Number.isNaN(hours)) return value;
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutesText.padStart(2, "0")} ${suffix}`;
}

function statusConfig(status?: string) {
  const normalized = (status ?? "planned").toLowerCase().replaceAll("_", " ");
  if (normalized === "completed") return { label: "Completed", bg: "#16A34A" };
  if (normalized === "cancelled") return { label: "Shoot Cancel", bg: "#DC2626" };
  if (normalized.includes("progress")) return { label: "In Progress", bg: "#2563EB" };
  return { label: "Planned", bg: "#7C3AED" };
}

function memberStatus(row: any): string {
  const raw =
    row?.status ??
    row?.latest_status?.status ??
    row?.latest_status ??
    row?.order?.status ??
    "pending";
  return String(raw).toLowerCase();
}

function memberActivity(row: any): string {
  const events = Array.isArray(row?.workflow_events) ? row.workflow_events : [];
  const orderEvents = Array.isArray(row?.order?.activity_log) ? row.order.activity_log : [];
  const lastEvent = events.at(-1) ?? orderEvents.at(-1);
  const dateValue =
    row?.latest_status?.created_at ??
    lastEvent?.created_at ??
    row?.order?.updated_at ??
    row?.order?.created_at;

  if (!dateValue) return "-";
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? "-" : format(date, "hh:mm a");
}

function normalizeStatusLabel(status: string): "CONFIRMED" | "DELIVERED" | "PENDING" {
  const value = status.toLowerCase();
  if (["confirmed", "accepted", "acknowledged", "read", "viewed", "completed"].includes(value)) return "CONFIRMED";
  if (["delivered", "sent"].includes(value)) return "DELIVERED";
  return "PENDING";
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";
}

function sceneMeta(scene: any) {
  const breakdown = scene?.breakdown ?? {};
  const label = String(breakdown.scene_label ?? "");
  const intExt = String(breakdown.scene_heading ?? (label.match(/\b(INT|EXT)\b/i)?.[1] ?? "INT")).toUpperCase();
  const dayNight = String(breakdown.time_of_day ?? (label.match(/\b(DAY|NIGHT|DAWN|DUSK)\b/i)?.[1] ?? "DAY"));
  return {
    id: String(scene?.id ?? breakdown?.id ?? breakdown?.scene_number ?? "scene"),
    number: String(breakdown.scene_number ?? "-"),
    intExt,
    dayNight: dayNight.charAt(0).toUpperCase() + dayNight.slice(1).toLowerCase(),
    description: breakdown.scene_description || label || "Untitled scene",
  };
}

function fileUrl(file: any): string {
  return typeof file === "string" ? file : file?.file ?? file?.url ?? "";
}

function attachmentName(file: any, index: number): string {
  const url = fileUrl(file);
  return file?.name ?? file?.filename ?? url.split("/").pop() ?? `Attachment ${index + 1}`;
}

export default function ShootingDayDetails({
  day,
  dayIndex,
  location,
  v2Day,
  onClose,
  onEdit,
  onCancelShootDay,
}: Props) {
  const callSheetOptions =
    (v2Day?.call_sheets?.length ? v2Day.call_sheets : null) ??
    (day.call_sheets?.length ? day.call_sheets : DEFAULT_CALL_SHEETS);

  const [activeCallSheetId, setActiveCallSheetId] = useState(String(callSheetOptions[0]?.id ?? "regular-call"));
  const [filter, setFilter] = useState<MemberFilter>("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setActiveCallSheetId(String(callSheetOptions[0]?.id ?? "regular-call"));
  }, [day.id]);

  const activeCallSheet = useMemo(
    () => callSheetOptions.find((item: any) => String(item.id) === activeCallSheetId) ?? callSheetOptions[0],
    [activeCallSheetId, callSheetOptions],
  );

  const locations: any[] = activeCallSheet?.locations ?? [];
  const scenes = (activeCallSheet?.scenes ?? []).map(sceneMeta);
  const departments: any[] = activeCallSheet?.departments ?? [];
  const attachments: any[] = activeCallSheet?.attachments ?? [];
  const note = activeCallSheet?.note || v2Day?.note || "";

  const members: MemberRow[] = useMemo(() => {
    const casts = (activeCallSheet?.casts ?? []).map((cast: any, index: number) => ({
      id: String(cast.id ?? `cast-${index}`),
      name: cast.artist || cast.character || `Cast ${index + 1}`,
      role: cast.character || "Cast",
      image: cast.image,
      status: memberStatus(cast),
      activity: memberActivity(cast),
      via: index % 3 === 0 ? "app" : index % 3 === 1 ? "email" : "sms",
    }));

    const crews = (activeCallSheet?.crews ?? []).map((crew: any, index: number) => ({
      id: String(crew.id ?? `crew-${index}`),
      name: crew.name || crew.role || `Crew ${index + 1}`,
      role: crew.role || crew.department || "Crew",
      image: crew.image,
      status: memberStatus(crew),
      activity: memberActivity(crew),
      via: index % 3 === 0 ? "app" : index % 3 === 1 ? "email" : "sms",
    }));

    return [...casts, ...crews] as MemberRow[];
  }, [activeCallSheet]);

  const visibleMembers = members.filter((member) => {
    const normalized = normalizeStatusLabel(member.status);
    if (filter === "CONFIRMED" && normalized !== "CONFIRMED") return false;
    if (filter === "PENDING" && normalized !== "PENDING") return false;
    const query = search.trim().toLowerCase();
    return !query || member.name.toLowerCase().includes(query) || member.role.toLowerCase().includes(query);
  });

  const confirmedCount = members.filter((member) => normalizeStatusLabel(member.status) === "CONFIRMED").length;
  const pendingCount = members.filter((member) => normalizeStatusLabel(member.status) === "PENDING").length;
  const status = statusConfig(day.status);
  const dateLabel = day.date ? format(parseISO(day.date), "dd MMMM yyyy") : `Day ${dayIndex}`;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/35 p-4">
      <div className="flex max-h-[96vh] w-full max-w-[1120px] flex-col overflow-hidden bg-white shadow-[0_24px_70px_rgba(15,23,42,0.24)]">
        <header className="shrink-0 border-b border-[#E4E7EC] px-7 py-6">
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-[30px] font-extrabold leading-9 tracking-[-0.8px] text-[#2B3437]">Shooting Day {dayIndex}</h2>
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase text-white" style={{ background: status.bg }}>
                  <CheckCircle2 className="h-3 w-3" /> {status.label}
                </span>
              </div>
              <p className="mt-1 text-[20px] font-bold text-[#2B3437]">{dateLabel}</p>

              <div className="mt-3 flex max-w-full flex-wrap items-center gap-1 rounded-[10px] bg-[#F2F4F7] p-1">
                {callSheetOptions.map((callSheet: any) => {
                  const active = String(callSheet.id) === activeCallSheetId;
                  return (
                    <button
                      key={callSheet.id}
                      type="button"
                      onClick={() => setActiveCallSheetId(String(callSheet.id))}
                      className={`rounded-[8px] px-3 py-2 text-[11px] font-extrabold uppercase transition ${active ? "bg-white text-[#101828] shadow-sm" : "text-[#98A2B3]"}`}
                    >
                      {callSheet.name} <span className="font-medium">{fmtTime(callSheet.from_time)}–{fmtTime(callSheet.to_time)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#475467] hover:bg-[#F2F4F7]" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main id="track-status-printable" className="flex-1 overflow-y-auto bg-[#FCFCFD] px-6 py-5">
          <div className="space-y-5">
            <section className="overflow-hidden rounded border border-[#E4E7EC] bg-white shadow-sm">
              {(locations.length ? locations : [{ name: location || "Location not set" }]).map((item: any, index: number) => (
                <div key={item.id ?? index} className={`flex flex-wrap items-center justify-between gap-5 px-6 py-4 ${index ? "border-t border-[#EAECF0]" : ""}`}>
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#48617E]" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-bold text-[#344054]">{item.name || "Location not set"}</h3>
                        {item.set_name && <span className="rounded bg-[#F2F4F7] px-2 py-0.5 text-[9px] font-bold uppercase text-[#667085]">{item.set_name}</span>}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#667085]">{[item.address, item.city, item.state, item.pincode].filter(Boolean).join(", ") || "Address not available"}</p>
                      {item.google_map_url && (
                        <a href={item.google_map_url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[10px] font-bold uppercase text-[#175CD3] hover:underline">View on Google Maps</a>
                      )}
                    </div>
                  </div>

                  {index === 0 && (
                    <div className="flex items-center gap-8 border-l border-[#EAECF0] pl-6">
                      <Metric icon={<Sun className="h-4 w-4 text-amber-500" />} label="Weather" value="-" />
                      <Metric icon={<Sun className="h-4 w-4 text-orange-500" />} label="Sunrise" value="-" />
                    </div>
                  )}
                </div>
              ))}
            </section>

            <section className="rounded border border-[#E4E7EC] bg-white shadow-sm">
              <div className="px-6 pt-5 text-[10px] font-bold uppercase tracking-[1.3px] text-[#667085]">Scene Breakdown</div>
              <div className="mt-3 grid grid-cols-[104px_106px_122px_minmax(260px,1fr)_62px] border-b border-[#EAECF0] px-6 py-2 text-[9px] font-bold uppercase tracking-[1px] text-[#98A2B3]">
                <div>Scene</div><div>D/N</div><div>INT/EXT</div><div>Description</div><div className="text-right">Action</div>
              </div>
              {scenes.length === 0 ? (
                <div className="px-6 py-8 text-center text-sm text-[#98A2B3]">No scenes scheduled</div>
              ) : scenes.map((scene: any) => (
                <div key={scene.id} className="grid grid-cols-[104px_106px_122px_minmax(260px,1fr)_62px] items-center border-b border-[#F2F4F7] px-6 py-4 last:border-b-0">
                  <div className="font-bold text-[#48617E]">{scene.number.padStart(2, "0")}</div>
                  <div className="text-sm text-[#667085]">{scene.dayNight}</div>
                  <div className="text-sm text-[#667085]">{scene.intExt}</div>
                  <div className="truncate text-sm font-medium text-[#2B3437]">{scene.description}</div>
                  <div className="flex justify-end"><SceneMenu /></div>
                </div>
              ))}
            </section>

            <section className="overflow-hidden rounded border border-[#E4E7EC] bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAECF0] px-6 py-4">
                <div>
                  <h3 className="text-[16px] font-extrabold text-[#2B3437]">Cast & Crew Acknowledgements</h3>
                  <p className="text-[10px] text-[#667085]">Status from the shooting-day API response</p>
                </div>
                <div className="flex items-center rounded-[7px] border border-[#E4E7EC] bg-[#F2F4F7] px-3 py-2 text-[10px] font-bold uppercase">
                  <span className="px-3 text-[#475467]">Total <b className="ml-1 text-[#101828]">{members.length}</b></span>
                  <span className="border-l border-[#D0D5DD] px-3 text-[#039855]">Confirmed <b className="ml-1">{confirmedCount}</b></span>
                  <span className="border-l border-[#D0D5DD] px-3 text-[#DC6803]">Pending <b className="ml-1">{pendingCount}</b></span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] bg-[#FCFCFD] px-6 py-3">
                <div className="flex items-center gap-2">
                  {(["ALL", "CONFIRMED", "PENDING"] as const).map((item) => (
                    <button key={item} type="button" onClick={() => setFilter(item)} className={`rounded-md px-3 py-1.5 text-[10px] font-bold ${filter === item ? "bg-[#2E90FA] text-white" : "text-[#667085] hover:bg-white"}`}>{item}</button>
                  ))}
                </div>
                <div className="relative w-[190px]">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#98A2B3]" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search team..." className="h-9 w-full rounded border border-[#E4E7EC] bg-white pl-9 pr-3 text-[11px] outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-[minmax(260px,1fr)_70px_170px_160px_90px] border-b border-[#EAECF0] bg-[#F9FAFB] px-6 py-2 text-[9px] font-bold uppercase tracking-[1px] text-[#667085]">
                <div>Recipient</div><div>Via</div><div>Status</div><div>Activity</div><div className="text-right">Action</div>
              </div>

              <div className="max-h-[310px] overflow-y-auto">
                {visibleMembers.length === 0 ? (
                  <div className="px-6 py-8 text-center text-sm text-[#98A2B3]">No cast or crew found</div>
                ) : visibleMembers.map((member) => {
                  const label = normalizeStatusLabel(member.status);
                  return (
                    <div key={member.id} className="grid grid-cols-[minmax(260px,1fr)_70px_170px_160px_90px] items-center border-b border-[#F2F4F7] px-6 py-3 last:border-b-0">
                      <div className="flex min-w-0 items-center gap-3">
                        {member.image ? <img src={member.image} alt="" className="h-8 w-8 rounded-full object-cover" /> : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F2F4F7] text-[10px] font-bold text-[#667085]">{initials(member.name)}</div>}
                        <div className="min-w-0"><div className="truncate text-[12px] font-bold text-[#344054]">{member.name}</div><div className="truncate text-[9px] uppercase text-[#667085]">{member.role}</div></div>
                      </div>
                      <div>{member.via === "email" ? <Mail className="h-4 w-4 text-[#8AA0B8]" /> : member.via === "sms" ? <Smartphone className="h-4 w-4 text-[#8AA0B8]" /> : <Users className="h-4 w-4 text-[#8AA0B8]" />}</div>
                      <div><StatusPill label={label} /></div>
                      <div className="text-[10px] text-[#667085]">{member.activity}</div>
                      <button type="button" className="text-right text-[9px] font-bold uppercase tracking-[1px] text-[#48617E]">Details</button>
                    </div>
                  );
                })}
              </div>
            </section>

            {(note || attachments.length > 0) && (
              <section className="rounded-lg border border-[#E4E7EC] bg-white p-6 shadow-sm">
                <h3 className="text-[17px] font-bold text-[#1D2939]">General Notes / Agenda</h3>
                <div className="mt-3 rounded border border-[#EAECF0] bg-[#F9FAFB] p-4">
                  {note && <p className="text-[12px] leading-5 text-[#344054]">{note}</p>}
                  {attachments.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{attachments.map((file: any, index: number) => <Attachment key={file.id ?? index} file={file} index={index} />)}</div>}
                </div>
              </section>
            )}

            {departments.length > 0 && (
              <section>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-[#48617E]"><CalendarDays className="h-4 w-4" /> Departmental Requirements</div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {departments.map((department: any, index: number) => (
                    <div key={department.id ?? index} className="min-h-[138px] rounded-lg border border-[#E4E7EC] bg-white p-5 shadow-sm">
                      <div className="flex items-center gap-2 text-[13px] font-bold uppercase text-[#344054]">{departmentIcon(department.name)} {department.name || department.department?.name || "Department"}</div>
                      <p className="mt-3 text-[11px] leading-4 text-[#475467]">{department.description || "No additional requirements provided."}</p>
                      {(department.document_files ?? []).length > 0 && <div className="mt-4 flex flex-wrap gap-2">{department.document_files.map((file: any, fileIndex: number) => <Attachment key={file.id ?? fileIndex} file={file} index={fileIndex} />)}</div>}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-4 border-t border-[#E4E7EC] bg-white px-7 py-4">
          <button type="button" onClick={onClose} className="rounded border border-[#98A2B3] px-5 py-2 text-[13px] font-bold text-[#475467] hover:bg-[#F9FAFB]">Back</button>
          <div className="flex items-center gap-4">
            <button type="button" onClick={onCancelShootDay} className="flex items-center gap-2 rounded border border-[#FDA29B] px-5 py-2 text-[13px] font-bold text-[#F04438] hover:bg-[#FEF3F2]"><CircleX className="h-4 w-4" /> Cancel Shoot Day</button>
            <button type="button" onClick={onEdit} className="flex items-center gap-2 rounded border border-[#B2DDFF] px-5 py-2 text-[13px] font-bold text-[#175CD3] shadow-sm hover:bg-[#EFF8FF]"><Pencil className="h-4 w-4" /> Update Call Sheet Details</button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex items-center gap-2">{icon}<div><div className="text-[9px] font-bold uppercase tracking-[1px] text-[#98A2B3]">{label}</div><div className="text-sm font-bold text-[#344054]">{value}</div></div></div>;
}

function StatusPill({ label }: { label: "CONFIRMED" | "DELIVERED" | "PENDING" }) {
  const styles = label === "CONFIRMED" ? "border-[#ABEFC6] bg-[#ECFDF3] text-[#067647]" : label === "DELIVERED" ? "border-[#E4E7EC] bg-[#F2F4F7] text-[#475467]" : "border-[#FEDF89] bg-[#FFFAEB] text-[#B54708]";
  return <span className={`inline-flex rounded-full border px-2 py-1 text-[9px] font-extrabold ${styles}`}>{label}</span>;
}

function SceneMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return <div ref={ref} className="relative"><button type="button" onClick={() => setOpen((value) => !value)} className="rounded p-1 text-[#101828] hover:bg-[#F2F4F7]"><MoreVertical className="h-5 w-5" /></button>{open && <div className="absolute right-0 top-8 z-20 w-[160px] rounded-lg border border-[#E4E7EC] bg-white p-1.5 shadow-lg"><button type="button" onClick={() => setOpen(false)} className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-[12px] font-medium text-[#D92D20] hover:bg-[#FEF3F2]"><CircleX className="h-4 w-4" /> Mark Not Shot</button></div>}</div>;
}

function Attachment({ file, index }: { file: any; index: number }) {
  const url = fileUrl(file);
  const content = <><FileText className="h-3 w-3" /><span className="max-w-[190px] truncate">{attachmentName(file, index)}</span><span className="ml-1 text-[8px] italic">View</span></>;
  return url ? <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded border border-[#D0D5DD] bg-white px-2 py-1 text-[9px] font-bold uppercase text-[#475467] hover:bg-[#F9FAFB]">{content}</a> : <span className="inline-flex items-center gap-1.5 rounded border border-[#D0D5DD] bg-white px-2 py-1 text-[9px] font-bold uppercase text-[#475467]">{content}</span>;
}

function departmentIcon(name?: string) {
  const value = (name ?? "").toLowerCase();
  if (value.includes("camera") || value.includes("light")) return <Video className="h-4 w-4" />;
  if (value.includes("art") || value.includes("set")) return <Palette className="h-4 w-4" />;
  if (value.includes("costume") || value.includes("makeup")) return <Users className="h-4 w-4" />;
  if (value.includes("direction")) return <Camera className="h-4 w-4" />;
  return <FileText className="h-4 w-4" />;
}