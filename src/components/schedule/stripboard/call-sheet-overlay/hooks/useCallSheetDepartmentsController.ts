"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { api } from "@/lib/api/client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type {
  AttachmentFile,
  DepartmentDraftSlot,
  DepartmentOption,
  DeptCard,
} from "../types";
import {
  asApiList,
  isRealCallSheet,
  normalizeAttachmentFile,
} from "../utils";

const DEFAULT_DEPARTMENT_SLOT_COUNT = 2;

function createDepartmentDraftSlot(): DepartmentDraftSlot {
  return {
    id: `department-slot-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}`,
  };
}

function createDefaultDepartmentSlots(): DepartmentDraftSlot[] {
  return Array.from(
    { length: DEFAULT_DEPARTMENT_SLOT_COUNT },
    createDepartmentDraftSlot,
  );
}

interface UseCallSheetDepartmentsControllerParams {
  activeCallSheetId: string;
  activePreviewCallSheet: any;
  departmentOptions: DepartmentOption[];
  loadDepartmentOptions: () => Promise<boolean>;
  refreshPreviewDay: () => Promise<any>;
}

export function useCallSheetDepartmentsController({
  activeCallSheetId,
  activePreviewCallSheet,
  departmentOptions,
  loadDepartmentOptions,
  refreshPreviewDay,
}: UseCallSheetDepartmentsControllerParams) {
  const [cards, setCards] = useState<DeptCard[]>([]);
  const [addingDepartment, setAddingDepartment] = useState<
    DepartmentDraftSlot[]
  >(createDefaultDepartmentSlots);
  const [pickerOpen, setPickerOpen] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const debounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    const departments: any[] = activePreviewCallSheet?.departments ?? [];
    setCards(
      departments.map((department) => ({
        id: department.id ? String(department.id) : undefined,
        name: department.name ?? "",
        description: department.description ?? "",
        files: (department.document_files ?? [])
          .map(normalizeAttachmentFile)
          .filter((file): file is AttachmentFile => Boolean(file)),
      })),
    );
  }, [activePreviewCallSheet]);

  useEffect(() => {
    setAddingDepartment(createDefaultDepartmentSlots());
    setPickerOpen(null);
    setSearch("");
  }, [activeCallSheetId]);

  useEffect(
    () => () => {
      Object.values(debounceMap.current).forEach(clearTimeout);
    },
    [],
  );

  async function startAddingDepartment() {
    const loaded = await loadDepartmentOptions();
    if (!loaded) return;

    setAddingDepartment((current) => [
      ...current,
      createDepartmentDraftSlot(),
    ]);
    setSearch("");
  }

  function cancelAddingDepartment(slotId: string) {
    setAddingDepartment((current) =>
      current.filter((slot) => slot.id !== slotId),
    );
    setPickerOpen((current) =>
      current === slotId ? null : current,
    );
    setSearch("");
  }

  async function togglePicker(slotId: string) {
    if (pickerOpen === slotId) {
      setPickerOpen(null);
      setSearch("");
      return;
    }

    const loaded = await loadDepartmentOptions();
    if (!loaded) return;

    setPickerOpen(slotId);
    setSearch("");
  }

  function closePicker() {
    setPickerOpen(null);
    setSearch("");
  }

  function updateName(
    cardId: string | undefined,
    oldName: string,
    newName: string,
  ) {
    setCards((current) =>
      current.map((card) =>
        (cardId ? card.id === cardId : card.name === oldName)
          ? { ...card, name: newName }
          : card,
      ),
    );

    if (!isRealCallSheet(activeCallSheetId) || !cardId) return;
    const description =
      cards.find((card) => card.id === cardId)?.description ?? "";
    const key = `name-${cardId}`;
    clearTimeout(debounceMap.current[key]);

    debounceMap.current[key] = setTimeout(() => {
      const formData = new FormData();
      formData.append("id", cardId);
      formData.append("call_sheet", activeCallSheetId);
      formData.append("name", newName);
      formData.append("description", description);

      api
        .uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), formData)
        .then(() => toast.success("Department name updated"))
        .catch(() => toast.error("Failed to update department name"));
    }, 1000);
  }

  function updateDescription(
    cardId: string | undefined,
    cardName: string,
    value: string,
  ) {
    setCards((current) =>
      current.map((card) =>
        (cardId ? card.id === cardId : card.name === cardName)
          ? { ...card, description: value }
          : card,
      ),
    );

    if (!isRealCallSheet(activeCallSheetId) || !cardId) return;
    clearTimeout(debounceMap.current[cardId]);

    debounceMap.current[cardId] = setTimeout(() => {
      const formData = new FormData();
      formData.append("id", cardId);
      formData.append("call_sheet", activeCallSheetId);
      formData.append("name", cardName);
      formData.append("description", value);

      api
        .uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), formData)
        .then(() => toast.success("Department saved"))
        .catch(() => toast.error("Failed to save department"));
    }, 1000);
  }

  async function removeDepartment(
    cardId: string | undefined,
    cardName: string,
  ) {
    if (!cardId || !isRealCallSheet(activeCallSheetId)) {
      setCards((current) =>
        current.filter(
          (card) => card.id !== cardId && card.name !== cardName,
        ),
      );
      return;
    }

    try {
      await apiClient.delete(DJANGO_STRIPBOARD.stripboardDepartments(), {
        params: { id: cardId },
      });
      setCards((current) =>
        current.filter(
          (card) => card.id !== cardId && card.name !== cardName,
        ),
      );
      toast.success("Department removed");
      void refreshPreviewDay();
    } catch (error: any) {
      console.error(
        "Delete department failed:",
        error?.response?.data ?? error?.message,
      );
      toast.error("Failed to remove department");
    }
  }

  function removeDepartmentByName(name: string) {
    const card = cards.find((item) => item.name === name);
    void removeDepartment(card?.id, name);
  }

  function selectDepartment(
    slotId: string,
    selectedDepartmentId: string,
  ) {
    const department = departmentOptions.find(
      (item) => item.id === selectedDepartmentId,
    );

    if (!department || cards.some((card) => card.name === department.name)) {
      return;
    }

    const temporaryCard: DeptCard = {
      name: department.name,
      description: "",
      files: [],
    };

    setCards((current) => [...current, temporaryCard]);
    cancelAddingDepartment(slotId);

    if (!isRealCallSheet(activeCallSheetId)) return;

    const formData = new FormData();
    formData.append("call_sheet", activeCallSheetId);
    formData.append("department", department.id);
    formData.append("description", "");

    api
      .uploadFile(DJANGO_STRIPBOARD.stripboardDepartments(), formData)
      .then((response: any) => {
        const newId = response?.data?.id
          ? String(response.data.id)
          : undefined;
        if (newId) {
          setCards((current) =>
            current.map((card) =>
              card.name === department.name && !card.id
                ? { ...card, id: newId }
                : card,
            ),
          );
        }
        toast.success("Department added");
        void refreshPreviewDay();
      })
      .catch(() => {
        toast.error("Failed to add department");
        setCards((current) =>
          current.filter((card) => card !== temporaryCard),
        );
      });
  }

  async function attachFiles(
    cardId: string | undefined,
    cardName: string,
    files: FileList | null,
  ) {
    if (!files?.length) return;
    if (!isRealCallSheet(activeCallSheetId)) {
      toast.error("Save the call sheet first before attaching files.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("call_sheet", activeCallSheetId);
      formData.append("name", cardName);
      formData.append(
        "description",
        cards.find((card) => card.id === cardId)?.description ?? "",
      );
      if (cardId) formData.append("id", cardId);
      Array.from(files).forEach((file) => formData.append("files", file));

      const response: any = await (cardId
        ? api.uploadPatch(DJANGO_STRIPBOARD.stripboardDepartments(), formData)
        : api.uploadFile(DJANGO_STRIPBOARD.stripboardDepartments(), formData));

      const newId = response?.data?.id ?? response?.id
        ? String(response?.data?.id ?? response?.id)
        : cardId;
      const responseFiles = asApiList(
        response?.files ??
          response?.data?.files ??
          response?.document_files ??
          [],
      );
      const newFiles: AttachmentFile[] = responseFiles.length
        ? responseFiles
            .map(normalizeAttachmentFile)
            .filter((file): file is AttachmentFile => Boolean(file))
        : Array.from(files).map((file) => ({ url: file.name }));

      setCards((current) =>
        current.map((card) =>
          (cardId ? card.id === cardId : card.name === cardName)
            ? { ...card, id: newId, files: [...card.files, ...newFiles] }
            : card,
        ),
      );

      toast.success(
        `${files.length} file${files.length > 1 ? "s" : ""} attached to ${cardName}`,
      );
      void refreshPreviewDay();
    } catch {
      toast.error("Failed to attach file.");
    }
  }

  async function deleteAttachment(
    attachment: AttachmentFile,
    cardId: string | undefined,
    cardName: string,
  ) {
    const shouldDeleteFromServer =
      Boolean(attachment.id) && isRealCallSheet(activeCallSheetId);

    if (shouldDeleteFromServer) {
      try {
        await apiClient.delete(
          DJANGO_STRIPBOARD.stripboardDepartmentsDeleteFile(),
          { params: { id: attachment.id } },
        );
      } catch (error: any) {
        console.error(
          "Delete department attachment failed:",
          error?.response?.data ?? error?.message,
        );
        toast.error("Failed to delete attachment.");
        return;
      }
    }

    setCards((current) =>
      current.map((card) =>
        (cardId ? card.id === cardId : card.name === cardName)
          ? {
              ...card,
              files: card.files.filter((file) => file.url !== attachment.url),
            }
          : card,
      ),
    );
    toast.success("Attachment removed");
    if (shouldDeleteFromServer) void refreshPreviewDay();
  }

  return {
    cards,
    departmentOptions,
    addingDepartment,
    pickerOpen,
    search,
    setSearch,
    startAddingDepartment,
    cancelAddingDepartment,
    togglePicker,
    closePicker,
    selectDepartment,
    removeDepartmentByName,
    updateName,
    updateDescription,
    removeDepartment,
    attachFiles,
    deleteAttachment,
  };
}

export type CallSheetDepartmentsController = ReturnType<
  typeof useCallSheetDepartmentsController
>;