"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { DJANGO_STRIPBOARD, DJANGO_SCHEDULE } from "@/lib/apiRoutes";
import { api } from "@/lib/api/client";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { Plus, Paperclip, Clock, FileText, Users, ArrowRight, ChevronDown, Circle, CircleCheck, Search, X } from "lucide-react";
import type { StripboardDay, CallSheetCastRow, CallSheetCrewRow } from "@/store/useStripBoardStore";
import { useStripBoardStore } from "@/store/useStripBoardStore";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useGetDepartmentListQuery } from "@/features/audition/lib/api/queries";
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
import {
  callSheetActionButtonClass,
  callSheetAfterButtonsClass,
  callSheetTableSectionClass,
  deptNotesTextClass,
  deptTitleClass,
  interFontStyle,
  formatCallTime,
  parseDayNight,
  parseIntExt,
} from "@/components/schedule/stripboard/callSheetUtils";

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
type AttachmentFile = { id?: string; url: string };
type DeptCard = { id?: string; name: string; description: string; files: AttachmentFile[] };

interface DepartmentPickerProps {
  departments: { id: string; name: string }[];
  search: string;
  addedNames: Set<string>;
  onSearchChange: (v: string) => void;
  onClose: () => void;
  onAdd: (dept: { id: string; name: string }) => void;
  onRemove: (name: string) => void;
}

