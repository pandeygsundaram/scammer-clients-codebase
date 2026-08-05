"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { CallSheetCrewRow } from "@/store/useStripBoardStore";
import { isRealCallSheet, toApiTime } from "../utils";

interface CrewElementMember {
  id: string;
  name: string;
  role: string;
}

interface UseCallSheetCrewControllerParams {
  activeCallSheetId: string;
  activeGeneralCall: string;
  activePreviewCallSheet: any;
  loadCrewElements: (callSheetId: string) => Promise<boolean>;
  refreshPreviewDay: () => Promise<any>;
  refreshBreakdownScenes: () => Promise<void>;
}

type CrewRow = CallSheetCrewRow & {
  source?: string;
};

export function useCallSheetCrewController({
  activeCallSheetId,
  activeGeneralCall,
  activePreviewCallSheet,
  loadCrewElements,
  refreshPreviewDay,
  refreshBreakdownScenes,
}: UseCallSheetCrewControllerParams) {
  const [rows, setRows] = useState<CrewRow[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [noteRowId, setNoteRowId] = useState<string | null>(null);
  const [elementOpen, setElementOpen] = useState(false);
  const [elementSearch, setElementSearch] = useState("");
  const [pendingDeleteRow, setPendingDeleteRow] =
    useState<CrewRow | null>(null);
  const [deletingRow, setDeletingRow] = useState(false);

  const rowsRef = useRef(rows);
  const savedIds = useRef(new Set<string>());
  const locallyCreatedIdsByCallSheet = useRef<Record<string, Set<string>>>({});
  const manualPostInFlight = useRef(new Set<string>());
  const elementAddInFlight = useRef(new Set<string>());
  const rowDebounces = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  useEffect(() => {
    const crews: any[] = activePreviewCallSheet?.crews ?? [];
    const previewRows: CrewRow[] = crews.map((crew) => {
      const elementId = crew.element ?? crew.user ?? crew.crew_id ?? undefined;
      return {
        id: String(crew.id),
        elementId: elementId ? String(elementId) : undefined,
        crewId: crew.crew_id ?? null,
        dept: crew.department ?? crew.dept ?? "",
        role: crew.role ?? "",
        name: crew.name?.trim() ?? "",
        pickup: crew.pickup_time?.slice(0, 5) ?? "",
        onSet: crew.onset_time?.slice(0, 5) ?? "",
        source: typeof crew.source === "string" ? crew.source : undefined,
      };
    });

    const previewIds = new Set(previewRows.map((row) => row.id));
    const localIds =
      locallyCreatedIdsByCallSheet.current[activeCallSheetId] ??
      new Set<string>();

    previewIds.forEach((id) => localIds.delete(id));
    locallyCreatedIdsByCallSheet.current[activeCallSheetId] = localIds;

    setRows((current) => [
      ...previewRows,
      ...current.filter(
        (row) => localIds.has(row.id) && !previewIds.has(row.id),
      ),
    ]);

    savedIds.current = new Set([...previewIds, ...localIds]);

    const serverNotes: Record<string, string> = {};
    crews.forEach((crew) => {
      if (crew.note) serverNotes[String(crew.id)] = crew.note;
    });
    setNotes((current) => ({ ...current, ...serverNotes }));
  }, [activeCallSheetId, activePreviewCallSheet]);

  useEffect(
    () => () => {
      Object.values(rowDebounces.current).forEach(clearTimeout);
    },
    [],
  );

  async function refreshCrewAndBreakdown() {
    await Promise.all([
      refreshPreviewDay(),
      refreshBreakdownScenes(),
    ]);
  }

  async function toggleElementPicker() {
    if (elementOpen) {
      setElementOpen(false);
      return;
    }
    const loaded = await loadCrewElements(activeCallSheetId);
    if (loaded) setElementOpen(true);
  }

  function addRow() {
    setRows((current) => [
      ...current,
      {
        id: Date.now().toString(),
        dept: "",
        role: "",
        name: "",
        pickup: "",
        onSet: "",
      
      },
    ]);
    toast.success("Crew row added");
  }

  async function addElement(_department: string, member: CrewElementMember) {
    const alreadyAdded = rows.some(
      (row) => row.elementId === member.id || row.id === member.id,
    );
    if (alreadyAdded || !isRealCallSheet(activeCallSheetId)) {
      if (!isRealCallSheet(activeCallSheetId)) {
        toast.error("Call sheet is not ready");
      }
      return;
    }

    const requestKey = `${activeCallSheetId}:${member.id}`;
    if (elementAddInFlight.current.has(requestKey)) return;
    elementAddInFlight.current.add(requestKey);

    const loadingToastId = toast.loading(`Adding ${member.name}...`);

    try {
      const response: any = await apiClient.post(
        DJANGO_STRIPBOARD.stripboardCrew(),
        {
          element: member.id,
          call_sheet: activeCallSheetId,
         
        },
      );

      const createdCrew =
        response?.data?.data ?? response?.data ?? response;
      if (!createdCrew?.id) {
        throw new Error("Crew create API did not return an id");
      }

      const responseElement = createdCrew.element;
      const responseElementId =
        typeof responseElement === "object"
          ? responseElement?.id
          : responseElement;

      const savedRow: CrewRow = {
        id: String(createdCrew.id),
        elementId: responseElementId
          ? String(responseElementId)
          : member.id,
        crewId: createdCrew.crew_id ?? null,
        dept:
          typeof createdCrew.department === "string"
            ? createdCrew.department.trim()
            : "",
        role:
          typeof createdCrew.role === "string"
            ? createdCrew.role.trim()
            : "",
        name:
          typeof createdCrew.name === "string"
            ? createdCrew.name.trim()
            : "",
        pickup:
          typeof createdCrew.pickup_time === "string"
            ? createdCrew.pickup_time.slice(0, 5)
            : "",
        onSet:
          typeof createdCrew.onset_time === "string"
            ? createdCrew.onset_time.slice(0, 5)
            : "",
        source: typeof createdCrew.source === "string" ? createdCrew.source : undefined,
      };

      savedIds.current.add(savedRow.id);
      const localIds =
        locallyCreatedIdsByCallSheet.current[activeCallSheetId] ??
        new Set<string>();
      localIds.add(savedRow.id);
      locallyCreatedIdsByCallSheet.current[activeCallSheetId] = localIds;

      setRows((current) => {
        const existingIndex = current.findIndex(
          (row) =>
            row.id === savedRow.id || row.elementId === savedRow.elementId,
        );
        if (existingIndex === -1) return [...current, savedRow];
        return current.map((row, index) =>
          index === existingIndex ? savedRow : row,
        );
      });

      toast.success(`${savedRow.name || "Crew member"} added to crew`, {
        id: loadingToastId,
      });
      void refreshCrewAndBreakdown();
    } catch (error: any) {
      console.error(
        "Failed to add crew element:",
        error?.response?.data ?? error?.message,
      );
      toast.error("Failed to add crew element", { id: loadingToastId });
    } finally {
      elementAddInFlight.current.delete(requestKey);
    }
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
        await apiClient.delete(DJANGO_STRIPBOARD.stripboardCrew(), {
          params: {
            id: row.id,
            ...(row.source ? { source: row.source } : {}),
            callsheet_id: activeCallSheetId,
          },
        });
      }

      clearTimeout(rowDebounces.current[row.id]);
      savedIds.current.delete(row.id);

      const localIds =
        locallyCreatedIdsByCallSheet.current[activeCallSheetId];
      localIds?.delete(row.id);

      setRows((current) =>
        current.filter((item) => item.id !== row.id),
      );
      setNotes((current) => {
        const next = { ...current };
        delete next[row.id];
        return next;
      });
      setPendingDeleteRow(null);
      toast.success("Crew member removed");

      if (isRealCallSheet(activeCallSheetId)) {
        await refreshCrewAndBreakdown();
      }
    } catch (error: any) {
      console.error(
        "Failed to remove crew member:",
        error?.response?.data ?? error?.message ?? error,
      );
      toast.error("Failed to remove crew member");
    } finally {
      setDeletingRow(false);
    }
  }

  function removeElement(_department: string, member: { id: string }) {
    const row = rowsRef.current.find(
      (item) => item.elementId === member.id || item.id === member.id,
    );
    if (row) removeRow(row.id);
  }

  function updateRow(id: string, field: keyof CrewRow, value: string) {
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
          .patch(DJANGO_STRIPBOARD.stripboardCrew(), {
            id,
            name: row.name,
            department: row.dept,
            role: row.role,
            ...(toApiTime(row.pickup)
              ? { pickup_time: toApiTime(row.pickup) }
              : {}),
            ...(toApiTime(row.onSet)
              ? { onset_time: toApiTime(row.onSet) }
              : {}),
                ...(row.source ? { source: row.source } : {}),
       
          })
          .catch(() => toast.error("Failed to update crew"));
        return;
      }

      if (!row.name.trim() && !row.dept.trim() && !row.role.trim()) return;
      if (manualPostInFlight.current.has(id)) return;
      manualPostInFlight.current.add(id);

      apiClient
        .post(DJANGO_STRIPBOARD.stripboardCrew(), {
          call_sheet: activeCallSheetId,
          ...(row.crewId ? { cast_id: row.crewId } : {}),
          department: row.dept,
          role: row.role,
          name: row.name,
          ...(toApiTime(row.pickup)
            ? { pickup_time: toApiTime(row.pickup) }
            : {}),
          ...(toApiTime(row.onSet)
            ? { onset_time: toApiTime(row.onSet) }
            : {}),
        
        })
        .then((response: any) => {
          manualPostInFlight.current.delete(id);
          const serverId = String(response?.data?.id ?? response?.id ?? id);
          savedIds.current.add(serverId);
          if (serverId !== id) {
            setRows((current) =>
              current.map((item) =>
                item.id === id ? { ...item, id: serverId } : item,
              ),
            );
          }

          void refreshCrewAndBreakdown();
        })
        .catch(() => {
          manualPostInFlight.current.delete(id);
          toast.error("Failed to add crew");
        });
    }, 1200);
  }

  async function updateNote(note: string): Promise<void> {
    const row = rows.find((item) => item.id === noteRowId);
    if (!row) {
      throw new Error("Crew row is no longer available");
    }

    if (isRealCallSheet(activeCallSheetId) && savedIds.current.has(row.id)) {
      await apiClient.patch(DJANGO_STRIPBOARD.stripboardCrew(), {
        id: row.id,
        note,
        ...(row.source ? { source: row.source } : {}),
      });
    }

    setNotes((current) => ({ ...current, [row.id]: note }));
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
    addRow,
    addElement,
    removeRow,
    removeElement,
    pendingDeleteRow,
    deletingRow,
    cancelRemoveRow,
    confirmRemoveRow,
    updateRow,
  };
}

export type CallSheetCrewController = ReturnType<
  typeof useCallSheetCrewController
>;