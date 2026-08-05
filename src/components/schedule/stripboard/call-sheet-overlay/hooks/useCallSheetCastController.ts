"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type {
  CallSheetCastRow,
  StripboardDay,
} from "@/store/useStripBoardStore";
import type { CastElement } from "@/components/schedule/stripboard/CastElementPicker";
import { isRealCallSheet, toApiTime } from "../utils";

interface UseCallSheetCastControllerParams {
  activeCallSheetId: string;
  activeGeneralCall: string;
  activePreviewCallSheet: any;
  currentDay: StripboardDay;
  breakdownScenes: any[];
  apiCastElements: CastElement[];
  loadCastElements: (callSheetId: string) => Promise<boolean>;
  refreshPreviewDay: () => Promise<any>;
}

type CastRow = CallSheetCastRow & {
  artistUserId?: string;
};

export function useCallSheetCastController({
  activeCallSheetId,
  activeGeneralCall,
  activePreviewCallSheet,
  currentDay,
  breakdownScenes,
  apiCastElements,
  loadCastElements,
  refreshPreviewDay,
}: UseCallSheetCastControllerParams) {
  const [rows, setRows] = useState<CastRow[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteRowId, setNoteRowId] = useState<string | null>(null);
  const [elementOpen, setElementOpen] = useState(false);
  const [elementSearch, setElementSearch] = useState("");
  const [budgetPickerOpen, setBudgetPickerOpen] = useState(false);
  const [talentPickerOpen, setTalentPickerOpen] = useState(false);
  const [artistPickerRowId, setArtistPickerRowId] =
    useState<string | null>(null);
  const [pendingDeleteRow, setPendingDeleteRow] =
    useState<CastRow | null>(null);
  const [deletingRow, setDeletingRow] = useState(false);

  const rowsRef = useRef(rows);
  const savedIds = useRef(new Set<string>());
  const postInFlight = useRef(new Set<string>());
  const rowDebounces = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    const casts: any[] = activePreviewCallSheet?.casts ?? [];
    setRows(
      casts.map((cast) => ({
        id: String(cast.id),
        castId: cast.cast_id ?? null,
        character: cast.character ?? "",
        artist: cast.artist ?? "",
        artistUserId: String(
          cast.user?.id ?? cast.user ?? cast.artist_user ?? "",
        ) || undefined,
        pickup: cast.pickup_time?.slice(0, 5) ?? "",
        onSet: cast.onset_time?.slice(0, 5) ?? "",
        source: typeof cast.source === "string" ? cast.source : undefined,
        image: cast.image ?? "",
      })),
    );
    savedIds.current = new Set(casts.map((cast) => String(cast.id)));

    const serverNotes: Record<string, string> = {};
    casts.forEach((cast) => {
      if (cast.note) serverNotes[String(cast.id)] = cast.note;
    });
    setNotes((current) => ({ ...current, ...serverNotes }));
  }, [activePreviewCallSheet]);

  useEffect(
    () => () => {
      Object.values(rowDebounces.current).forEach(clearTimeout);
    },
    [],
  );

  const elements = useMemo(() => {
    const byName = new Map<string, CastElement>();

    apiCastElements.forEach((element) => {
      byName.set(element.character.toLowerCase(), element);
    });

    [
      ...currentDay.scenes.flatMap(
        (placement) => placement.breakdown?.characters ?? [],
      ),
      ...breakdownScenes.flatMap((scene) => scene.characters ?? []),
    ]
      .map((character) => character.trim())
      .filter(Boolean)
      .forEach((character) => {
        const key = character.toLowerCase();
        if (byName.has(key)) return;
        byName.set(key, {
          id: `cast-element-${character
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "")}`,
          character,
        });
      });

    return Array.from(byName.values());
  }, [apiCastElements, breakdownScenes, currentDay.scenes]);

  async function toggleElementPicker() {
    if (elementOpen) {
      setElementOpen(false);
      return;
    }
    const loaded = await loadCastElements(activeCallSheetId);
    if (loaded) setElementOpen(true);
  }

  function addRow() {
    setRows((current) => [
      ...current,
      {
        id: Date.now().toString(),
        character: "",
        artist: "",
        pickup: "",
        onSet: activeGeneralCall,
      
        image: "",
      },
    ]);
    toast.success("Cast row added");
  }

  function addElement(element: CastElement) {
    if (
      rows.some(
        (row) =>
          row.character.toLowerCase() === element.character.toLowerCase(),
      )
    ) {
      return;
    }

    setRows((current) => [
      ...current,
      {
        id: element.id,
        castId: element.elementUnique ?? null,
        character: element.character,
        artist: "",
        pickup: "",
        onSet: activeGeneralCall,
       
        image: element.image ?? "",
      },
    ]);

    if (!isRealCallSheet(activeCallSheetId)) {
      toast.success(`${element.character} added to cast`);
      return;
    }

    apiClient
      .post(DJANGO_STRIPBOARD.stripboardCast(), {
        cast_id: element.id,
        call_sheet: activeCallSheetId,
        character: element.character,
        onset_time: toApiTime(activeGeneralCall),
       
      })
      .then((response: any) => {
        const newId = response?.data?.id
          ? String(response.data.id)
          : element.id;
        savedIds.current.add(newId);
        setRows((current) =>
          current.map((row) =>
            row.id === element.id
              ? {
                  ...row,
                  id: newId,
                  castId: row.castId ?? element.elementUnique ?? null,
                }
              : row,
          ),
        );
        toast.success(`${element.character} added to cast`);
        void refreshPreviewDay();
      })
      .catch(() => toast.error("Failed to add cast element"));
  }

  function removeRow(id: string) {
    const row = rowsRef.current.find((item) => item.id === id);
    if (row) setPendingDeleteRow(row);
  }

  function cancelRemoveRow() {
    if (!deletingRow) setPendingDeleteRow(null);
  }

  async function confirmRemoveRow() {
    const row = pendingDeleteRow;
    if (!row || deletingRow) return;

    setDeletingRow(true);

    try {
      if (savedIds.current.has(row.id)) {
        await apiClient.delete(DJANGO_STRIPBOARD.stripboardCast(), {
          params: {
            cast_id: row.id,
            callsheet_id: activeCallSheetId,
            ...(row.source ? { source: row.source } : {}),
          },
        });
      }

      clearTimeout(rowDebounces.current[row.id]);
      savedIds.current.delete(row.id);
      setRows((current) =>
        current.filter((item) => item.id !== row.id),
      );
      setNotes((current) => {
        const next = { ...current };
        delete next[row.id];
        return next;
      });
      setPendingDeleteRow(null);
      toast.success("Cast member removed");

      if (isRealCallSheet(activeCallSheetId)) {
        await refreshPreviewDay();
      }
    } catch (error: any) {
      console.error(
        "Failed to remove cast member:",
        error?.response?.data ?? error?.message ?? error,
      );
      toast.error("Failed to remove cast member");
    } finally {
      setDeletingRow(false);
    }
  }

  function removeElement(element: CastElement) {
    const row = rowsRef.current.find(
      (item) =>
        item.character.toLowerCase() ===
        element.character.toLowerCase(),
    );

    if (row) removeRow(row.id);
  }

  function openArtistPicker(rowId: string) {
    const row = rowsRef.current.find((item) => item.id === rowId);
    if (!row) return;

    setTalentPickerOpen(false);
    setBudgetPickerOpen(false);
    setArtistPickerRowId(rowId);
  }

  function closeArtistPicker() {
    setArtistPickerRowId(null);
  }

  async function assignArtistToRow(selectedTalents: any[]): Promise<void> {
    const talent = selectedTalents[0];
    const rowId = artistPickerRowId;
    const row = rowsRef.current.find((item) => item.id === rowId);

    if (!talent || !row || !rowId) {
      throw new Error("Cast row or artist is no longer available");
    }

    const talentId = String(
      talent.user_id ??
        talent.user_account ??
        (typeof talent.user === "string"
          ? talent.user
          : talent.user?.id) ??
        talent.id,
    );

    const artistName =
      talent.name ??
      talent.full_name ??
      talent.screen_name ??
      "Unnamed Artist";

    const artistImage =
      typeof talent.image === "string" ? talent.image : "";

    let savedRowId = row.id;

    try {
      if (isRealCallSheet(activeCallSheetId)) {
        if (savedIds.current.has(row.id)) {
          await apiClient.patch(
            DJANGO_STRIPBOARD.stripboardCast(),
            {
              id: row.id,
              call_sheet: activeCallSheetId,
              user: talentId,
              artist: artistName,
              ...(row.source ? { source: row.source } : {}),
            },
          );
        } else {
          clearTimeout(rowDebounces.current[row.id]);

          const response: any = await apiClient.post(
            DJANGO_STRIPBOARD.stripboardCast(),
            {
              user: talentId,
              ...(row.castId ? { cast_id: row.castId } : {}),
              call_sheet: activeCallSheetId,
              
              artist: artistName,
              ...(toApiTime(row.pickup)
                ? { pickup_time: toApiTime(row.pickup) }
                : {}),
              ...(toApiTime(row.onSet)
                ? { onset_time: toApiTime(row.onSet) }
                : {}),
              
            },
          );

          const createdCast =
            response?.data?.data ?? response?.data ?? response;
          savedRowId = String(createdCast?.id ?? row.id);
          savedIds.current.add(savedRowId);
        }
      }

      setRows((current) =>
        current.map((item) =>
          item.id === row.id
            ? {
                ...item,
                id: savedRowId,
                artist: artistName,
                artistUserId: talentId,
                image: artistImage || item.image,
              }
            : item,
        ),
      );

      setArtistPickerRowId(null);
      toast.success(`${artistName} assigned to ${row.character || "cast"}`);

      if (isRealCallSheet(activeCallSheetId)) {
        await refreshPreviewDay();
      }
    } catch (error: any) {
      console.error(
        "Failed to assign artist:",
        error?.response?.data ?? error?.message ?? error,
      );
      toast.error("Failed to assign artist");
      throw error;
    }
  }

  function updateRow(id: string, field: keyof CastRow, value: string) {
    if (field === "artist") return;

    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );

    if (!isRealCallSheet(activeCallSheetId)) return;
    clearTimeout(rowDebounces.current[id]);

    rowDebounces.current[id] = setTimeout(() => {
      const row = rowsRef.current.find((item) => item.id === id);
      if (!row) return;

      if (savedIds.current.has(id)) {
        apiClient
          .patch(DJANGO_STRIPBOARD.stripboardCast(), {
            id,
            call_sheet: activeCallSheetId,
            ...(toApiTime(row.pickup)
              ? { pickup_time: toApiTime(row.pickup) }
              : {}),
            ...(toApiTime(row.onSet)
              ? { onset_time: toApiTime(row.onSet) }
              : {}),
            ...(row.source ? { source: row.source } : {}),
          })
          .then(() => toast.success("Cast updated"))
          .catch(() => toast.error("Failed to update cast"));
        return;
      }

      if (
        !row.character.trim() &&
        !row.artist.trim() &&
        !toApiTime(row.pickup) &&
        !toApiTime(row.onSet)
      ) {
        return;
      }

      if (postInFlight.current.has(id)) return;
      postInFlight.current.add(id);

      apiClient
        .post(DJANGO_STRIPBOARD.stripboardCast(), {
          ...(row.castId ? { cast_id: row.castId } : {}),
          call_sheet: activeCallSheetId,
         
          artist: row.artist,
          ...(toApiTime(row.pickup)
            ? { pickup_time: toApiTime(row.pickup) }
            : {}),
          ...(toApiTime(row.onSet)
            ? { onset_time: toApiTime(row.onSet) }
            : {}),
        
        })
        .then((response: any) => {
          postInFlight.current.delete(id);
          const serverId = String(response?.data?.id ?? response?.id ?? id);
          savedIds.current.add(serverId);
          if (serverId !== id) {
            setRows((current) =>
              current.map((item) =>
                item.id === id ? { ...item, id: serverId } : item,
              ),
            );
          }
        })
        .catch(() => postInFlight.current.delete(id));
    }, 1000);
  }

  async function updateNote(note: string): Promise<void> {
    const row = rows.find((item) => item.id === noteRowId);
    if (!row) {
      throw new Error("Cast row is no longer available");
    }

    if (isRealCallSheet(activeCallSheetId) && savedIds.current.has(row.id)) {
      const latestRow = rowsRef.current.find((item) => item.id === row.id);

      await apiClient.patch(DJANGO_STRIPBOARD.stripboardCast(), {
        id: row.id,
        call_sheet: activeCallSheetId,
        note,
        ...(latestRow?.source ? { source: latestRow.source } : {}),
      });
    }

    setNotes((current) => ({ ...current, [row.id]: note }));
  }

  function addPickedTalents(toAdd: any[]) {
    if (!toAdd.length) return;
    toAdd.forEach((talent) => {
      const name =
        talent.name ?? talent.full_name ?? talent.screen_name ?? "—";
      const department = talent.department ?? talent.subdepartment ?? "";
      setRows((current) => [
        ...current,
        {
          id: `picker-${talent.id}-${Date.now()}`,
          character: department,
          artist: name,
          pickup: "",
          onSet: "",
         
          image: talent.image ?? "",
        },
      ]);

      if (!isRealCallSheet(activeCallSheetId)) {
        toast.success(`${name} added to cast`);
        return;
      }

      apiClient
        .post(DJANGO_STRIPBOARD.stripboardCast(), {
          user: talent.id,
          call_sheet: activeCallSheetId,
        
        })
       .then(async () => {
  await refreshPreviewDay();
  toast.success(`${name} added to cast`);
})
        .catch(() => toast.error(`Failed to add ${name}`));
    });
  }

  function addFromBudget(toAdd: any[]) {
    if (!toAdd.length || !isRealCallSheet(activeCallSheetId)) return;
    apiClient
      .post(DJANGO_STRIPBOARD.budgetStripboard(), {
        call_sheet: activeCallSheetId,
        items: [{ category: "cast", budgets: toAdd.map((item) => item.id) }],
      })
      .then(() => {
        toast.success(
          `${toAdd.length} cast member${toAdd.length > 1 ? "s" : ""} added from budget`,
        );
        void refreshPreviewDay();
      })
      .catch(() => toast.error("Failed to add cast from budget"));
  }

  return {
    rows,
    notes,
    noteRowId,
    activeNoteRow: rows.find((row) => row.id === noteRowId) ?? null,
    setNoteRowId,
    updateNote,
    elementOpen,
    elementSearch,
    setElementSearch,
    toggleElementPicker,
    closeElementPicker: () => setElementOpen(false),
    elements,
    addRow,
    addElement,
    removeRow,
    removeElement,
    pendingDeleteRow,
    deletingRow,
    cancelRemoveRow,
    confirmRemoveRow,
    updateRow,
    budgetPickerOpen,
    setBudgetPickerOpen,
    talentPickerOpen,
    setTalentPickerOpen,
    artistPickerRowId,
    activeArtistPickerRow:
      rows.find((row) => row.id === artistPickerRowId) ?? null,
    openArtistPicker,
    closeArtistPicker,
    assignArtistToRow,
    addPickedTalents,
    addFromBudget,
  };
}

export type CallSheetCastController = ReturnType<
  typeof useCallSheetCastController
>;