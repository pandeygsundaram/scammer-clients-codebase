"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { api } from "@/lib/api/client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { AttachmentFile } from "../types";
import {
  asApiList,
  isRealCallSheet,
  normalizeAttachmentFile,
} from "../utils";

interface UseCallSheetNotesControllerParams {
  activeCallSheetId: string;
  activePreviewCallSheet: any;
  cached?: any;
  refreshPreviewDay: () => Promise<any>;
}

export function useCallSheetNotesController({
  activeCallSheetId,
  activePreviewCallSheet,
  cached,
  refreshPreviewDay,
}: UseCallSheetNotesControllerParams) {
  const [notes, setNotes] = useState(cached?.generalNotes ?? "");
  const [attachments, setAttachments] = useState<AttachmentFile[]>([]);
  const notesDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setNotes(activePreviewCallSheet?.note ?? "");
    const serverAttachments: any[] =
      activePreviewCallSheet?.attachments ??
      activePreviewCallSheet?.files ??
      [];
    setAttachments(
      serverAttachments
        .map(normalizeAttachmentFile)
        .filter((file): file is AttachmentFile => Boolean(file)),
    );
  }, [activePreviewCallSheet]);

  useEffect(
    () => () => {
      if (notesDebounce.current) clearTimeout(notesDebounce.current);
    },
    [],
  );

  function updateNotes(value: string) {
    setNotes(value);
    if (!isRealCallSheet(activeCallSheetId)) return;
    if (notesDebounce.current) clearTimeout(notesDebounce.current);

    notesDebounce.current = setTimeout(() => {
      apiClient
        .patch(DJANGO_STRIPBOARD.previewV2(), {
          id: activeCallSheetId,
          note: value,
        })
        .then(() => toast.success("Notes updated"))
        .catch((error: any) => {
          console.error(
            "Notes update failed:",
            error?.response?.data ?? error?.message,
          );
          toast.error("Failed to update notes");
        });
    }, 1000);
  }

  async function attachFiles(files: FileList | null) {
    if (!files?.length) return;
    if (!isRealCallSheet(activeCallSheetId)) {
      toast.error("Save the call sheet first before attaching files.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("call_sheet", activeCallSheetId);
      Array.from(files).forEach((file) => formData.append("files", file));

      const response: any = await api.uploadFile(
        DJANGO_STRIPBOARD.stripboardAttachment(),
        formData,
      );
      const serverFiles = asApiList(
        response?.files ??
          response?.data?.files ??
          response?.attachments ??
          response?.data ??
          response,
      );
      const uploaded = serverFiles
        .map(normalizeAttachmentFile)
        .filter((file): file is AttachmentFile => Boolean(file));
      if (uploaded.length) {
        setAttachments((current) => [...current, ...uploaded]);
      }

      toast.success(
        `${files.length} file${files.length > 1 ? "s" : ""} attached`,
      );
      void refreshPreviewDay();
    } catch (error: any) {
      console.error("Attachment upload failed:", error?.message);
      toast.error("Failed to attach file.");
    }
  }

  async function deleteAttachment(attachment: AttachmentFile) {
    const shouldDeleteFromServer =
      Boolean(attachment.id) && isRealCallSheet(activeCallSheetId);

    if (shouldDeleteFromServer) {
      try {
        await apiClient.delete(DJANGO_STRIPBOARD.stripboardAttachment(), {
          params: {
            id: attachment.id,
            call_sheet: activeCallSheetId,
          },
        });
      } catch (error: any) {
        console.error(
          "Delete attachment failed:",
          error?.response?.data ?? error?.message,
        );
        toast.error("Failed to delete attachment.");
        return;
      }
    }

    setAttachments((current) =>
      current.filter((file) => file.url !== attachment.url),
    );
    toast.success("Attachment removed");
    if (shouldDeleteFromServer) void refreshPreviewDay();
  }

  return {
    notes,
    attachments,
    updateNotes,
    attachFiles,
    deleteAttachment,
  };
}

export type CallSheetNotesController = ReturnType<
  typeof useCallSheetNotesController
>;
