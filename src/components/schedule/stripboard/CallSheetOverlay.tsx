"use client";

import { useState } from "react";
import { Plus, Paperclip, Clock, FileText, Users, ArrowRight, ChevronDown } from "lucide-react";
import type { StripboardDay, CallSheetCastRow, CallSheetCrewRow } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { format, parseISO } from "date-fns";
import toast from "react-hot-toast";
import TalentBudgetPicker from "@/components/schedule/stripboard/TalentBudgetPicker";
import CallSheetRentalEquipment from "@/components/schedule/stripboard/CallSheetRentalEquipment";
import CallSheetNoteDialog from "@/components/schedule/stripboard/CallSheetNoteDialog";
import CallSheetHeader from "@/components/schedule/stripboard/CallSheetHeader";
import CallSheetFooter from "@/components/schedule/stripboard/CallSheetFooter";
import CallSheetSuccessView from "@/components/schedule/stripboard/CallSheetSuccessView";
import CallSheetLocationSection from "@/components/schedule/stripboard/CallSheetLocationSection";
import AddLocationDialog from "@/components/schedule/stripboard/AddLocationDialog";
import type { LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";
import CastCallTimesTable from "@/components/schedule/stripboard/CastCallTimesTable";
import CrewCallTimesTable from "@/components/schedule/stripboard/CrewCallTimesTable";
import type { CastElement } from "@/components/schedule/stripboard/CastElementPicker";
import { formatCallTime, parseDayNight, parseIntExt } from "@/components/schedule/stripboard/callSheetUtils";

interface Props {
  day: StripboardDay;
  dayIndex: number;
  totalDays: number;
  onClose: () => void;
  onPublish: () => void;
  onPrev: () => void;
  onNext: () => void;
  showSuccessOnPublished?: boolean;
}

type CastRow = CallSheetCastRow;
type CrewRow = CallSheetCrewRow;
type PickedTalent = {
  id: string;
  user_type?: string;
  screen_name?: string;
  image?: string | null;
  user?: {
    department?: string;
    role?: string;
    image?: string | null;
  };
};
const DEPT_NOTES = ["Direction", "Camera & Lighting", "Art & Set", "Costume & Makeup"];
const DEFAULT_CALL_SHEETS = [
  { id: "regular-call", name: "Regular", from_time: "07:00", to_time: "18:00" },
  { id: "night-call", name: "Night", from_time: "19:00", to_time: "03:00" },
];
type CrewGroupMember = { id: string; name: string; role: string; imageUrl?: string };
const CREW_ELEMENT_GROUPS: { dept: string; label: string; members: CrewGroupMember[] }[] = [
  {
    dept: "Direction",
    label: "Direction Department",
    members: [
      { id: "CRW-001", name: "Prashant Neel", role: "Director" },
      { id: "CRW-002", name: "Rishab Shetty", role: "Assoc. Director" },
      { id: "CRW-003", name: "Raj B. Shetty", role: "1st AD" },
      { id: "CRW-004", name: "Hemanth Rao", role: "Script Sup." },
    ],
  },
  {
    dept: "Camera",
    label: "Camera Department",
    members: [
      { id: "CRW-005", name: "Bhuvan Gowda", role: "DOP" },
      { id: "CRW-006", name: "Karthik", role: "Focus Puller" },
      { id: "CRW-007", name: "Arvind", role: "Gaffer" },
    ],
  },
  {
    dept: "Art",
    label: "Art Department",
    members: [
      { id: "CRW-008", name: "Ullas Hydur", role: "Art Director" },
      { id: "CRW-009", name: "Ravi", role: "Set Dresser" },
    ],
  },
];

export default function CallSheetOverlay({
  day,
  dayIndex,
  totalDays,
  onClose,
  onPublish,
  onPrev,
  onNext,
  showSuccessOnPublished = true,
}: Props) {
  const {
    activeStripboardId,
    stripboardMasters,
    timelineShootingDays,
    publishDay,
    publishStripboard,
    callSheetForms,
    saveCallSheetForm,
    switchSceneCallSheet,
  } = useStripBoardStore();
  const currentDay =
    stripboardMasters
      .find((master) => master.id === activeStripboardId)
      ?.stripboard.find((stripDay) => stripDay.id === day.id) ??
    timelineShootingDays.find((stripDay) => stripDay.id === day.id) ??
    day;

  const cached = callSheetForms[currentDay.id];

  function defaultCall() {
    if (cached?.generalCall) return cached.generalCall;
    const t = currentDay.call_sheets[0]?.from_time?.slice(0, 5);
    return t ? `${t} ${parseInt(t) < 12 ? "AM" : "PM"}` : "07:00 AM";
  }
  function defaultWrap() {
    if (cached?.estWrap) return cached.estWrap;
    const t = currentDay.call_sheets[0]?.to_time?.slice(0, 5);
    return t ? `${t} ${parseInt(t) < 12 ? "AM" : "PM"}` : "06:00 PM";
  }

  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(showSuccessOnPublished && currentDay.status === "completed");
  const [location, setLocation] = useState(cached?.location ?? "Film City");
  const [locationDetail, setLocationDetail] = useState(cached?.locationDetail ?? "Goregaon East\nMumbai, Maharashtra");
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState<LocationDraft>({
    name: "",
    area: "",
    city: "",
    state: "",
    link: "",
  });

  const [generalCall, setGeneralCall] = useState(defaultCall);
  const [readyToShoot, setReadyToShoot] = useState(cached?.readyToShoot ?? "08:00 AM");
  const [lunchStart] = useState(cached?.lunchStart ?? "01:00 PM");
  const [lunchEnd] = useState(cached?.lunchEnd ?? "02:00 PM");
  const [estWrap, setEstWrap] = useState(defaultWrap);
  const initialCallSheetId = currentDay.call_sheets[0]?.id ?? DEFAULT_CALL_SHEETS[0].id;
  const [activeCallSheetId, setActiveCallSheetId] = useState(initialCallSheetId);

  const [castRows, setCastRows] = useState<CastRow[]>(cached?.castRows ?? []);
  const [crewRows, setCrewRows] = useState<CrewRow[]>(cached?.crewRows ?? []);
  const [generalNotes, setGeneralNotes] = useState(cached?.generalNotes ?? "");
  const [castNoteRowId, setCastNoteRowId] = useState<string | null>(null);
  const [castNotes, setCastNotes] = useState<Record<string, string>>({});
  const [crewNoteRowId, setCrewNoteRowId] = useState<string | null>(null);
  const [crewNotes, setCrewNotes] = useState<Record<string, string>>({});
  const [castElementOpen, setCastElementOpen] = useState(false);
  const [castElementSearch, setCastElementSearch] = useState("");

  const [crewPickerOpen, setCrewPickerOpen] = useState(false);
  const [crewElementOpen, setCrewElementOpen] = useState(false);
  const [crewElementSearch, setCrewElementSearch] = useState("");
  const [switchMenuPlacementId, setSwitchMenuPlacementId] = useState<string | null>(null);
  function handlePickedTalents(toAdd: PickedTalent[]) {
    if (toAdd.length > 0) {
      const castAdds = toAdd.filter((t) => t.user_type !== "crew");
      const crewAdds = toAdd.filter((t) => t.user_type === "crew");
      if (castAdds.length > 0) {
        setCastRows((prev) => [
          ...prev,
          ...castAdds.map((t) => ({
            id: `picker-${t.id}-${Date.now()}`,
            character: t.user?.department ?? t.user_type ?? "",
            artist: t.screen_name ?? "—",
            pickup: "",
            onSet: "",
          })),
        ]);
      }
      if (crewAdds.length > 0) {
        setCrewRows((prev) => [
          ...prev,
          ...crewAdds.map((t) => ({
            id: `picker-${t.id}-${Date.now()}`,
            dept: t.user?.department ?? "",
            role: t.user?.role ?? t.user_type ?? "",
            name: t.screen_name ?? "—",
            pickup: "",
            onSet: "",
          })),
        ]);
      }
    }
  }

  const [deptNotes, setDeptNotes] = useState<Record<string, string>>(
    cached?.deptNotes ?? Object.fromEntries(DEPT_NOTES.map((d) => [d, ""]))
  );
  const activeCastNoteRow = castRows.find((row) => row.id === castNoteRowId) ?? null;
  const activeCrewNoteRow = crewRows.find((row) => row.id === crewNoteRowId) ?? null;

  function closeLocationModal() {
    setLocationModalOpen(false);
    setLocationDraft({ name: "", area: "", city: "", state: "", link: "" });
  }

  function saveLocationDraft() {
    if (!locationDraft.name.trim()) return;
    setLocation(locationDraft.name.trim());
    setLocationDetail(
      [locationDraft.area, [locationDraft.city, locationDraft.state].filter(Boolean).join(", ")]
        .filter(Boolean)
        .join("\n")
    );
    closeLocationModal();
  }

  function addCastRow() {
    setCastRows((r) => [
      ...r,
      {
        id: Date.now().toString(),
        character: "ROLE",
        artist: "New Artist",
        pickup: "TBD",
        onSet: activeGeneralCall,
      },
    ]);
  }
  function addCastElement(element: CastElement) {
    setCastRows((rows) => {
      if (rows.some((row) => row.character.toLowerCase() === element.character.toLowerCase())) return rows;
      return [
        ...rows,
        {
          id: element.id,
          character: element.character,
          artist: "",
          pickup: "",
          onSet: activeGeneralCall,
        },
      ];
    });
  }
  function removeCastRow(id: string) { setCastRows((r) => r.filter((c) => c.id !== id)); }
  function removeCastElement(element: CastElement) {
    setCastRows((r) => r.filter((c) => c.character.toLowerCase() !== element.character.toLowerCase()));
  }
  function updateCast(id: string, field: keyof CastRow, val: string) {
    setCastRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
  }

  function addCrewRow() {
    setCrewRows((r) => [...r, { id: Date.now().toString(), dept: "", role: "", name: "", pickup: "", onSet: "" }]);
  }
  function addCrewElement(dept: string, member: { id: string; name: string; role: string }) {
    setCrewRows((rows) => {
      if (rows.some((row) => row.id === member.id)) return rows;
      return [
        ...rows,
        {
          id: member.id,
          dept,
          role: member.role,
          name: member.name,
          pickup: "",
          onSet: activeGeneralCall,
        },
      ];
    });
  }
  function removeCrewRow(id: string) { setCrewRows((r) => r.filter((c) => c.id !== id)); }
  function removeCrewElement(_dept: string, member: { id: string }) {
    setCrewRows((r) => r.filter((c) => c.id !== member.id));
  }
  function updateCrew(id: string, field: keyof CrewRow, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
  }
  function updateCrewId(id: string, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, id: val } : c));
  }


  function handleDownloadPDF() {
    const content = document.getElementById("call-sheet-printable");
    if (!content) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`
      <html><head><title>Call Sheet – Day ${currentDay.day}</title>
      <style>
        body { font-family: sans-serif; padding: 24px; color: #111; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
        th, td { padding: 6px 10px; border-bottom: 1px solid #eee; text-align: left; }
        th { font-weight: 700; font-size: 10px; text-transform: uppercase; color: #666; }
        h1 { font-size: 20px; font-weight: 900; margin-bottom: 4px; }
        h2 { font-size: 13px; font-weight: 700; margin: 16px 0 8px; color: #444; }
        .meta { display: grid; grid-template-columns: repeat(3,1fr); gap: 12px; margin-bottom: 16px; background: #f9fafb; padding: 12px; border-radius: 8px; }
        .meta-label { font-size: 10px; text-transform: uppercase; color: #9ca3af; font-weight: 700; }
        .meta-val { font-weight: 600; }
      </style></head><body>${content.innerHTML}</body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  }

  async function handlePublish() {
    setPublishing(true);
    saveCallSheetForm(currentDay.id, {
      location, locationDetail, generalCall, readyToShoot,
      lunchStart, lunchEnd, estWrap, castRows, crewRows, generalNotes, deptNotes,
    });
    const dayOk = await publishDay(currentDay.id);
    if (activeStripboardId) {
      const deptReqs = Object.entries(deptNotes)
        .filter(([, desc]) => desc.trim())
        .map(([name, description]) => ({ name, description }));
      const payload = [{
        id: currentDay.id,
        note: generalNotes,
        interval: { title: "Lunch", time: `${lunchStart} to ${lunchEnd}` },
        casts: castRows.map((c) => ({
          character: c.character,
          artist: c.artist,
          pickup_time: c.pickup,
          onset_time: c.onSet,
        })),
        crews: crewRows.map((c) => ({
          department: c.dept,
          role: c.role,
          name: c.name,
          pickup_time: c.pickup,
          onset_time: c.onSet,
        })),
        department_requirements: deptReqs,
      }];
      await publishStripboard(activeStripboardId, payload);
    }
    setPublishing(false);
    if (dayOk) {
      onPublish();
      setPublished(true);
    } else {
      toast.error("Failed to publish call sheet. Please try again.");
    }
  }

  const enabledBlocks = currentDay.call_sheets ?? [];
  const callSheetOptions = enabledBlocks.length > 0 ? enabledBlocks : DEFAULT_CALL_SHEETS;
  const activeCallSheet = callSheetOptions.find((cs) => cs.id === activeCallSheetId) ?? callSheetOptions[0];
  const activeGeneralCall = formatCallTime(activeCallSheet?.from_time) || generalCall;
  const activeEstWrap = formatCallTime(activeCallSheet?.to_time) || estWrap;
  const fallbackCallSheetId = callSheetOptions[0]?.id ?? DEFAULT_CALL_SHEETS[0].id;

  function getPlacementCallSheetId(placement: StripboardDay["scenes"][number]) {
    const raw = placement.call_sheet;
    if (typeof raw === "string") return raw;
    return raw?.id ?? fallbackCallSheetId;
  }

  const activeScenePlacements = currentDay.scenes.filter((placement) => getPlacementCallSheetId(placement) === (activeCallSheet?.id ?? fallbackCallSheetId));
  const inactiveCallSheetOptions = callSheetOptions.filter((cs) => cs.id !== (activeCallSheet?.id ?? activeCallSheetId));
  const activeSheetSceneCount = activeScenePlacements.length;
  const otherSheetSceneCount = currentDay.scenes.length - activeScenePlacements.length;

  async function handleSwitchScene(placementId: string, targetCallSheetId: string) {
    setSwitchMenuPlacementId(null);
    const targetCallSheet = callSheetOptions.find((cs) => cs.id === targetCallSheetId);
    const ok = await switchSceneCallSheet(placementId, currentDay.id, targetCallSheetId);
    if (ok) {
      toast.success(`Scene moved to ${targetCallSheet?.name ?? "selected"} call`);
    } else {
      toast.error("Failed to switch scene call sheet");
    }
  }

  function handleSwitchClick(placementId: string) {
    if (inactiveCallSheetOptions.length === 0) return;
    if (callSheetOptions.length <= 2) {
      handleSwitchScene(placementId, inactiveCallSheetOptions[0].id);
      return;
    }
    setSwitchMenuPlacementId((id) => (id === placementId ? null : placementId));
  }
  const castElements = [
    // Characters extracted from the day's scenes
    ...Array.from(
      new Set(
        currentDay.scenes.flatMap((placement) => placement.breakdown?.characters ?? [])
          .map((character) => character.trim())
          .filter(Boolean)
      )
    ).map((character) => ({
      id: `cast-element-${character.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
      character,
    })),
    // All crew members (directors, supporting actors, etc.)
    ...CREW_ELEMENT_GROUPS.flatMap((group) =>
      group.members.map((m) => ({ id: m.id, character: m.name, imageUrl: m.imageUrl }))
    ),
  ];
  const dateLabel = format(parseISO(currentDay.date), "EEEE, d MMM yyyy").toUpperCase();
  const totalPages = currentDay.scenes.reduce((acc, p) => {
    const n = parseFloat(p.breakdown?.pages ?? "0");
    return acc + (isNaN(n) ? 0 : n);
  }, 0);

  // ── Published success screen ──────────────────────────────────────────────
  if (published) {
    return (
      <CallSheetSuccessView
        day={currentDay}
        dayIndex={dayIndex}
        castCount={castRows.length}
        crewCount={crewRows.length}
        activeGeneralCall={activeGeneralCall}
        location={location}
        totalPages={totalPages}
        enabledBlocks={enabledBlocks}
        onClose={onClose}
        onDownloadPDF={handleDownloadPDF}
      />
    );
  }

  // ── Main call sheet form ──────────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex h-screen">
      <div className="flex-1 bg-black/40 h-full" onClick={onClose} />

      <div className="w-full sm:max-w-[960px] h-full bg-[#F9FAFB] flex flex-col text-gray-900 border-l border-gray-200 shadow-2xl overflow-hidden relative">
        <CallSheetHeader
          date={currentDay.date}
          dayIndex={dayIndex}
          totalDays={totalDays}
          onClose={onClose}
          onPrev={onPrev}
          onNext={onNext}
        />

        {/* Scrollable content */}
        <div className="flex-1 min-h-0 overflow-y-auto p-8 bg-gray-100 flex justify-center items-start">
          <div className="w-full max-w-[850px] bg-white shadow-2xl p-12 min-h-[1000px] border border-gray-200 text-gray-900 relative space-y-8">
            {/* Dark top bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900" />

            {/* Call sheet block selector */}
            <div className="flex items-center gap-1 mb-3 bg-gray-100 rounded-lg p-1 w-fit">
              {callSheetOptions.map((cs) => {
                const active = cs.id === (activeCallSheet?.id ?? activeCallSheetId);
                const timeLabel = `${formatCallTime(cs.from_time)}–${formatCallTime(cs.to_time)}`;
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCallSheetId(cs.id)}
                    className={`px-3 py-1.5 rounded-md text-[11px] font-black uppercase tracking-wide transition-all ${
                      active
                        ? "bg-white text-gray-900 shadow-sm"
                        : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    {cs.name} Call
                    <span className={`ml-1.5 text-[10px] font-medium normal-case tracking-normal ${active ? "text-gray-400" : "text-gray-300"}`}>
                      {timeLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Call sheet header */}
            <div className="flex justify-between items-end pb-5 border-b border-gray-200">
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-tight leading-none">
                  {activeCallSheet?.name ?? "Regular"} Call
                </h1>
                <div className="flex items-center gap-2 mt-2 text-sm font-medium text-gray-500">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeGeneralCall} — {activeEstWrap}</span>
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs font-semibold text-gray-500">
                  <span className="bg-gray-900 text-white px-2.5 py-0.5 rounded text-[10px] font-medium tracking-wide">DAY {dayIndex}</span>
                  <span className="text-gray-300">|</span>
                  <span className="uppercase tracking-wide">{dateLabel}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gray-400 mb-0.5">Production</p>
                <p className="text-xl font-bold text-gray-900 tracking-tight">CineArtery Demo</p>
                <div className="mt-2 flex items-center justify-end gap-6">
                  <div className="text-right">
                    <p className="text-[9px] font-medium uppercase text-gray-400">Director</p>
                    <p className="text-xs font-bold uppercase text-gray-800">Rohan Mehra</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-medium uppercase text-gray-400">Producer</p>
                    <p className="text-xs font-bold uppercase text-gray-800">Arjun Kapoor</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-4 gap-0 border-y border-gray-300 divide-x divide-gray-300">
              {[
                { label: "GENERAL CALL", value: activeGeneralCall, setter: setGeneralCall, color: "text-blue-600" },
                { label: "READY TO SHOOT", value: readyToShoot, setter: setReadyToShoot, color: "text-gray-900" },
                { label: "LUNCH", value: `${lunchStart} – ${lunchEnd}`, setter: null, color: "text-gray-900" },
                { label: "EST. WRAP", value: activeEstWrap, setter: setEstWrap, color: "text-red-500" },
              ].map((item, idx) => (
                <div key={item.label} className={`text-center py-1.5 px-2 ${idx === 3 ? "bg-gray-50" : ""}`}>
                  <p className="text-[10px] font-semibold uppercase text-gray-500 tracking-widest mb-0.5">{item.label}</p>
                  {item.setter ? (
                    <input
                      value={item.value}
                      onChange={(e) => item.setter!(e.target.value)}
                      className={`font-bold w-full text-center outline-none bg-transparent border-b border-transparent focus:border-blue-300 transition leading-none text-[16px] ${item.color}`}
                    />
                  ) : (
                    <p className={`font-bold leading-none text-[16px] ${item.color}`}>{item.value}</p>
                  )}
                </div>
              ))}
            </div>

            <CallSheetLocationSection
              location={location}
              locationDetail={locationDetail}
              onAddAddress={() => setLocationModalOpen(true)}
              onEditAddress={(draft) => {
                setLocationDraft(draft);
                setLocationModalOpen(true);
              }}
              onResetAddress={() => {
                setLocation("Film City");
                setLocationDetail("Goregaon East\nMumbai, Maharashtra");
              }}
            />

            {/* Import Cast & Crew Members */}
            <div className="grid grid-cols-2 gap-4 mb-6 border-t border-gray-200 pt-6">
              <div className="col-span-2 mb-2 text-center">
                <p className="text-[14px] font-bold text-gray-500 uppercase tracking-wider mb-1">Import Cast & Crew Members</p>
                <p className="text-xs text-gray-400 font-normal">Select a source to populate your schedule with cast and crew details.</p>
              </div>
              <div className="col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
                    <FileText className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-gray-900 uppercase tracking-wide">Approved Budget List</p>
                    <p className="text-[12px] font-medium text-gray-500">Import cast & crew from select budget list</p>
                  </div>
                </button>
                <button
                  onClick={() => setCrewPickerOpen(true)}
                  className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
                    <Users className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-bold text-gray-900 uppercase tracking-wide">Talent Database</p>
                    <p className="text-[12px] font-medium text-gray-500">Add cast & crew</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Shooting schedule table */}
            <div className="mb-8">
              <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <div className="flex items-center gap-3">
                  <p className="text-sm font-black uppercase tracking-widest text-gray-900">Shooting Schedule</p>
                  <span className="text-[10px] font-bold bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {activeSheetSceneCount} scene{activeSheetSceneCount !== 1 ? "s" : ""}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-gray-400 italic">
                  {otherSheetSceneCount} scene{otherSheetSceneCount !== 1 ? "s" : ""} on other call sheets
                </span>
              </div>
              <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
                    <tr>
                      {["SCN", "SET / DESCRIPTION", "D/N", "I/E", "CAST", ""].map((h) => (
                        <th key={h || "action"} className="border-b border-r border-gray-800 px-3 py-2 text-left font-bold text-gray-600 uppercase text-[12px] tracking-wider last:border-r-0">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeScenePlacements.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-3 py-4 text-center text-gray-400">No scenes scheduled for this call</td>
                      </tr>
                    ) : (
                      activeScenePlacements.map((placement) => {
                        const sc = placement.breakdown;
                        if (!sc) return null;
                        return (
                          <tr key={placement.id} className="hover:bg-gray-50/50 group">
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center font-bold">{sc.scene_number}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3">
                              <div className="font-black uppercase text-xs mb-1 text-[14px] text-gray-900">{sc.scene_label}</div>
                            </td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseDayNight(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-bold uppercase">{parseIntExt(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-xs font-mono text-gray-600">
                              {(sc.characters ?? []).length > 0 ? (sc.characters ?? []).join(", ") : "1, 2"}
                            </td>
                            <td className="border-b border-gray-800 px-2 py-2 text-center relative">
                              <button
                                type="button"
                                title={callSheetOptions.length <= 2 ? `Move to ${inactiveCallSheetOptions[0]?.name ?? "next"} Call` : "Choose call sheet"}
                                onClick={() => handleSwitchClick(placement.id)}
                                disabled={inactiveCallSheetOptions.length === 0}
                                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-[#4880FF] disabled:opacity-40 disabled:hover:text-gray-400 flex flex-col items-center gap-0.5 mx-auto transition-colors"
                              >
                                {callSheetOptions.length <= 2 ? (
                                  <ArrowRight className="w-2.5 h-2.5" />
                                ) : (
                                  <ChevronDown className="w-2.5 h-2.5" />
                                )}
                                <span className="text-[8px] font-black uppercase tracking-wide whitespace-nowrap">Switch</span>
                              </button>
                              {switchMenuPlacementId === placement.id && callSheetOptions.length > 2 && (
                                <div className="absolute right-2 top-11 z-20 min-w-36 bg-white border border-gray-200 shadow-lg rounded-md py-1 text-left">
                                  {inactiveCallSheetOptions.map((cs) => (
                                    <button
                                      key={cs.id}
                                      type="button"
                                      onClick={() => handleSwitchScene(placement.id, cs.id)}
                                      className="w-full px-3 py-2 text-[11px] font-bold uppercase text-gray-600 hover:bg-gray-50 hover:text-[#4880FF] text-left"
                                    >
                                      {cs.name} Call
                                    </button>
                                  ))}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <CastCallTimesTable
              rows={castRows}
              elements={castElements}
              elementOpen={castElementOpen}
              elementSearch={castElementSearch}
              onToggleElementOpen={() => setCastElementOpen((open) => !open)}
              onCloseElement={() => setCastElementOpen(false)}
              onElementSearchChange={setCastElementSearch}
              onAddElement={addCastElement}
              onRemoveElement={removeCastElement}
              onAddRow={addCastRow}
              onRemoveRow={removeCastRow}
              onUpdateRow={updateCast}
              onOpenNote={setCastNoteRowId}
            />

            <CrewCallTimesTable
              rows={crewRows}
              elementGroups={CREW_ELEMENT_GROUPS}
              elementOpen={crewElementOpen}
              elementSearch={crewElementSearch}
              onToggleElementOpen={() => setCrewElementOpen((open) => !open)}
              onCloseElement={() => setCrewElementOpen(false)}
              onElementSearchChange={setCrewElementSearch}
              onAddElement={addCrewElement}
              onRemoveElement={removeCrewElement}
              onAddRow={addCrewRow}
              onRemoveRow={removeCrewRow}
              onUpdateRow={updateCrew}
              onUpdateRowId={updateCrewId}
              onOpenNote={setCrewNoteRowId}
            />

            <CallSheetRentalEquipment />

            {/* General Notes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">General Notes / Agenda</p>
                <button className="text-xs text-blue-500 flex items-center gap-1 cursor-pointer">
                  <Paperclip className="w-3 h-3" /> Attach File
                </button>
              </div>
            <textarea
              value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Enter general notes for the entire crew..."
                rows={3}
              className="w-full border border-gray-800 rounded-none px-4 py-3 text-xs text-gray-700 placeholder:text-gray-300 outline-none focus:border-[#4880FF] transition resize-none bg-white shadow-none"
              />
            </div>

            {/* Departmental Notes */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">Departmental Requirements</p>
                <button className="text-xs text-blue-500 flex items-center gap-1 cursor-pointer">
                  <Plus className="w-3 h-3" /> ADD DEPT
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0 border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
                {DEPT_NOTES.map((dept) => (
                  <div key={dept} className="border-r border-b border-gray-800 p-3 bg-white even:border-r-0 [&:nth-last-child(-n+2)]:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-gray-400 uppercase">{dept}</p>
                      <Paperclip className="w-3.5 h-3.5 text-gray-300" />
                    </div>
                    <textarea
                      value={deptNotes[dept]}
                      onChange={(e) => setDeptNotes((d) => ({ ...d, [dept]: e.target.value }))}
                      placeholder={`Notes for ${dept}...`}
                      rows={3}
                      className="w-full text-xs text-gray-600 placeholder:text-gray-300 outline-none resize-none bg-transparent"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <TalentBudgetPicker
          open={crewPickerOpen}
          onClose={() => setCrewPickerOpen(false)}
          onConfirm={handlePickedTalents}
        />

        {locationModalOpen && (
          <AddLocationDialog
            draft={locationDraft}
            onDraftChange={setLocationDraft}
            onClose={closeLocationModal}
            onSave={saveLocationDraft}
          />
        )}

        {activeCastNoteRow && (
          <CallSheetNoteDialog
            eyebrow="Cast Note"
            title={`${activeCastNoteRow.character || "Role"} - ${activeCastNoteRow.artist || "New Artist"}`}
            note={castNotes[activeCastNoteRow.id] ?? ""}
            onNoteChange={(note) => setCastNotes((notes) => ({ ...notes, [activeCastNoteRow.id]: note }))}
            onClose={() => setCastNoteRowId(null)}
          />
        )}

        {activeCrewNoteRow && (
          <CallSheetNoteDialog
            eyebrow="Crew Note"
            title={`${activeCrewNoteRow.role || "Role"} - ${activeCrewNoteRow.name || "Crew Member"}`}
            note={crewNotes[activeCrewNoteRow.id] ?? ""}
            onNoteChange={(note) => setCrewNotes((notes) => ({ ...notes, [activeCrewNoteRow.id]: note }))}
            onClose={() => setCrewNoteRowId(null)}
          />
        )}

        <CallSheetFooter
          canPublish={castRows.length > 0 || crewRows.length > 0}
          publishing={publishing}
          onClose={onClose}
          onPublish={handlePublish}
        />
      </div>
    </div>
  );
}
