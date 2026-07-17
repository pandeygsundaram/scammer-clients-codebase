"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  FilePlus2,
  Copy,
  Lock,
  Unlock,
  Save,
  Loader2,
  ChevronDown,
  FileText,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import type { ScreenplayDoc, ScreenplayDocFolder } from "@/types/screenplay";
import {
  listDocs,
  listFolders,
  getDoc,
  createDoc,
  updateDoc,
  deleteDoc,
  createFolder,
  updateFolder,
  deleteFolder,
} from "@/lib/screenplay/docs";
import { DocsFolderTree } from "./DocsFolderTree";
import { DocsEditor } from "./DocsEditor";
import { CreateDocModal } from "./CreateDocModal";
import { ConfirmModal } from "./ConfirmModal";
import { LockConfirmModal } from "./LockConfirmModal";
import { DocsWelcome } from "./DocsWelcome";
import { useCanEditModule } from "@/features/collaboration/useProjectAccess";

const AUTOSAVE_INTERVAL = 30_000;

type ModalState =
  | { kind: "none" }
  | { kind: "create-doc"; folderId: string | null }
  | { kind: "create-folder"; parentId: string | null }
  | { kind: "rename-doc"; doc: ScreenplayDoc }
  | { kind: "rename-folder"; folder: ScreenplayDocFolder };

type ConfirmState =
  | { kind: "none" }
  | { kind: "delete-doc"; doc: ScreenplayDoc }
  | { kind: "delete-folder"; folder: ScreenplayDocFolder };