function DepartmentPicker({ departments, search, addedNames, onSearchChange, onClose, onAdd, onRemove }: DepartmentPickerProps) {
  const filtered = departments.filter((d) => d.name.toLowerCase().includes(search.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => {
    const aAdded = addedNames.has(a.name);
    const bAdded = addedNames.has(b.name);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
      style={{ width: 400, paddingTop: 16, paddingRight: 8, paddingBottom: 8, paddingLeft: 8, gap: 12 }}
    >
      <div className="flex items-center justify-between w-full px-2 -mt-2 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Departments</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative shrink-0 w-full px-2">
        <Search className="absolute text-[#9CA3AF] pointer-events-none" style={{ width: 13.5, height: 13.5, left: 22, top: 14 }} />
        <input
          autoFocus
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search departments..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: 42, paddingTop: 11, paddingBottom: 12, paddingLeft: 40, paddingRight: 16 }}
        />
      </div>

      <div className="flex flex-col overflow-y-auto w-full px-2" style={{ maxHeight: 280, gap: 4 }}>
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No departments found</div>
        ) : sorted.map((dept) => {
          const isAdded = addedNames.has(dept.name);
          return (
            <div
              key={dept.id}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${isAdded ? "border-2 border-[#E5E7EB]" : "hover:bg-[#F9FAFB]"}`}
              onClick={() => isAdded ? onRemove(dept.name) : onAdd(dept)}
            >
              <span className="text-[13px] font-bold text-[#111827]">{dept.name}</span>
              <div className="flex items-center gap-2">
                {isAdded && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#16A34A] bg-[#F0FDF4] px-2 py-0.5 rounded">
                    Selected
                  </span>
                )}
                {isAdded
                  ? <CircleCheck className="w-4 h-4 text-blue-500" />
                  : <Circle className="w-4 h-4 text-gray-300" />
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
type CallSheetOption = {
  id: string;
  name: string;
  from_time?: string;
  to_time?: string;
  label?: string;
};
type CrewGroupMember = { id: string; name: string; role: string; userId?: string; imageUrl?: string };
type CrewElementGroup = { dept: string; label: string; members: CrewGroupMember[] };

function asApiList(value: any): any[] {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.data?.data)) return value.data.data;
  if (Array.isArray(value?.results)) return value.results;
  return [];
}

function normalizeAttachmentFile(value: any): AttachmentFile | null {
  const url = typeof value === "string" ? value : value?.file ?? value?.url ?? value?.name ?? value?.original_name ?? "";
  if (!url) return null;
  return {
    id: value?.id ? String(value.id) : undefined,
    url,
  };
}

export default function CallSheetOverlay({
  day,
  dayIndex,
  totalDays,
  onClose,
  onPrev,
  onNext,
  showSuccessOnPublished = true,
}: Props) {
  const { selectedMovie } = useAuditionStore();
  const movieId = useSelectedMovieId();

  const {
    activeStripboardId,
    stripboardMasters,
    breakdownScenes,
    screenplays,
    timelineShootingDays,
    publishDay,
    publishStripboard,
    saveLocation,
    clearLocation,
    switchSceneCallSheet,
  } = useStripBoardStore();
  const currentDay =
    stripboardMasters
      .find((master) => master.id === activeStripboardId)
      ?.stripboard.find((stripDay) => stripDay.id === day.id) ??
    timelineShootingDays.find((stripDay) => stripDay.id === day.id) ??
    day;

  const cached = useStripBoardStore.getState().callSheetForms[currentDay.id];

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
  const [previewDay, setPreviewDay] = useState<any>(null);

  function refreshPreviewDay() {
    if (!activeStripboardId) return;
    apiClient
      .get(DJANGO_STRIPBOARD.previewV2ByStripboard(activeStripboardId))
      .then((res: any) => {
        const list = asApiList(res);
        const matched = list.find((d: any) => d.id === currentDay.id);
        setPreviewDay(matched ?? null);
      })
      .catch(() => {
        toast.error("Failed to load call sheet preview. Please try again.");
      });
  }

  useEffect(() => {
    refreshPreviewDay();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStripboardId, currentDay.id, currentDay.call_sheets.length]);

  // Scenes keyed by placement id → which call sheet instance they belong to
  const sceneCallSheetIdMap = useMemo<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    (previewDay?.stripboard_callsheets ?? []).forEach((cs: any) => {
      (cs.scenes ?? []).forEach((sc: any) => {
        if (sc.id) map[sc.id] = cs.id;
      });
    });
    return map;
  }, [previewDay]);

  const rawCallSheetOptions: CallSheetOption[] = previewDay?.stripboard_callsheets?.length
    ? previewDay.stripboard_callsheets
    : (day.call_sheets ?? []);

  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(showSuccessOnPublished && currentDay.status === "completed");
  const [location, setLocation] = useState(cached?.location ?? "");
  const [locationDetail, setLocationDetail] = useState(cached?.locationDetail ?? "");
  const [locationLink, setLocationLink] = useState(cached?.locationLink ?? "");
  const [locationId, setLocationId] = useState<string | undefined>(undefined);
  const [locationSource, setLocationSource] = useState<string>("manual");
  const [locationRaw, setLocationRaw] = useState<{ area: string; city: string; state: string; pincode: string }>({ area: "", city: "", state: "", pincode: "" });
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState<LocationDraft>({
    name: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    link: "",
  });

  const [generalCall, setGeneralCall] = useState(defaultCall);
  const [readyToShoot, setReadyToShoot] = useState(cached?.readyToShoot ?? "08:00 AM");
  const [lunchStart] = useState(cached?.lunchStart ?? "01:00 PM");
  const [lunchEnd] = useState(cached?.lunchEnd ?? "02:00 PM");
  const [estWrap, setEstWrap] = useState(defaultWrap);
  const initialCallSheetId = rawCallSheetOptions[0]?.id ?? day.call_sheets[0]?.id ?? "";
  const [activeCallSheetId, setActiveCallSheetId] = useState(initialCallSheetId);

  const [budgetPickerOpen, setBudgetPickerOpen] = useState(false);
  const [castRows, setCastRows] = useState<CastRow[]>([]);
  const [crewRows, setCrewRows] = useState<CrewRow[]>([]);
  const [apiCastElements, setApiCastElements] = useState<CastElement[]>([]);
  const [apiCrewElementGroups, setApiCrewElementGroups] = useState<CrewElementGroup[]>([]);
  const [generalNotes, setGeneralNotes] = useState(cached?.generalNotes ?? "");
  // Seed immediately from store (populated when user entered the project)
  const storeDirector = (selectedMovie as any)?.director_name ?? "";
  const storeProducer = (selectedMovie as any)?.producer_name ?? "";
  const storeTitle =
    (selectedMovie as any)?.movie?.title ??
    (selectedMovie as any)?.project_name ??
    "";

  const [directorName, setDirectorName] = useState<string>(
    cached?.directorName ?? storeDirector
  );
  const [producerName, setProducerName] = useState<string>(
    cached?.producerName ?? storeProducer
  );
  const [movieTitle, setMovieTitle] = useState<string>(storeTitle);

  const activeEventId =
    stripboardMasters.find((m) => m.id === activeStripboardId)?.event ?? null;

  // Fetch Production title from the schedule event (GET /api/movie-schedule/events/<id>/)
  useEffect(() => {
    if (!activeEventId) return;
    apiClient.get(DJANGO_SCHEDULE.event(activeEventId)).then((res: any) => {
      const data = res?.data ?? res;
      const title = data?.name ?? data?.project_name ?? data?.title ?? "";
      if (title) setMovieTitle(title);
    }).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEventId]);

  // Fetch cast elements from API for the active call sheet
  useEffect(() => {
    if (!isRealCallSheet(activeCallSheetId)) { setApiCastElements([]); return; }
    apiClient
      .get(DJANGO_STRIPBOARD.castElements(activeCallSheetId))
      .then((res: any) => {
        const list = asApiList(res);
        setApiCastElements(list
          .map((cast: any) => ({
            id: String(cast.id),
            character: cast.name ?? "",
            imageUrl: cast.image ?? cast.image_url ?? undefined,
            elementUnique: cast.element_unique ?? undefined,
          }))
          .filter((cast: CastElement) => cast.character.trim())
        );
      })
      .catch(() => setApiCastElements([]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCallSheetId]);

  // Fetch producer name from the logged-in user's settings (GET /api/accounts/user-account/)
  useEffect(() => {
    if (cached?.producerName) return;
    apiClient.get('/api/accounts/user-account/').then((res: any) => {
      const data = res?.data ?? res;
      const producer = data?.screen_name ?? data?.brand_name ?? data?.user?.full_name ?? "";
      if (producer) setProducerName(producer);
    }).catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Seed director name from previewDay once it loads
  useEffect(() => {
    if (!previewDay || cached?.directorName) return;
    const director =
      previewDay?.director_name ??
      previewDay?.movie?.director_name ??
      previewDay?.project?.director_name ??
      "";
    if (director) setDirectorName(director);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDay]);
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
  function handlePickedTalents(toAdd: any[]) {
    if (toAdd.length === 0) return;
    toAdd.forEach((t) => {
      const name = t.name ?? t.full_name ?? t.screen_name ?? "—";
      const dept = t.department ?? t.subdepartment ?? "";
      setCastRows((prev) => [
        ...prev,
        { id: `picker-${t.id}-${Date.now()}`, character: dept, artist: name, pickup: "", onSet: "" },
      ]);
      if (isRealCallSheet(activeCallSheetId)) {
        apiClient.post(DJANGO_STRIPBOARD.stripboardCast(), {
          user: t.id,
          call_sheet: activeCallSheetId,
        }).then(() => toast.success(`${name} added to cast`))
          .catch(() => toast.error(`Failed to add ${name}`));
      } else {
        toast.success(`${name} added to cast`);
      }
    });
  }

  function handleBudgetConfirm(toAdd: any[]) {
    if (toAdd.length === 0 || !isRealCallSheet(activeCallSheetId)) return;
    const ids = toAdd.map((item: any) => item.id);
    apiClient.post(DJANGO_STRIPBOARD.budgetStripboard(), {
      call_sheet: activeCallSheetId,
      items: [{ category: "cast", budgets: ids }],
    }).then(() => {
      toast.success(`${toAdd.length} cast member${toAdd.length > 1 ? "s" : ""} added from budget`);
      // Refresh previewDay so cast list updates
      if (activeStripboardId) {
        apiClient.get(DJANGO_STRIPBOARD.previewV2ByStripboard(activeStripboardId))
          .then((res: any) => {
            const list = asApiList(res);
            const matched = list.find((d: any) => d.id === currentDay.id);
            setPreviewDay(matched ?? null);
          })
          .catch(() => {
            toast.error("Failed to load call sheet preview. Please try again.");
          });
      }
    }).catch(() => {});
  }

  const [deptCards, setDeptCards] = useState<DeptCard[]>([]);
  const [addingDept, setAddingDept] = useState(false);
  const [showDeptPicker, setShowDeptPicker] = useState(false);
  const [deptSearch, setDeptSearch] = useState("");
  const deptDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Department dropdown: GET /api/department-list?paginate=false
  const { data: departmentListData } = useGetDepartmentListQuery();
  const departmentOptions: { id: string; name: string }[] = useMemo(
    () => (departmentListData?.data?.results ?? []).map((d: any) => ({ id: String(d.id), name: d.name ?? "" })),
    [departmentListData]
  );
  const [generalAttachments, setGeneralAttachments] = useState<AttachmentFile[]>([]);

  const generalFileRef = useRef<HTMLInputElement>(null);
  const deptFileRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const isRealCallSheet = (id: string) =>
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  function toApiTime(t: string): string | undefined {
    if (!t?.trim()) return undefined;
    if (/^\d{2}:\d{2}:\d{2}$/.test(t)) return t;
    if (/^\d{2}:\d{2}$/.test(t)) return `${t}:00`;
    const m = t.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
    if (!m) return undefined;
    let h = parseInt(m[1]);
    const min = m[2];
    const period = m[3]?.toUpperCase();
    if (period === "PM" && h !== 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return `${h.toString().padStart(2, "0")}:${min}:00`;
  }

  const castRowsRef = useRef(castRows);
  useEffect(() => { castRowsRef.current = castRows; }, [castRows]);

  const crewRowsRef = useRef(crewRows);
  useEffect(() => { crewRowsRef.current = crewRows; }, [crewRows]);

  const apiCrewElementGroupsRef = useRef(apiCrewElementGroups);
  useEffect(() => { apiCrewElementGroupsRef.current = apiCrewElementGroups; }, [apiCrewElementGroups]);

  // Track which manual row IDs have already been POSTed so we don't double-send
  const savedCastIds = useRef(new Set<string>());
  const savedCrewIds = useRef(new Set<string>());
  // Guard against sending PATCH with a temp timestamp ID while POST is still in-flight
  const castPostInFlight = useRef(new Set<string>());
  const crewPostInFlight = useRef(new Set<string>());
  const castDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const castNoteDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const crewDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const crewNoteDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const notesDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ensure activeCallSheetId is a real UUID from previewDay's stripboard_callsheets.
  // The initial value may come from the store (numeric/non-UUID), so update it once previewDay loads.
  useEffect(() => {
    if (!previewDay) return;
    const sheets: any[] = previewDay.stripboard_callsheets ?? [];
    const alreadyValid = sheets.some((cs: any) => cs.id === activeCallSheetId);
    if (alreadyValid) return;
    const firstId = sheets[0]?.id;
    if (firstId) setActiveCallSheetId(firstId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previewDay]);

  // Sync cast/crew/location from previewDay whenever the active call sheet changes
  useEffect(() => {
    const activeCS = (previewDay?.stripboard_callsheets ?? []).find((cs: any) => cs.id === activeCallSheetId);
    if (!activeCS) {
      if (previewDay) {
        // previewDay loaded but this call sheet has no data — reset to empty
        setCastRows([]);
        setCrewRows([]);
        setLocation("");
        setLocationDetail("");
        setLocationLink("");
      }
      return;
    }

    const casts: any[] = activeCS.casts ?? [];
    setCastRows(casts.map((c: any) => ({
      id: String(c.id),
      castId: c.cast_id ?? null,
      character: c.character ?? "",
      artist: c.artist ?? "",
      pickup: c.pickup_time?.slice(0, 5) ?? "",
      onSet: c.onset_time?.slice(0, 5) ?? "",
      source: c.source ?? "scene",
    })));
    savedCastIds.current = new Set(casts.map((c: any) => String(c.id)));
    const notesFromServer: Record<string, string> = {};
    casts.forEach((c: any) => { if (c.note) notesFromServer[String(c.id)] = c.note; });
    setCastNotes((prev) => ({ ...prev, ...notesFromServer }));

    const crewMembers = apiCrewElementGroupsRef.current.flatMap((g) =>
      g.members.map((member) => ({ ...member, dept: g.dept }))
    );
    const crews: any[] = (activeCS.crews ?? []).filter((c: any) => {
      const elementId = c.element ?? c.user ?? c.crew_id ?? undefined;
      const elementMatch = elementId
        ? crewMembers.find((m) => m.id === String(elementId) || m.userId === String(elementId))
        : undefined;
      return Boolean(
        c.name?.trim()
        || c.department?.trim()
        || c.dept?.trim()
        || c.role?.trim()
        || c.crew_id
        || elementMatch
      );
    });
    const crewNotesFromServer: Record<string, string> = {};
    setCrewRows(crews.map((c: any) => {
      const elementId = c.element ?? c.user ?? c.crew_id ?? undefined;
      const elementMatch = elementId
        ? crewMembers.find((m) => m.id === String(elementId) || m.userId === String(elementId))
        : undefined;
      return {
        id: String(c.id),
        elementId: elementId ? String(elementId) : undefined,
        crewId: c.crew_id ?? null,
        dept: c.department ?? c.dept ?? elementMatch?.dept ?? "",
        role: c.role ?? elementMatch?.role ?? "",
        name: c.name?.trim() || elementMatch?.name || "",
        pickup: c.pickup_time?.slice(0, 5) ?? "",
        onSet: c.onset_time?.slice(0, 5) ?? "",
      };
    }));
    crews.forEach((c: any) => { if (c.note) crewNotesFromServer[String(c.id)] = c.note; });
    setCrewNotes((prev) => ({ ...prev, ...crewNotesFromServer }));
    savedCrewIds.current = new Set(crews.map((c: any) => String(c.id)));

    const loc = (activeCS.locations ?? [])[0];
    if (loc) {
      setLocationId(loc.id ? String(loc.id) : undefined);
      setLocationSource(loc.source ?? "manual");
      setLocation(loc.name || loc.set_name || "");
      setLocationDetail([loc.address, loc.city, loc.state].filter(Boolean).join(", "));
      setLocationLink(loc.google_map_url ?? "");
      setLocationRaw({ area: loc.address ?? "", city: loc.city ?? "", state: loc.state ?? "", pincode: loc.pincode ?? "" });
    } else {
      setLocationId(undefined);
      setLocationSource("manual");
      setLocation("");
      setLocationDetail("");
      setLocationLink("");
      setLocationRaw({ area: "", city: "", state: "", pincode: "" });
    }

    setGeneralNotes(activeCS.note ?? "");

    const serverAttachments: any[] = activeCS.attachments ?? activeCS.files ?? [];
    setGeneralAttachments(
      serverAttachments
        .map(normalizeAttachmentFile)
        .filter((a): a is AttachmentFile => Boolean(a))
    );

    const depts: any[] = activeCS.departments ?? [];
    setDeptCards(depts.map((d: any) => ({
      id: d.id ? String(d.id) : undefined,
      name: d.name ?? "",
      description: d.description ?? "",
      files: (d.document_files ?? [])
        .map(normalizeAttachmentFile)
        .filter((a): a is AttachmentFile => Boolean(a)),
    })));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCallSheetId, previewDay]);

  // Fetch crew elements from API for the active call sheet
  useEffect(() => {
    if (!isRealCallSheet(activeCallSheetId)) { setApiCrewElementGroups([]); return; }
    apiClient
      .get(DJANGO_STRIPBOARD.crewElements(activeCallSheetId))
      .then((res: any) => {
        const list = asApiList(res);
        if (list.length === 0) { setApiCrewElementGroups([]); return; }
        // Group by department
        const byDept: Record<string, CrewGroupMember[]> = {};
        list.forEach((el: any) => {
          const dept = el.department ?? el.sub_department ?? "General";
          if (!byDept[dept]) byDept[dept] = [];
          byDept[dept].push({
            id: String(el.id),
            name: el.name ?? "Unnamed",
            role: el.sub_department ?? "",
            userId: el.user ? String(el.user) : undefined,
          });
        });
        setApiCrewElementGroups(
          Object.entries(byDept).map(([dept, members]) => ({ dept, label: dept, members }))
        );
      })
      .catch(() => setApiCrewElementGroups([]));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCallSheetId]);

  async function handleGeneralAttach(files: FileList | null) {
    if (!files || files.length === 0) return;
    if (!isRealCallSheet(activeCallSheetId)) {
      toast.error("Save the call sheet first before attaching files.");
      return;
    }
    try {
      const fd = new FormData();
      fd.append("call_sheet", activeCallSheetId);
      Array.from(files).forEach(f => fd.append("files", f));
      const result: any = await api.uploadFile(DJANGO_STRIPBOARD.stripboardAttachment(), fd);
      const serverFiles = asApiList(result?.files ?? result?.data?.files ?? result?.attachments ?? result?.data ?? result);
      const uploaded: AttachmentFile[] =
        serverFiles
          .map(normalizeAttachmentFile)
          .filter((a): a is AttachmentFile => Boolean(a));
      if (uploaded.length > 0) {
        setGeneralAttachments(prev => [...prev, ...uploaded]);
      }
      toast.success(`${files.length} file${files.length > 1 ? "s" : ""} attached`);
      refreshPreviewDay();
    } catch (e: any) {
      console.error("Attachment upload failed:", e?.message);
      toast.error("Failed to attach file.");
    }
  }

  async function handleDeptAttach(cardId: string | undefined, cardName: string, files: FileList | null) {
    if (!files || files.length === 0) return;
    if (!isRealCallSheet(activeCallSheetId)) {
      toast.error("Save the call sheet first before attaching files.");
      return;
    }
    try {
      const fd = new FormData();
      fd.append("call_sheet", activeCallSheetId);
      fd.append("name", cardName);
      const desc = deptCards.find((d) => d.id === cardId)?.description ?? "";
      fd.append("description", desc);
      if (cardId) fd.append("id", cardId);
      Array.from(files).forEach(f => fd.append("files", f));
      const res: any = await (cardId
        ? api.uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), fd)
        : api.uploadFile(DJANGO_STRIPBOARD.stripboardDepartments(), fd));
      const newId = res?.data?.id ?? res?.id ? String(res?.data?.id ?? res?.id) : cardId;
      const resFiles = asApiList(res?.files ?? res?.data?.files ?? res?.document_files ?? []);
      const newFiles: AttachmentFile[] =
        resFiles.length > 0
          ? resFiles
              .map(normalizeAttachmentFile)
              .filter((a): a is AttachmentFile => Boolean(a))
          : Array.from(files).map((f) => ({ url: f.name }));
      setDeptCards((prev) => prev.map((d) =>
        (cardId ? d.id === cardId : d.name === cardName)
          ? { ...d, id: newId, files: [...d.files, ...newFiles] }
          : d
      ));
      toast.success(`${files.length} file${files.length > 1 ? "s" : ""} attached to ${cardName}`);
      // Refresh previewDay so document_files IDs are seeded — required for deletion
      refreshPreviewDay();
    } catch {
      toast.error("Failed to attach file.");
    }
  }

  async function handleDeleteAttachment(
    attachment: AttachmentFile,
    type: "general",
    deptCardId?: undefined,
    deptCardName?: undefined
  ): Promise<void>;
  async function handleDeleteAttachment(
    attachment: AttachmentFile,
    type: "dept",
    deptCardId: string | undefined,
    deptCardName: string
  ): Promise<void>;
  async function handleDeleteAttachment(
    attachment: AttachmentFile,
    type: "general" | "dept",
    deptCardId?: string,
    deptCardName?: string
  ) {
    if (attachment.id && isRealCallSheet(activeCallSheetId)) {
      try {
        if (type === "general") {
          await apiClient.delete(DJANGO_STRIPBOARD.stripboardAttachment(), {
            params: { id: attachment.id, call_sheet: activeCallSheetId },
          });
        } else {
          await apiClient.delete(DJANGO_STRIPBOARD.stripboardDepartmentsDeleteFile(), {
            params: { id: attachment.id },
          });
        }
      } catch (e: any) {
        console.error("Delete attachment failed:", e?.message);
        toast.error("Failed to delete attachment.");
        return;
      }
    }
    if (type === "general") {
      setGeneralAttachments((prev) => prev.filter((a) => a.url !== attachment.url));
    } else {
      setDeptCards((prev) =>
        prev.map((d) =>
          (deptCardId ? d.id === deptCardId : d.name === deptCardName)
            ? { ...d, files: d.files.filter((f) => f.url !== attachment.url) }
            : d
        )
      );
    }
    toast.success("Attachment removed");
  }

  function updateDeptName(cardId: string | undefined, oldName: string, newName: string) {
    setDeptCards((prev) => prev.map((d) =>
      (cardId ? d.id === cardId : d.name === oldName) ? { ...d, name: newName } : d
    ));
    if (!isRealCallSheet(activeCallSheetId) || !cardId) return;
    const currentDescription = deptCards.find((d) => d.id === cardId)?.description ?? "";
    clearTimeout(deptDebounceMap.current[`name-${cardId}`]);
    deptDebounceMap.current[`name-${cardId}`] = setTimeout(() => {
      const fd = new FormData();
      fd.append("id", cardId);
      fd.append("call_sheet", activeCallSheetId);
      fd.append("name", newName);
      fd.append("description", currentDescription);
      api.uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), fd)
        .then(() => toast.success("Department name updated"))
        .catch(() => toast.error("Failed to update department name"));
    }, 1000);
  }

  function updateDeptDescription(cardId: string | undefined, cardName: string, value: string) {
    setDeptCards((prev) => prev.map((d) =>
      (cardId ? d.id === cardId : d.name === cardName) ? { ...d, description: value } : d
    ));
    if (!isRealCallSheet(activeCallSheetId) || !cardId) return;
    clearTimeout(deptDebounceMap.current[cardId]);
    deptDebounceMap.current[cardId] = setTimeout(() => {
      const fd = new FormData();
      fd.append("id", cardId);
      fd.append("call_sheet", activeCallSheetId);
      fd.append("name", cardName);
      fd.append("description", value);
      api.uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), fd)
        .then(() => toast.success("Department saved"))
        .catch(() => toast.error("Failed to save department"));
    }, 1000);
  }

  function removeDept(cardId: string | undefined, cardName: string) {
    setDeptCards((prev) => prev.filter((d) => d.id !== cardId && d.name !== cardName));
    if (!cardId || !isRealCallSheet(activeCallSheetId)) return;
    apiClient.delete(DJANGO_STRIPBOARD.stripboardDepartments(), { params: { id: cardId } })
      .catch(() => {});
  }

  function handleAddDept() {
    setAddingDept(true);
    setDeptSearch("");
  }

  function removeDeptByName(name: string) {
    const card = deptCards.find((d) => d.name === name);
    removeDept(card?.id, name);
  }

  function commitNewDept(selectedDeptId: string) {
    const dept = departmentOptions.find((d) => d.id === selectedDeptId);
    if (!dept || deptCards.some((d) => d.name === dept.name)) return;
    const tempCard: DeptCard = { name: dept.name, description: "", files: [] };
    setDeptCards((prev) => [...prev, tempCard]);
    setAddingDept(false);
    setShowDeptPicker(false);
    if (!isRealCallSheet(activeCallSheetId)) return;
    const fd = new FormData();
    fd.append("call_sheet", activeCallSheetId);
    fd.append("department", dept.id);
    fd.append("description", "");
    api.uploadFile(DJANGO_STRIPBOARD.stripboardDepartments(), fd)
      .then((res: any) => {
        const newId = res?.data?.id ? String(res.data.id) : undefined;
        if (newId) {
          setDeptCards((prev) => prev.map((d) => d.name === dept.name && !d.id ? { ...d, id: newId } : d));
        }
      })
      .catch(() => {
        toast.error("Failed to add department");
        setDeptCards((prev) => prev.filter((d) => d !== tempCard));
      });
  }

  const activeCastNoteRow = castRows.find((row) => row.id === castNoteRowId) ?? null;
  const activeCrewNoteRow = crewRows.find((row) => row.id === crewNoteRowId) ?? null;

  function closeLocationModal() {
    setLocationModalOpen(false);
    setLocationDraft({ name: "", area: "", city: "", state: "", pincode: "", link: "" });
  }

  function saveLocationDraft() {
    if (!locationDraft.name.trim()) return;
    const newLocation = locationDraft.name.trim();
    const newDetail = [
      locationDraft.area,
      [locationDraft.city, locationDraft.state, locationDraft.pincode].filter(Boolean).join(", "),
    ]
      .filter(Boolean)
      .join("\n");
    const newLink = locationDraft.link.trim();
    setLocation(newLocation);
    setLocationDetail(newDetail);
    setLocationLink(newLink);
    setLocationRaw({ area: locationDraft.area, city: locationDraft.city, state: locationDraft.state, pincode: locationDraft.pincode });
    closeLocationModal();

    if (!isRealCallSheet(activeCallSheetId)) return;
    const payload: Record<string, string> = {
      call_sheet: activeCallSheetId,
      source: locationId ? locationSource : "manual",
      name: locationDraft.name.trim(),
      set_name: locationDraft.name.trim(),
      address: locationDraft.area.trim(),
      city: locationDraft.city.trim(),
      state: locationDraft.state.trim(),
      pincode: locationDraft.pincode.trim(),
      google_map_url: locationDraft.link.trim(),
    };
    if (locationId) {
      apiClient.patch(DJANGO_STRIPBOARD.location(), { ...payload, id: locationId })
        .then(() => { toast.success("Location updated"); refreshPreviewDay(); })
        .catch(() => toast.error("Failed to update location"));
    } else {
      apiClient.post(DJANGO_STRIPBOARD.location(), payload)
        .then((res: any) => {
          const newId = res?.data?.id ?? res?.data?.data?.id;
          if (newId) setLocationId(String(newId));
          toast.success("Location saved");
          refreshPreviewDay();
        })
        .catch(() => toast.error("Failed to save location"));
    }
  }

  function handleResetAddress() {
    if (isRealCallSheet(activeCallSheetId) && locationId) {
      apiClient.delete(DJANGO_STRIPBOARD.locationDelete(activeCallSheetId, locationId, locationSource))
        .then(() => { toast.success("Location removed"); refreshPreviewDay(); })
        .catch(() => toast.error("Failed to remove location"));
    }
    setLocation("");
    setLocationDetail("");
    setLocationLink("");
    setLocationId(undefined);
    setLocationSource("manual");
    setLocationRaw({ area: "", city: "", state: "", pincode: "" });
  }

  function addCastRow() {
    setCastRows((r) => [
      ...r,
      { id: Date.now().toString(), character: "", artist: "", pickup: "", onSet: activeGeneralCall, source: "manual" },
    ]);
    toast.success("Cast row added");
  }
  function addCastElement(element: CastElement) {
    // Check duplicate before setState to avoid side effects running twice (React strict mode)
    if (castRows.some((row) => row.character.toLowerCase() === element.character.toLowerCase())) return;
    setCastRows((rows) => [...rows, { id: element.id, castId: element.elementUnique ?? null, character: element.character, artist: "", pickup: "", onSet: activeGeneralCall, source: "scene" }]);
    if (isRealCallSheet(activeCallSheetId)) {
      apiClient.post(DJANGO_STRIPBOARD.stripboardCast(), {
        cast_id: element.id,
        call_sheet: activeCallSheetId,
        character: element.character,
        onset_time: toApiTime(activeGeneralCall),
      }).then((res: any) => {
        const newId = res?.data?.id ? String(res.data.id) : element.id;
        savedCastIds.current.add(newId);
        setCastRows((r) => r.map((c) => c.id === element.id ? { ...c, id: newId, castId: c.castId ?? element.elementUnique ?? null } : c));
        toast.success(`${element.character} added to cast`);
      }).catch(() => toast.error("Failed to add cast element"));
    } else {
      toast.success(`${element.character} added to cast`);
    }
  }
  function removeCastRow(id: string) {
    const row = castRows.find((c) => c.id === id);
    setCastRows((r) => r.filter((c) => c.id !== id));
    // A blank row that was never typed into never got POSTed to the backend —
    // nothing exists there to delete, so don't call the API (or show an error).
    if (!savedCastIds.current.has(id)) return;
    if (isRealCallSheet(activeCallSheetId)) {
      apiClient.delete(DJANGO_STRIPBOARD.stripboardCast(), {
        params: { cast_id: id, callsheet_id: activeCallSheetId, source: row?.source ?? "scene" },
      }).then(() => { toast.success("Cast member removed"); refreshPreviewDay(); })
        .catch(() => toast.error("Failed to remove cast member"));
    } else {
      toast.success("Cast member removed");
    }
  }
  function removeCastElement(element: CastElement) {
    setCastRows((r) => r.filter((c) => c.character.toLowerCase() !== element.character.toLowerCase()));
  }
  function updateCast(id: string, field: keyof CastRow, val: string) {
    setCastRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
    if (!isRealCallSheet(activeCallSheetId)) return;
    clearTimeout(castDebounceMap.current[id]);
    castDebounceMap.current[id] = setTimeout(() => {
      const rows = castRowsRef.current;
      const row = rows.find((c) => c.id === id);
      if (!row) return;
      if (savedCastIds.current.has(id) && isRealCallSheet(id)) {
        apiClient.patch(DJANGO_STRIPBOARD.stripboardCast(), {
          id,
          call_sheet: activeCallSheetId,
          ...(toApiTime(row.pickup) ? { pickup_time: toApiTime(row.pickup) } : {}),
          ...(toApiTime(row.onSet) ? { onset_time: toApiTime(row.onSet) } : {}),
          source: row.source ?? "scene",
        }).then(() => toast.success("Cast updated"))
          .catch((err: any) => {
            console.error("Cast PATCH failed:", err?.response?.data ?? err?.message);
            toast.error("Failed to update cast");
          });
      } else {
        if (!row.character.trim() && !row.artist.trim() && !toApiTime(row.pickup) && !toApiTime(row.onSet)) return;
        if (castPostInFlight.current.has(id)) return;
        castPostInFlight.current.add(id);
        apiClient.post(DJANGO_STRIPBOARD.stripboardCast(), {
          ...(row.castId ? { cast_id: row.castId } : {}),
          call_sheet: activeCallSheetId,
          character: row.character.trim() || "ROLE",
          artist: row.artist,
          ...(toApiTime(row.pickup) ? { pickup_time: toApiTime(row.pickup) } : {}),
          ...(toApiTime(row.onSet) ? { onset_time: toApiTime(row.onSet) } : {}),
        }).then((res: any) => {
          castPostInFlight.current.delete(id);
          const serverId = String(res?.data?.id ?? res?.id ?? id);
          savedCastIds.current.add(serverId);
          if (serverId !== id) {
            setCastRows((r) => r.map((c) => c.id === id ? { ...c, id: serverId } : c));
          }
        }).catch(() => {
          castPostInFlight.current.delete(id);
        });
      }
    }, 1000);
  }

  function addCrewRow() {
    setCrewRows((r) => [...r, { id: Date.now().toString(), dept: "", role: "", name: "", pickup: "", onSet: "" }]);
    toast.success("Crew row added");
  }
  function addCrewElement(dept: string, member: { id: string; name: string; role: string }) {
    if (crewRows.some((row) => (row.elementId ?? row.id) === member.id)) return;
    const tempId = `pending-${member.id}`;
    setCrewRows((rows) => [...rows, { id: tempId, elementId: member.id, crewId: null, dept, role: member.role, name: member.name, pickup: "", onSet: activeGeneralCall }]);
    if (isRealCallSheet(activeCallSheetId)) {
      apiClient.post(DJANGO_STRIPBOARD.stripboardCrew(), {
        element: member.id,
        call_sheet: activeCallSheetId,
      }).then((res: any) => {
        const newId = String(res?.data?.id ?? res?.id ?? member.id);
        const crewId = res?.data?.crew_id ?? res?.crew_id ?? null;
        savedCrewIds.current.add(newId);
        setCrewRows((r) => r.map((c) =>
          c.id === tempId ? { ...c, id: newId, crewId, elementId: member.id } : c
        ));
        setCrewNoteRowId((id) => (id === tempId ? newId : id));
        toast.success(`${member.name} added to crew`);
      }).catch(() => {
        setCrewRows((r) => r.filter((c) => c.id !== tempId));
        toast.error("Failed to add crew element");
      });
    } else {
      toast.success(`${member.name} added to crew`);
    }
  }
  function removeCrewRow(id: string) {
    setCrewRows((r) => r.filter((c) => c.id !== id));
    // A blank row that was never typed into never got POSTed to the backend —
    // nothing exists there to delete, so don't call the API (or show an error).
    if (!savedCrewIds.current.has(id)) return;
    if (isRealCallSheet(activeCallSheetId)) {
      apiClient.delete(DJANGO_STRIPBOARD.stripboardCrew(), {
        params: { id },
      }).then(() => { toast.success("Crew member removed"); refreshPreviewDay(); })
        .catch(() => toast.error("Failed to remove crew member"));
    } else {
      toast.success("Crew member removed");
    }
  }
  function removeCrewElement(_dept: string, member: { id: string }) {
    setCrewRows((r) => r.filter((c) => c.id !== member.id));
  }
  function updateCrew(id: string, field: keyof CrewRow, val: string) {
    setCrewRows((r) => r.map((c) => c.id === id ? { ...c, [field]: val } : c));
    if (!isRealCallSheet(activeCallSheetId)) return;
    clearTimeout(crewDebounceMap.current[id]);
    crewDebounceMap.current[id] = setTimeout(() => {
      const rows = crewRowsRef.current;
      const row = rows.find((c) => c.id === id);
      if (!row) return;
      if (savedCrewIds.current.has(id)) {
        apiClient.patch(DJANGO_STRIPBOARD.stripboardCrew(), {
          id,
          name: row.name,
          department: row.dept,
          role: row.role,
          ...(toApiTime(row.pickup) ? { pickup_time: toApiTime(row.pickup) } : {}),
          ...(toApiTime(row.onSet) ? { onset_time: toApiTime(row.onSet) } : {}),
        }).catch(() => toast.error("Failed to update crew"));
      } else if (row.name.trim() || row.dept.trim() || row.role.trim()) {
        if (crewPostInFlight.current.has(id)) return;
        crewPostInFlight.current.add(id);
        apiClient.post(DJANGO_STRIPBOARD.stripboardCrew(), {
          call_sheet: activeCallSheetId,
          ...(row.crewId ? { cast_id: row.crewId } : {}),
          department: row.dept,
          role: row.role,
          name: row.name,
          ...(toApiTime(row.pickup) ? { pickup_time: toApiTime(row.pickup) } : {}),
          ...(toApiTime(row.onSet) ? { onset_time: toApiTime(row.onSet) } : {}),
        }).then((res: any) => {
          crewPostInFlight.current.delete(id);
          const serverId = String(res?.data?.id ?? res?.id ?? id);
          savedCrewIds.current.add(serverId);
          if (serverId !== id) {
            setCrewRows((r) => r.map((c) => c.id === id ? { ...c, id: serverId } : c));
          }
        }).catch(() => {
          crewPostInFlight.current.delete(id);
          toast.error("Failed to add crew");
        });
      }
    }, 1200);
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
    const dayOk = await publishDay(currentDay.id);
    // Only call publishStripboard when we have a real call-sheet UUID (not a local fallback ID)
    const isRealUUID = (id: string) =>
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

    // Fire schedule-preview (PDF/email content) as a background task — its
    // failure must not block the publish flow since publishDay already marks the
    // day as completed.
    if (activeStripboardId && isRealUUID(activeCallSheetId)) {
      const deptReqs = deptCards
        .filter((d) => d.description.trim())
        .map(({ name, description }) => ({ name, description }));
      const payload = [{
        id: currentDay.id,
        note: generalNotes,
        interval: { title: "Lunch", time: `${lunchStart} to ${lunchEnd}` },
        casts: castRows.map((c) => ({
          character: c.character,
          artist: c.artist,
          ...(toApiTime(c.pickup) ? { pickup_time: toApiTime(c.pickup) } : {}),
          ...(toApiTime(c.onSet) ? { onset_time: toApiTime(c.onSet) } : {}),
        })),
        crews: crewRows.map((c) => ({
          department: c.dept,
          role: c.role,
          name: c.name,
          ...(toApiTime(c.pickup) ? { pickup_time: toApiTime(c.pickup) } : {}),
          ...(toApiTime(c.onSet) ? { onset_time: toApiTime(c.onSet) } : {}),
        })),
        department_requirements: deptReqs,
      }];
      // Non-blocking — don't await so failures don't affect the success screen
      publishStripboard(activeStripboardId, payload).catch(() => {});
    }

    setPublishing(false);
    if (dayOk) {
      // Don't call onPublish() here — it closes the overlay before the user
      // can see the success screen. The user exits via "Return to Dashboard".
      setPublished(true);
    } else {
      toast.error("Failed to publish call sheet. Please try again.");
    }
  }

  const callSheetOptions = rawCallSheetOptions.map((sheet, index) => ({
    id: sheet.id || `call-sheet-${index}`,
    name: sheet.name || `Call Sheet ${index + 1}`,
    from_time: sheet.from_time,
    to_time: sheet.to_time,
    label: sheet.label,
  }));
  const enabledBlocks = callSheetOptions;
  const activeCallSheet = callSheetOptions.find((cs) => cs.id === activeCallSheetId) ?? callSheetOptions[0];
  const activeGeneralCall = formatCallTime(activeCallSheet?.from_time) || generalCall;
  const activeEstWrap = formatCallTime(activeCallSheet?.to_time) || estWrap;
  const fallbackCallSheetId = callSheetOptions[0]?.id ?? "";

  function callSheetTimeLabel(callSheet: CallSheetOption) {
    if (callSheet.label) return callSheet.label;
    const from = formatCallTime(callSheet.from_time);
    const to = formatCallTime(callSheet.to_time);
    if (from && to) return `${from}–${to}`;
    return from || to || "";
  }

  function getPlacementCallSheetId(placement: StripboardDay["scenes"][number]) {
    // Use the server-authoritative mapping from schedule-preview/v2 when available
    const fromPreview = sceneCallSheetIdMap[placement.id];
    if (fromPreview && callSheetOptions.some((sheet) => sheet.id === fromPreview)) return fromPreview;
    // Fall back to the call_sheet field on the placement (may be present on some responses)
    const raw = placement.call_sheet;
    const rawId = typeof raw === "string" ? raw : (raw as any)?.id;
    if (rawId && callSheetOptions.some((sheet) => sheet.id === rawId)) return rawId;
    // Last resort: infer from scene label
    const label = placement.breakdown?.scene_label ?? "";
    const nightSheet = callSheetOptions.find((sheet) => /night/i.test(sheet.name));
    const daySheet = callSheetOptions.find((sheet) => /regular|day/i.test(sheet.name)) ?? callSheetOptions[0];
    if (/\bNIGHT\b/i.test(label) && nightSheet) return nightSheet.id;
    return daySheet?.id ?? fallbackCallSheetId;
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
      // Re-fetch preview data so sceneCallSheetIdMap reflects the switch
      if (activeStripboardId) {
        apiClient
          .get(DJANGO_STRIPBOARD.previewV2ByStripboard(activeStripboardId))
          .then((res: any) => {
            const list = asApiList(res);
            const matched = list.find((d: any) => d.id === currentDay.id);
            setPreviewDay(matched ?? null);
          })
          .catch(() => {
            toast.error("Failed to load call sheet preview. Please try again.");
          });
      }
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
  const castElementsByName = new Map<string, CastElement>();
  apiCastElements.forEach((element) => {
    castElementsByName.set(element.character.toLowerCase(), element);
  });
  [
    ...currentDay.scenes.flatMap((placement) => placement.breakdown?.characters ?? []),
    ...breakdownScenes.flatMap((scene) => scene.characters ?? []),
  ]
    .map((character) => character.trim())
    .filter(Boolean)
    .forEach((character) => {
      const key = character.toLowerCase();
      if (!castElementsByName.has(key)) {
        castElementsByName.set(key, {
          id: `cast-element-${character.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
          character,
        });
      }
    });
  const castElements = Array.from(castElementsByName.values());
  const dateLabel = format(parseISO(currentDay.date), "EEEE, d MMM yyyy").toUpperCase();
  const totalPages = currentDay.scenes.reduce((acc, p) => {
    const n = parseFloat(p.breakdown?.pages ?? "0");
    return acc + (isNaN(n) ? 0 : n);
  }, 0);

  // ── Main overlay (success screen lives inside the same panel) ───────────────
  return (
    <div className="fixed inset-0 z-50 flex h-screen">
      <div className="flex-1 bg-black/40 h-full" onClick={onClose} />

      <div className="w-full sm:max-w-[960px] h-full bg-[#F9FAFB] flex flex-col text-gray-900 border-l border-gray-200 shadow-2xl overflow-hidden relative">
        {published && (
          <CallSheetSuccessView
            day={currentDay}
            dayIndex={dayIndex}
            castCount={castRows.length}
            crewCount={crewRows.length}
            activeGeneralCall={activeGeneralCall}
            location={location}
            totalPages={totalPages}
            enabledBlocks={enabledBlocks}
            sceneCSMap={sceneCallSheetIdMap}
            otherDays={
              stripboardMasters
                .find((master) => master.id === activeStripboardId)
                ?.stripboard.filter((d) => d.id !== currentDay.id) ?? []
            }
            onClose={onClose}
            onDownloadPDF={handleDownloadPDF}
          />
        )}
        {!published && (<>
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
          <div className="w-full max-w-[850px] bg-white shadow-2xl p-12 min-h-[1000px] border border-gray-200 text-gray-900 relative">
            {/* Dark top bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900" />

            {/* Call sheet block selector */}
            <div className="inline-flex max-w-full items-center mb-3 p-1 gap-1 overflow-x-auto" style={{ background: "#F3F4F6", borderRadius: 10 }}>
              {callSheetOptions.map((cs) => {
                const active = cs.id === (activeCallSheet?.id ?? activeCallSheetId);
                return (
                  <button
                    key={cs.id}
                    type="button"
                    onClick={() => setActiveCallSheetId(cs.id)}
                    className="relative flex min-w-[194px] flex-none items-center justify-center px-3.5 transition-all cursor-pointer"
                    style={{
                      height: 28.5,
                      borderRadius: 8,
                      background: active ? "#FFFFFF" : "transparent",
                      boxShadow: active ? "0px 1px 3px rgba(0,0,0,0.1), 0px 1px 2px -1px rgba(0,0,0,0.1)" : "none",
                    }}
                  >
                    <span
                      className="text-[11px] font-[900] uppercase tracking-wide leading-[16px] whitespace-nowrap"
                      style={{
                        fontFamily: "Inter, sans-serif",
                        color: active ? "#101828" : "#99A1AF",
                      }}
                    >
                      {cs.name}
                      <span
                        className="ml-1.5 text-[10px] font-[500] normal-case tracking-normal"
                        style={{ color: active ? "#6B7280" : "#99A1AF" }}
                      >
                        {callSheetTimeLabel(cs)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Call sheet header */}
            <div className="flex items-end justify-between gap-4 pb-5 border-b border-gray-200">
              <div className="min-w-0 flex-1">
                <h1
                  className="truncate text-2xl font-extrabold uppercase leading-[1.5rem] tracking-[-0.0375rem] text-[#101828]"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  {activeCallSheet?.name ?? "Regular"} Call Sheet
                </h1>
                <div
                  className="flex items-center gap-2 mt-1 text-sm font-semibold leading-5 text-[#6A7282]"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{activeGeneralCall} — {activeEstWrap}</span>
                </div>
                <div className="mt-3 flex items-center gap-3" style={{ fontFamily: "Inter, sans-serif" }}>
                  <span
                    className="rounded px-2.5 py-0.5 text-[10px] font-semibold text-white"
                    style={{ background: "#101828", lineHeight: "13px", letterSpacing: "0.25px" }}
                  >
                    DAY {dayIndex}
                  </span>
                  <span className="text-[12px] font-semibold leading-4 text-[#D1D5DC]" style={{ fontFamily: "Poppins, sans-serif" }}>
                    |
                  </span>
                  <span className="text-[12px] font-semibold uppercase leading-4 tracking-[0.3px] text-[#6A7282]">
                    {dateLabel}
                  </span>
                </div>
              </div>
              <div
                className="flex w-[208.41px] shrink-0 flex-col items-end gap-4 p-0"
                style={{ minHeight: 90.5, fontFamily: "Inter, sans-serif" }}
              >
                <div className="flex w-full min-w-0 flex-col items-end self-stretch gap-0.5 p-0">
                  <p className="w-full shrink-0 text-right text-[10px] font-semibold uppercase leading-[15px] tracking-[2px] text-[#99A1AF]">
                    Production
                  </p>
                  <p
                    className="w-full min-w-0 whitespace-nowrap text-right text-xl font-extrabold leading-7 tracking-[-0.03125rem] text-[#101828]"
                    style={{ fontFamily: "Inter, sans-serif" }}
                    title={movieTitle}
                  >
                    {movieTitle}
                  </p>
                </div>
                <div
                  className="flex w-full flex-row items-start justify-end gap-6 p-0"
                  style={{ height: 29.5 }}
                >
                  <div className="flex flex-none flex-col items-end p-0" style={{ width: 89.39 }}>
                    <p className="w-full text-right text-[10px] font-semibold uppercase leading-[14px] text-[#99A1AF]">
                      Director
                    </p>
                    <input
                      value={directorName}
                      onChange={(e) => setDirectorName(e.target.value)}
                      placeholder="Director name"
                      className="w-full bg-transparent text-right text-[12px] font-extrabold uppercase leading-4 text-[#1E2939] outline-none border-b border-transparent transition placeholder:font-normal placeholder:normal-case placeholder:text-[#99A1AF] focus:border-[#99A1AF]"
                    />
                  </div>
                  <div className="flex flex-none flex-col items-end p-0" style={{ width: 95.02 }}>
                    <p className="w-full text-right text-[10px] font-semibold uppercase leading-[14px] text-[#99A1AF]">
                      Producer
                    </p>
                    <input
                      value={producerName}
                      onChange={(e) => setProducerName(e.target.value)}
                      placeholder="Producer name"
                      className="w-full bg-transparent text-right text-[12px] font-extrabold uppercase leading-4 text-[#1E2939] outline-none border-b border-transparent transition placeholder:font-normal placeholder:normal-case placeholder:text-[#99A1AF] focus:border-[#99A1AF]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Time grid */}
            <div className="grid grid-cols-4 gap-0 border-y border-gray-300 divide-x divide-gray-300">
              {[
                { label: "GENERAL CALL", value: activeGeneralCall, setter: setGeneralCall },
                { label: "READY TO SHOOT", value: readyToShoot, setter: setReadyToShoot },
                { label: "LUNCH", value: `${lunchStart} – ${lunchEnd}`, setter: null },
                { label: "EST. WRAP", value: activeEstWrap, setter: setEstWrap },
              ].map((item, idx) => (
                <div key={item.label} className={`text-center py-1.5 px-2 ${idx === 3 ? "bg-gray-50" : ""}`}>
                  <p
                    className="mb-0.5 text-center text-[0.625rem] font-bold uppercase leading-[0.9375rem] tracking-[0.0625rem] text-[#6A7282]"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {item.label}
                  </p>
                  {item.setter ? (
                    <input
                      value={item.value}
                      onChange={(e) => item.setter!(e.target.value)}
                      className={`w-full bg-transparent text-center text-base font-extrabold leading-[1rem] outline-none border-b border-transparent focus:border-blue-300 transition ${idx === 3 ? "text-[#E7000B]" : "text-[#101828]"}`}
                      style={{ fontFamily: "Inter, sans-serif" }}
                    />
                  ) : (
                    <p
                      className="text-center text-base font-extrabold leading-[1rem] text-[#101828]"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {item.value}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {(() => {
              const activeCS = (previewDay?.stripboard_callsheets ?? []).find((cs: any) => cs.id === activeCallSheetId);
              const activeLocations: any[] = activeCS?.locations ?? [];
              if (activeLocations.length === 0) {
                return (
                  <CallSheetLocationSection
                    location={location}
                    locationDetail={locationDetail}
                    locationLink={locationLink}
                    onAddAddress={() => {
                      setLocationId(undefined);
                      setLocationSource("manual");
                      setLocationDraft({ name: "", area: "", city: "", state: "", pincode: "", link: "" });
                      setLocationModalOpen(true);
                    }}
                    onEditAddress={(draft) => {
                      setLocationDraft({ ...draft, ...locationRaw, name: location, link: locationLink });
                      setLocationModalOpen(true);
                    }}
                    onResetAddress={handleResetAddress}
                  />
                );
              }
              return (
                <div className="flex flex-col">
                  {activeLocations.map((loc: any, i: number) => {
                    const locId = String(loc.id ?? "");
                    const locName = loc.name || loc.set_name || "";
                    const locDetail = [loc.address, [loc.city, loc.state, loc.pincode].filter(Boolean).join(", ")].filter(Boolean).join("\n");
                    const locLink = loc.google_map_url ?? "";
                    const locSource = loc.source ?? "manual";
                    return (
                      <CallSheetLocationSection
                        key={locId}
                        location={locName}
                        showHeader={i === 0}
                        locationDetail={locDetail}
                        locationLink={locLink}
                        onAddAddress={() => {
                          setLocationId(undefined);
                          setLocationSource("manual");
                          setLocationDraft({ name: "", area: "", city: "", state: "", pincode: "", link: "" });
                          setLocationModalOpen(true);
                        }}
                        onEditAddress={() => {
                          setLocationId(locId || undefined);
                          setLocationSource(locSource);
                          setLocationRaw({ area: loc.address ?? "", city: loc.city ?? "", state: loc.state ?? "", pincode: loc.pincode ?? "" });
                          setLocationDraft({ name: locName, area: loc.address ?? "", city: loc.city ?? "", state: loc.state ?? "", pincode: loc.pincode ?? "", link: locLink });
                          setLocationModalOpen(true);
                        }}
                        onResetAddress={() => {
                          if (isRealCallSheet(activeCallSheetId) && locId) {
                            apiClient.delete(DJANGO_STRIPBOARD.locationDelete(activeCallSheetId, locId, locSource))
                              .then(() => { toast.success("Location removed"); refreshPreviewDay(); })
                              .catch(() => toast.error("Failed to remove location"));
                          }
                        }}
                      />
                    );
                  })}
                </div>
              );
            })()}

            {/* Import Cast & Crew Members */}
            <div className="mt-[1.12rem] flex flex-col items-start self-stretch border-t border-gray-200 pt-4">
              <div className="mb-1 w-full text-center">
                <p
                  className="mb-1 text-center text-[0.875rem] font-extrabold uppercase leading-[1.3125rem] tracking-[0.04375rem] text-[#6A7282]"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Import Cast & Crew Members
                </p>
                <p
                  className="text-center text-[0.75rem] font-medium leading-[1rem] text-[#99A1AF]"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Select a source to populate your schedule with cast and crew details.
                </p>
              </div>
              <div className="grid w-full grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
                <button
                  onClick={() => setBudgetPickerOpen(true)}
                  className="h-20 w-full bg-white border border-gray-200 rounded-lg p-3 flex items-center gap-3 shadow-md hover:border-gray-400 hover:shadow-lg transition-all group text-left cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-[#4880FF] group-hover:bg-[#4880FF] group-hover:text-white transition-colors">
                    <FileText className="w-[18px] h-[18px]" />
                  </div>
                  <div>
                    <p className="text-[14px] font-[900] text-gray-900 uppercase tracking-wide">Approved Budget List</p>
                    <p className="text-[12px] font-medium text-gray-500">Import cast from approved budget</p>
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
                    <p className="text-[14px] font-[900] text-gray-900 uppercase tracking-wide">Talent Database</p>
                    <p className="text-[12px] font-medium text-gray-500">Add cast from talent database</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Shooting schedule table */}
            <div className={callSheetAfterButtonsClass}>
              <div className="flex w-full items-end justify-between mb-2 pb-1 border-b border-gray-800">
                <div className="flex items-center gap-3">
                  <p
                    className="text-[0.875rem] font-black uppercase leading-[1.25rem] tracking-[0.0875rem] text-[#101828]"
                    style={interFontStyle}
                  >
                    Shooting Schedule
                  </p>
                  <span className="text-[10px] font-[900] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                    {activeSheetSceneCount} scene{activeSheetSceneCount !== 1 ? "s" : ""}
                  </span>
                </div>
                <span
                  className="text-[0.625rem] font-medium italic leading-[0.9375rem] text-[#99A1AF]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  {otherSheetSceneCount} scene{otherSheetSceneCount !== 1 ? "s" : ""} on{" "}
                  {inactiveCallSheetOptions.length === 1
                    ? inactiveCallSheetOptions[0].name
                    : "other call sheets"}
                </span>
              </div>
              <div className="w-full border border-gray-800 rounded-none bg-white shadow-none">
                <table className="w-full text-sm border-collapse">
                  <thead className="bg-gray-50">
                    <tr>
                      {["SCN", "SET / DESCRIPTION", "D/N", "I/E", "CAST", ""].map((h) => (
                        <th
                          key={h || "action"}
                          className="border-b border-r border-gray-800 px-3 py-2 text-left text-[0.75rem] font-bold uppercase leading-[1.07144rem] tracking-[0.03125rem] text-[#4A5565] last:border-r-0"
                          style={interFontStyle}
                        >
                          {h}
                        </th>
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
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center font-[900]">{sc.scene_number}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3">
                              <div
                                className="uppercase text-[0.875rem] font-bold leading-[1.16669rem] text-[#101828]"
                                style={interFontStyle}
                              >
                                {sc.scene_label}
                              </div>
                            </td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-[900] uppercase">{parseDayNight(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-center text-[12px] font-[900] uppercase">{parseIntExt(sc.scene_label)}</td>
                            <td className="border-b border-r border-gray-800 px-3 py-3 text-xs font-mono text-gray-600">
                              {(sc.characters ?? []).length > 0 ? (sc.characters ?? []).join(", ") : "1, 2"}
                            </td>
                            <td
                              className="border-b border-[#1E2939] relative"
                              style={{ width: 58.57, height: 49, minWidth: 58.57 }}
                            >
                              <button
                                type="button"
                                title={callSheetOptions.length <= 2 ? `Move to ${inactiveCallSheetOptions[0]?.name ?? "next"} Call` : "Choose call sheet"}
                                onClick={() => handleSwitchClick(placement.id)}
                                disabled={inactiveCallSheetOptions.length === 0}
                                className="absolute flex flex-col items-center justify-center hover:bg-gray-100 hover:text-[#4880FF] disabled:opacity-30 transition-colors rounded-[4px]"
                                style={{ left: 8.5, top: 8.5, width: 41.57, height: 32, padding: 4, gap: 2 }}
                              >
                                {callSheetOptions.length <= 2 ? (
                                  <ArrowRight style={{ width: 10, height: 10, color: "#99A1AF" }} />
                                ) : (
                                  <ChevronDown style={{ width: 10, height: 10, color: "#99A1AF" }} />
                                )}
                                <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 900, fontSize: 8, lineHeight: "12px", textAlign: "center", letterSpacing: "0.2px", textTransform: "uppercase", color: "#99A1AF", width: 35 }}>
                                  Switch
                                </span>
                              </button>
                              {switchMenuPlacementId === placement.id && callSheetOptions.length > 2 && (
                                <div className="absolute right-0 top-full z-20 min-w-36 bg-white border border-gray-200 shadow-lg rounded-md py-1 text-left">
                                  {inactiveCallSheetOptions.map((cs) => (
                                    <button
                                      key={cs.id}
                                      type="button"
                                      onClick={() => handleSwitchScene(placement.id, cs.id)}
                                      className="w-full px-3 py-2 text-[11px] font-[900] uppercase text-gray-600 hover:bg-gray-50 hover:text-[#4880FF] text-left"
                                    >
                                      {cs.name}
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

            <div className={callSheetTableSectionClass}>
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
            </div>

            <div className={callSheetTableSectionClass}>
            <CrewCallTimesTable
              rows={crewRows}
              elementGroups={apiCrewElementGroups}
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
              onOpenNote={setCrewNoteRowId}
            />
            </div>

            <div className={callSheetTableSectionClass}>
            <CallSheetRentalEquipment
              dayId={currentDay.id}
              callSheetId={isRealCallSheet(activeCallSheetId) ? activeCallSheetId : undefined}
              serverRentals={(previewDay?.stripboard_callsheets ?? []).find((cs: any) => cs.id === activeCallSheetId)?.rental_equipment ?? []}
              onRentalsChanged={refreshPreviewDay}
            />
            </div>

            {/* General Notes */}
            <div className={callSheetTableSectionClass}>
              <div className="mb-2 flex w-full items-center justify-between">
                <p className="text-xs font-black text-gray-900 uppercase tracking-wide">General Notes / Agenda</p>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    style={{
                      position: "relative",
                      width: 90,
                      height: 15,
                      fontFamily: "Poppins, sans-serif",
                      fontStyle: "italic",
                      fontWeight: 500,
                      fontSize: 10,
                      lineHeight: "15px",
                      color: "#99A1AF",
                    }}
                  >
                    File Size Max. 5MB
                  </span>
                  <button
                    type="button"
                    onClick={() => generalFileRef.current?.click()}
                    className="flex shrink-0 items-center gap-1 text-xs font-black text-blue-500 cursor-pointer transition hover:text-blue-700"
                  >
                    <Paperclip className="w-3 h-3" /> Attach File
                  </button>
                </div>
              </div>
              <input
                ref={generalFileRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => handleGeneralAttach(e.target.files)}
              />
              <textarea
                value={generalNotes}
                onChange={(e) => {
                  const val = e.target.value;
                  setGeneralNotes(val);
                  if (!isRealCallSheet(activeCallSheetId)) return;
                  if (notesDebounce.current) clearTimeout(notesDebounce.current);
                  notesDebounce.current = setTimeout(() => {
                    apiClient.patch(DJANGO_STRIPBOARD.previewV2(), { id: activeCallSheetId, note: val })
                      .then(() => toast.success("Notes updated"))
                      .catch(() => {});
                  }, 1000);
                }}
                placeholder="Enter general notes for the entire crew..."
                rows={3}
                className="w-full border border-gray-800 rounded-none px-4 py-3 text-xs text-gray-900 placeholder:text-gray-500 placeholder:font-semibold outline-none focus:border-[#4880FF] transition resize-none bg-white shadow-none"
              />
              {generalAttachments.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {generalAttachments.map((att, i) => {
                    const label = `Attachment ${i + 1}`;
                    const isUrl = /^https?:\/\//i.test(att.url);
                    return (
                      <span key={i} className="flex items-center gap-1 text-[10px] bg-blue-50 text-blue-600 border border-blue-200 px-2 py-0.5 rounded">
                        <Paperclip className="w-2.5 h-2.5 shrink-0" />
                        {isUrl ? (
                          <a href={att.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {label}
                          </a>
                        ) : (
                          <span>{label}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteAttachment(att, "general")}
                          className="ml-0.5 text-blue-300 hover:text-red-500 transition-colors"
                          title="Remove attachment"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Departmental Notes */}
            <div className={callSheetTableSectionClass}>
              <div className="flex w-full items-center justify-between mb-3">
                <p className={deptTitleClass} style={interFontStyle}>
                  Departmental Requirements
                </p>
                <button
                  type="button"
                  onClick={handleAddDept}
                  className={`${callSheetActionButtonClass} cursor-pointer`}
                  style={interFontStyle}
                >
                  <Plus className="w-3 h-3" /> ADD DEPT
                </button>
              </div>
              <div className="box-border grid w-full grid-cols-1 gap-0 rounded-none border border-[#1E2939] bg-white md:grid-cols-2">
                {deptCards.map((card, index) => {
                  const lastRowStart = deptCards.length - (deptCards.length % 2 === 0 ? 2 : 1);
                  const isLeftCol = index % 2 === 0;
                  const showBottomBorder = index < lastRowStart;
                  const showRightBorder = isLeftCol;
                  const cardKey = card.id ?? card.name;

                  return (
                    <div
                      key={cardKey}
                      className={[
                        "box-border flex min-h-[10rem] flex-col bg-white",
                        showBottomBorder ? "border-b border-[#1E2939]" : "",
                        showRightBorder ? "md:border-r md:border-[#1E2939]" : "",
                      ].join(" ")}
                    >
                      <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-4">
                        <input
                          value={card.name}
                          onChange={(e) => updateDeptName(card.id, card.name, e.target.value)}
                          className={`${deptTitleClass} bg-transparent focus:outline-none focus:bg-blue-50 rounded px-1 -mx-1`}
                          style={interFontStyle}
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => deptFileRefs.current[cardKey]?.click()}
                            className="shrink-0 cursor-pointer transition hover:text-blue-500"
                            title="Attach file to this department"
                          >
                            <Paperclip className="h-3.5 w-3.5 text-[#D1D5DC] hover:text-blue-400" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeDept(card.id, card.name)}
                            className="shrink-0 cursor-pointer transition"
                            title="Remove department"
                          >
                            <Plus className="h-3.5 w-3.5 rotate-45 text-[#D1D5DC] hover:text-red-400" />
                          </button>
                        </div>
                      </div>
                      <input
                        ref={(el) => { deptFileRefs.current[cardKey] = el; }}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => handleDeptAttach(card.id, card.name, e.target.files)}
                      />
                      <div className="flex shrink-0 flex-col self-stretch px-5">
                        <div className="h-px w-full shrink-0 border-b border-[#F3F4F6]" />
                      </div>
                      <div className="flex min-h-[7.0625rem] flex-1 flex-col px-5 py-3">
                        <textarea
                          value={card.description}
                          onChange={(e) => updateDeptDescription(card.id, card.name, e.target.value)}
                          placeholder={`Notes for ${card.name}...`}
                          className={`m-0 h-full min-h-[5rem] w-full flex-1 resize-none border-0 bg-transparent p-0 shadow-none outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 ${deptNotesTextClass}`}
                          style={interFontStyle}
                        />
                      </div>
                      {card.files.length > 0 && (
                        <div className="flex shrink-0 flex-wrap gap-1 px-5 pb-3">
                          {card.files.map((att, i) => {
                            const label = `File ${i + 1}`;
                            const isUrl = /^https?:\/\//i.test(att.url);
                            return (
                              <span key={i} className="flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[9px] text-blue-600">
                                <Paperclip className="h-2 w-2 shrink-0" />
                                {isUrl ? (
                                  <a href={att.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                    {label}
                                  </a>
                                ) : (
                                  <span>{label}</span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAttachment(att, "dept", card.id, card.name)}
                                  className="ml-0.5 text-blue-300 hover:text-red-500 transition-colors"
                                  title="Remove"
                                >
                                  <X className="w-2 h-2" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* New dept inline card — trigger opens the dept picker anchored to this input */}
                {addingDept && (
                  <div className="box-border flex min-h-[10rem] flex-col border-b border-[#1E2939] bg-blue-50/30 md:border-r-0">
                    <div className="relative flex shrink-0 items-center gap-1.5 px-5 pb-2 pt-4">
                      <button
                        type="button"
                        onClick={() => setShowDeptPicker((v) => !v)}
                        className={`flex-1 cursor-pointer border-0 bg-transparent text-left outline-none ring-0 ${deptTitleClass}`}
                        style={interFontStyle}
                      >
                        Select department...
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => { e.preventDefault(); setAddingDept(false); setShowDeptPicker(false); }}
                        className="shrink-0 cursor-pointer text-gray-300 transition hover:text-gray-500"
                        title="Cancel"
                      >
                        <Plus className="h-3 w-3 rotate-45" />
                      </button>
                      {showDeptPicker && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => { setShowDeptPicker(false); setAddingDept(false); }}
                          />
                          <div className="absolute bottom-full left-0 z-50 mb-2">
                            <DepartmentPicker
                              departments={departmentOptions}
                              search={deptSearch}
                              addedNames={new Set(deptCards.map((d) => d.name))}
                              onSearchChange={setDeptSearch}
                              onClose={() => { setShowDeptPicker(false); setAddingDept(false); }}
                              onAdd={(dept) => commitNewDept(dept.id)}
                              onRemove={removeDeptByName}
                            />
                          </div>
                        </>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col self-stretch px-5">
                      <div className="h-px w-full shrink-0 border-b border-[#F3F4F6]" />
                    </div>
                    <div className="px-5 py-3">
                      <textarea
                        placeholder="Notes for this department..."
                        disabled
                        className={`m-0 w-full resize-none border-0 bg-transparent p-0 outline-none ring-0 focus:outline-none focus:ring-0 ${deptNotesTextClass}`}
                        style={interFontStyle}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <TalentBudgetPicker
          open={crewPickerOpen}
          mode="talent"
          onClose={() => setCrewPickerOpen(false)}
          onConfirm={handlePickedTalents}
        />
        <TalentBudgetPicker
          open={budgetPickerOpen}
          mode="budget"
          movieId={movieId}
          onClose={() => setBudgetPickerOpen(false)}
          onConfirm={handleBudgetConfirm}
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
            onNoteChange={(note) => {
              setCastNotes((notes) => ({ ...notes, [activeCastNoteRow.id]: note }));
              if (isRealCallSheet(activeCallSheetId) && savedCastIds.current.has(activeCastNoteRow.id)) {
                clearTimeout(castNoteDebounceMap.current[activeCastNoteRow.id]);
                castNoteDebounceMap.current[activeCastNoteRow.id] = setTimeout(() => {
                  const row = castRowsRef.current.find((c) => c.id === activeCastNoteRow.id);
                  apiClient.patch(DJANGO_STRIPBOARD.stripboardCast(), {
                    id: activeCastNoteRow.id,
                    call_sheet: activeCallSheetId,
                    note,
                    source: row?.source ?? "scene",
                  }).then(() => toast.success("Note saved"))
                    .catch(() => toast.error("Failed to save note"));
                }, 1000);
              }
            }}
            onClose={() => setCastNoteRowId(null)}
          />
        )}

        {activeCrewNoteRow && (
        <CallSheetNoteDialog
          eyebrow="Crew Note"
          title={`${activeCrewNoteRow.role || "Role"} - ${activeCrewNoteRow.name || "Crew Member"}`}
          note={crewNotes[activeCrewNoteRow.id] ?? ""}
          onNoteChange={(note) => {
            setCrewNotes((notes) => ({ ...notes, [activeCrewNoteRow.id]: note }));
            if (isRealCallSheet(activeCallSheetId) && savedCrewIds.current.has(activeCrewNoteRow.id)) {
              clearTimeout(crewNoteDebounceMap.current[activeCrewNoteRow.id]);
              crewNoteDebounceMap.current[activeCrewNoteRow.id] = setTimeout(() => {
                apiClient.patch(DJANGO_STRIPBOARD.stripboardCrew(), {
                  id: activeCrewNoteRow.id,
                  note,
                }).then(() => toast.success("Note saved"))
                  .catch(() => toast.error("Failed to save note"));
              }, 1000);
            }
          }}
          onClose={() => setCrewNoteRowId(null)}
        />
        )}

        <CallSheetFooter
          canPublish={castRows.length > 0 || crewRows.length > 0}
          publishing={publishing}
          onClose={onClose}
          onPublish={handlePublish}
        />
        </>)}
      </div>
    </div>
  );
}