export function DocsWorkspace({ screenplayId }: { screenplayId: string }) {
  // Read-only collaborators (project "view" permission on the screenplay scope)
  // cannot create, edit, or delete docs. Owners / "edit" collaborators can.
  const canEdit = useCanEditModule("screenplay");
  const [folders, setFolders] = useState<ScreenplayDocFolder[]>([]);
  const [docs, setDocs] = useState<ScreenplayDoc[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [locked, setLocked] = useState(false);
  const [lockConfirmOpen, setLockConfirmOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalState>({ kind: "none" });
  const [modalBusy, setModalBusy] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState>({ kind: "none" });
  const [confirmBusy, setConfirmBusy] = useState(false);

  const dirtyRef = useRef(false);
  const contentRef = useRef("");

  const selectedDoc = docs.find((d) => d.id === selectedDocId) ?? null;

  // ---- initial load -------------------------------------------------------
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [f, d] = await Promise.all([
          listFolders(screenplayId),
          listDocs(screenplayId),
        ]);
        if (cancelled) return;
        setFolders(f);
        setDocs(d);
        if (d.length) await openDoc(d[0].id, d);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to load docs");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screenplayId]);

  const refresh = useCallback(async () => {
    const [f, d] = await Promise.all([
      listFolders(screenplayId),
      listDocs(screenplayId),
    ]);
    setFolders(f);
    setDocs(d);
    return d;
  }, [screenplayId]);

  // ---- saving -------------------------------------------------------------
  const flushSave = useCallback(async () => {
    if (!selectedDocId || !dirtyRef.current) return;
    setSaving(true);
    try {
      await updateDoc(selectedDocId, { content: contentRef.current });
      dirtyRef.current = false;
      setLastSavedAt(new Date());
      setDocs((prev) =>
        prev.map((d) =>
          d.id === selectedDocId ? { ...d, content: contentRef.current } : d,
        ),
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }, [selectedDocId]);

  const handleChange = useCallback((html: string) => {
    // Track edits only - persistence happens on the 30s timer or manual save.
    setContent(html);
    contentRef.current = html;
    dirtyRef.current = true;
  }, []);

  const openDoc = useCallback(
    async (id: string, list?: ScreenplayDoc[]) => {
      // Flush any pending edits on the previous doc before switching.
      await flushSave();
      const source = (list ?? docs).find((d) => d.id === id);
      setSelectedDocId(id);
      // Use cached content first, then refresh from the server.
      const initial = source?.content ?? "";
      setContent(initial);
      contentRef.current = initial;
      dirtyRef.current = false;
      try {
        const fresh = await getDoc(id);
        if (fresh) {
          setContent(fresh.content ?? "");
          contentRef.current = fresh.content ?? "";
          setDocs((prev) =>
            prev.map((d) => (d.id === id ? { ...d, ...fresh } : d)),
          );
        }
      } catch {
        /* keep cached content on failure */
      }
    },
    [docs, flushSave],
  );

  // Autosave on a fixed 30s cadence (only fires when there are unsaved edits).
  useEffect(() => {
    const t = setInterval(() => void flushSave(), AUTOSAVE_INTERVAL);
    return () => clearInterval(t);
  }, [flushSave]);

  // ---- CRUD handlers ------------------------------------------------------
  const confirmModal = async (value: string) => {
    setModalBusy(true);
    try {
      if (modal.kind === "create-doc") {
        const created = await createDoc({
          screenplay: screenplayId,
          title: value,
          folder: modal.folderId,
          content: "",
          order_index: docs.length,
        });
        const list = await refresh();
        await openDoc(created.id, list);
        toast.success("Document created");
      } else if (modal.kind === "create-folder") {
        await createFolder({
          screenplay: screenplayId,
          name: value,
          parent: modal.parentId,
        });
        await refresh();
        toast.success("Folder created");
      } else if (modal.kind === "rename-doc") {
        await updateDoc(modal.doc.id, { title: value });
        await refresh();
      } else if (modal.kind === "rename-folder") {
        await updateFolder(modal.folder.id, { name: value });
        await refresh();
      }
      setModal({ kind: "none" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setModalBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (confirm.kind === "none") return;
    setConfirmBusy(true);
    try {
      if (confirm.kind === "delete-doc") {
        const doc = confirm.doc;
        await deleteDoc(doc.id);
        const list = await refresh();
        if (selectedDocId === doc.id) {
          if (list.length) await openDoc(list[0].id, list);
          else {
            setSelectedDocId(null);
            setContent("");
          }
        }
        toast.success("Document deleted");
      } else if (confirm.kind === "delete-folder") {
        await deleteFolder(confirm.folder.id);
        await refresh();
        toast.success("Folder deleted");
      }
      setConfirm({ kind: "none" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to delete");
    } finally {
      setConfirmBusy(false);
    }
  };

  const handleDuplicate = async () => {
    if (!selectedDoc) return;
    try {
      await flushSave();
      const created = await createDoc({
        screenplay: screenplayId,
        title: `${selectedDoc.title} (copy)`,
        folder: selectedDoc.folder,
        content: contentRef.current,
        order_index: docs.length,
      });
      const list = await refresh();
      await openDoc(created.id, list);
      toast.success("Document duplicated");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to duplicate");
    }
  };

  // ---- render -------------------------------------------------------------
  // Client-side search: keep matching docs, the folders they live in (plus
  // ancestors), and folders matching by name (with their direct docs).
  const { folders: viewFolders, docs: viewDocs } = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return { folders, docs };

    const byId = new Map(folders.map((f) => [f.id, f]));
    const keepFolders = new Set<string>();
    const addAncestors = (id: string | null) => {
      let cur = id;
      while (cur && byId.has(cur)) {
        keepFolders.add(cur);
        cur = byId.get(cur)!.parent;
      }
    };

    const nameMatchIds = new Set(
      folders.filter((f) => f.name.toLowerCase().includes(q)).map((f) => f.id),
    );
    nameMatchIds.forEach((id) => addAncestors(id));

    const keepDocs = docs.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        (d.folder && nameMatchIds.has(d.folder)),
    );
    keepDocs.forEach((d) => addAncestors(d.folder));

    return {
      folders: folders.filter((f) => keepFolders.has(f.id)),
      docs: keepDocs,
    };
  }, [folders, docs, search]);

  const sidebar = (
    <DocsFolderTree
      folders={viewFolders}
      docs={viewDocs}
      selectedDocId={selectedDocId}
      onToggleCollapsed={() => setCollapsed((c) => !c)}
      onSelectDoc={(id) => void openDoc(id)}
      // Write actions are gated for read-only ("view") collaborators.
      onAddFolder={(parentId) =>
        canEdit && setModal({ kind: "create-folder", parentId })
      }
      onRenameFolder={(folder) =>
        canEdit && setModal({ kind: "rename-folder", folder })
      }
      onDeleteFolder={(folder) =>
        canEdit && setConfirm({ kind: "delete-folder", folder })
      }
      onAddDoc={(folderId) =>
        canEdit && setModal({ kind: "create-doc", folderId })
      }
      onRenameDoc={(doc) => canEdit && setModal({ kind: "rename-doc", doc })}
      onDeleteDoc={(doc) => canEdit && setConfirm({ kind: "delete-doc", doc })}
    />
  );

  const header = (
    <div className="flex items-center justify-between py-2.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() =>
            selectedDoc && setModal({ kind: "rename-doc", doc: selectedDoc })
          }
          disabled={!selectedDoc}
          className="flex items-center gap-1.5 disabled:cursor-default"
        >
          <span className="text-lg font-medium text-gray-900 underline decoration-gray-300 underline-offset-4">
            {selectedDoc ? selectedDoc.title : "Document name"}
          </span>
          {selectedDoc ? (
            <ChevronDown size={15} className="text-gray-500" />
          ) : null}
        </button>
        {saving ? (
          <span className="flex items-center gap-1 text-xs text-gray-400">
            <Loader2 size={12} className="animate-spin" /> Saving…
          </span>
        ) : lastSavedAt ? (
          <span className="text-xs text-gray-400">Saved</span>
        ) : null}
      </div>

      <div className="flex items-center gap-1">
        <HeaderBtn
          label="New document"
          onClick={() =>
            setModal({
              kind: "create-doc",
              folderId: selectedDoc?.folder ?? null,
            })
          }
        >
          <FilePlus2 size={18} />
        </HeaderBtn>
        <HeaderBtn label="Duplicate document" onClick={handleDuplicate} disabled={!selectedDoc || !canEdit}>
          <Copy size={18} />
        </HeaderBtn>
        <HeaderBtn
          label={locked ? "Unlock document" : "Lock document"}
          onClick={() => setLockConfirmOpen(true)}
        >
          {locked ? <Lock size={18} /> : <Unlock size={18} />}
        </HeaderBtn>
        <HeaderBtn label="Save document" onClick={() => void flushSave()} disabled={!selectedDoc || !canEdit}>
          <Save size={18} />
        </HeaderBtn>
      </div>
    </div>
  );

  // First-run welcome (no documents at all) vs. the lighter "pick a doc" prompt
  // shown when documents exist but none is selected.
  const emptyState =
    docs.length === 0 ? (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center gap-6 px-6 py-12 text-center">
        <div className="relative">
          <div className="absolute -inset-3 rounded-[28px] bg-blue-500/10 blur-xl" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-600/25">
            <FileText className="h-9 w-9 text-white" strokeWidth={1.75} />
            <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow ring-1 ring-blue-100">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-gray-900">
            {canEdit ? "Start your first document" : "No documents yet"}
          </h2>
          <p className="text-sm leading-relaxed text-gray-500">
            {canEdit
              ? "Keep your scripts, notes, and production docs together in one place. Create a document to begin, or take a quick tour first."
              : "No documents have been shared here yet. You have view-only access to this project."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {canEdit && (
            <button
              onClick={() => setModal({ kind: "create-doc", folderId: null })}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
            >
              <FilePlus2 className="h-4 w-4" /> Create Document
            </button>
          )}
          <button
            onClick={() =>
              toast("A guided tour of Docs is on the way.", { icon: "🎬" })
            }
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-50"
          >
            <GraduationCap className="h-4 w-4" /> Tutorial
          </button>
        </div>
      </div>
    ) : (
      <div className="flex flex-col items-center justify-center gap-3 text-gray-400">
        <FileText className="h-8 w-8 text-gray-300" strokeWidth={1.5} />
        <p className="text-sm">Select a document to start editing.</p>
      </div>
    );

  return (
    <div className="h-[calc(100vh-64px)] w-full">
      {loading ? (
        // Resolve the doc list BEFORE choosing a view, so the editor chrome
        // never flashes before the first-run welcome screen.
        <div className="flex h-full items-center justify-center text-gray-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : docs.length === 0 ? (
        // First run (no documents): full-page welcome matching the other intros.
        <DocsWelcome
          canEdit={canEdit}
          onCreate={() => setModal({ kind: "create-doc", folderId: null })}
        />
      ) : (
        <DocsEditor
          docId={selectedDoc?.id ?? null}
          content={content}
          editable={!!selectedDoc && !locked && canEdit}
          loading={loading}
          onChange={handleChange}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((c) => !c)}
          sidebar={sidebar}
          header={header}
          emptyState={emptyState}
          search={search}
          onSearchChange={setSearch}
        />
      )}

      <CreateDocModal
        open={modal.kind !== "none"}
        busy={modalBusy}
        variant={
          modal.kind === "create-folder" || modal.kind === "rename-folder"
            ? "folder"
            : "doc"
        }
        title={
          modal.kind === "create-folder"
            ? "Name your folder"
            : modal.kind === "rename-folder"
              ? "Rename folder"
              : modal.kind === "rename-doc"
                ? "Rename document"
                : "Name your docs"
        }
        label={
          modal.kind === "create-folder" || modal.kind === "rename-folder"
            ? "Folder name"
            : "Document name"
        }
        placeholder={
          modal.kind === "create-folder" || modal.kind === "rename-folder"
            ? "Give a nice name to your folder"
            : "Give a nice name to your document"
        }
        confirmLabel={
          modal.kind === "rename-doc" || modal.kind === "rename-folder"
            ? "Save"
            : modal.kind === "create-folder"
              ? "Create Folder"
              : "Create Document"
        }
        initialValue={
          modal.kind === "rename-doc"
            ? modal.doc.title
            : modal.kind === "rename-folder"
              ? modal.folder.name
              : ""
        }
        onCancel={() => setModal({ kind: "none" })}
        onConfirm={confirmModal}
      />

      <ConfirmModal
        open={confirm.kind !== "none"}
        busy={confirmBusy}
        title={
          confirm.kind === "delete-folder"
            ? "Delete folder?"
            : "Delete document?"
        }
        message={
          confirm.kind === "delete-doc"
            ? `"${confirm.doc.title}" will be permanently deleted. This action cannot be undone.`
            : confirm.kind === "delete-folder"
              ? `"${confirm.folder.name}" and all documents inside it will be permanently deleted. This action cannot be undone.`
              : ""
        }
        confirmLabel="Delete"
        onCancel={() => setConfirm({ kind: "none" })}
        onConfirm={confirmDelete}
      />

      <LockConfirmModal
        open={lockConfirmOpen}
        locked={locked}
        onCancel={() => setLockConfirmOpen(false)}
        onConfirm={() => {
          setLocked((l) => !l);
          setLockConfirmOpen(false);
          toast.success(locked ? "Document unlocked" : "Document locked");
        }}
      />
    </div>
  );
}

function HeaderBtn({
  children,
  onClick,
  label,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-9 w-9 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 disabled:opacity-40"
    >
      {children}
    </button>
  );
}
