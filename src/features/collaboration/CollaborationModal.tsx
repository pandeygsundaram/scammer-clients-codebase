"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  ChevronDown,
  Eye,
  Link2,
  Lock,
  Pencil,
  Search,
  Send,
  UserMinus,
  UserPlus,
  X,
} from "lucide-react";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { COLLAB_SCOPES } from "./config";
import {
  useBulkInvite,
  useCollaborators,
  useCreateShareLink,
  useRemoveCollaborator,
  useUpdateCollaboratorRole,
  useUserSearch,
} from "./api/hooks";
import type { CollabPermission, InvitableUser, MergedCollaborator } from "./api/types";

interface Props {
  open: boolean;
  onClose: () => void;
  movieId: string | null;
  projectName?: string;
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "?";

export function CollaborationModal({ open, onClose, movieId, projectName }: Props) {
  const { name: myName, role: myRole } = useResolvedUser();
  // Only fetch (7 scope queries) while the modal is actually open.
  const { data: collaborators = [], isLoading } = useCollaborators(
    open ? movieId : null,
  );

  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<InvitableUser[]>([]);
  const [inviteRole, setInviteRole] = useState<CollabPermission>("view");
  const [checkedScopes, setCheckedScopes] = useState<Set<string>>(
    new Set(COLLAB_SCOPES.map((s) => s.key)),
  );

  const { data: results = [] } = useUserSearch(search);
  const bulkInvite = useBulkInvite(movieId);
  const updateRole = useUpdateCollaboratorRole(movieId);
  const removeCollab = useRemoveCollaborator(movieId);
  const createLink = useCreateShareLink(movieId);

  const selectedIds = useMemo(() => new Set(selected.map((u) => u.id)), [selected]);
  const accessCount = collaborators.length + 1; // +owner

  if (!open) return null;

  const addUser = (u: InvitableUser) => {
    if (!selectedIds.has(u.id)) setSelected((prev) => [...prev, u]);
    setSearch("");
  };
  const removeSelected = (id: string) =>
    setSelected((prev) => prev.filter((u) => u.id !== id));

  const toggleScope = (k: string) =>
    setCheckedScopes((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });

  const resetInvite = () => {
    setSelected([]);
    setSearch("");
    setCheckedScopes(new Set(COLLAB_SCOPES.map((s) => s.key)));
    setInviteRole("view");
  };

  const sendInvite = async () => {
    const scopes = Array.from(checkedScopes);
    if (!scopes.length || !selected.length) return;
    for (const u of selected) {
      await bulkInvite.mutateAsync({
        userId: u.id,
        permission: inviteRole,
        scopes,
      });
    }
    resetInvite();
  };

  const copyLink = async () => {
    const res: any = await createLink.mutateAsync(inviteRole);
    const token = res?.token ?? res?.data?.token;
    const url = `${window.location.origin}/shared/${token}`;
    await navigator.clipboard.writeText(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Header */}
        <div className="shrink-0 px-6 pt-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Collaboration</h2>
              <div className="mt-2 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                  {collaborators.length} members
                </span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={copyLink}
                disabled={createLink.isPending}
                className="flex items-center gap-1.5 text-sm font-medium text-gray-400 transition-colors hover:text-gray-700 disabled:opacity-50"
              >
                Copy Link <Link2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="text-gray-400 transition-colors hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Tabs - Comments deferred to a later phase */}
          <div className="mt-4 flex items-center gap-6 border-b border-gray-100">
            <span className="flex items-center gap-2 border-b-2 border-blue-600 pb-2.5 text-sm font-semibold text-blue-600">
              <UserPlus className="h-4 w-4" /> Members
            </span>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
          {/* Search + invite composer */}
          <div
            className={`rounded-xl border ${
              selected.length ? "border-blue-300 bg-blue-50/30" : "border-gray-200"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-gray-400" />
              {selected.map((u) => (
                <span
                  key={u.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-2 py-1 text-sm shadow-sm ring-1 ring-gray-200"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                    {initials(u.full_name || u.name || u.email || "?")}
                  </span>
                  {u.full_name || u.name || u.email}
                  <button type="button" onClick={() => removeSelected(u.id)}>
                    <X className="h-3.5 w-3.5 text-gray-400 hover:text-gray-700" />
                  </button>
                </span>
              ))}
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  selected.length
                    ? "Add more..."
                    : "Search cast & crew by name, email, or role..."
                }
                className="min-w-[140px] flex-1 bg-transparent text-sm text-gray-800 placeholder:text-gray-400 outline-none"
              />
            </div>
          </div>

          {/* Search results */}
          {search.trim() && results.length > 0 && (
            <div className="mt-2 max-h-64 divide-y divide-gray-100 overflow-y-auto rounded-xl border border-gray-200">
              {results
                .filter((u) => !selectedIds.has(u.id))
                .map((u) => (
                  <div key={u.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                      {initials(u.full_name || u.name || u.email || "?")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-gray-900">
                        {u.full_name || u.name || "Unnamed"}
                      </p>
                      <p className="truncate text-xs text-gray-500">
                        {[u.sub_department, u.email].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addUser(u)}
                      className="flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
                    >
                      <UserPlus className="h-4 w-4" /> Add
                    </button>
                  </div>
                ))}
            </div>
          )}

          {/* Invite composer controls */}
          {selected.length > 0 && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  Invite {selected.length} {selected.length === 1 ? "person" : "people"} as
                  <div className="flex overflow-hidden rounded-lg border border-gray-200">
                    <RoleToggle
                      active={inviteRole === "view"}
                      onClick={() => setInviteRole("view")}
                      icon={<Eye className="h-4 w-4" />}
                      label="Viewer"
                    />
                    <RoleToggle
                      active={inviteRole === "edit"}
                      onClick={() => setInviteRole("edit")}
                      icon={<Pencil className="h-4 w-4" />}
                      label="Editor"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetInvite}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={sendInvite}
                    disabled={bulkInvite.isPending || checkedScopes.size === 0}
                    className="flex items-center gap-2 rounded-lg bg-blue-500 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" /> Send Invite
                  </button>
                </div>
              </div>

              {/* Scope checkboxes - which project modules the invite grants */}
              <div className="rounded-xl border border-gray-200 p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  Give access to
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {COLLAB_SCOPES.map((s) => (
                    <label
                      key={s.key}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={checkedScopes.has(s.key)}
                        onChange={() => toggleScope(s.key)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      {s.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Who has access */}
          <div className="mt-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-gray-500">
              Who has access{" "}
              <span className="text-gray-400">({accessCount})</span>
            </p>

            <div className="space-y-2">
              {/* Anyone with the link */}
              <div className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500">
                    <Lock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      Anyone with the link
                    </p>
                    <p className="text-xs text-gray-500">No access</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={copyLink}
                  disabled={createLink.isPending}
                  className="flex items-center gap-1 text-sm font-medium text-gray-500 hover:text-gray-800 disabled:opacity-50"
                >
                  Create link <ChevronDown className="h-4 w-4 -rotate-90" />
                </button>
              </div>

              {/* Owner (you) */}
              <div className="flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/40 px-4 py-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                    {initials(myName || "You")}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      {myName || "You"} <span className="text-gray-400">(you)</span>
                    </p>
                    <p className="text-xs text-gray-500">{myRole || "Owner"}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-500">owner</span>
              </div>

              {/* Collaborators */}
              {isLoading ? (
                <p className="px-1 py-2 text-sm text-gray-400">Loading…</p>
              ) : (
                collaborators.map((c) => (
                  <CollaboratorRowView
                    key={c.userId}
                    collaborator={c}
                    onChangeRole={(permission) =>
                      updateRole.mutate({
                        collaborationIds: c.scopes.map((s) => s.collaborationId),
                        permission,
                      })
                    }
                    onRemove={() =>
                      removeCollab.mutate({
                        userId: c.userId,
                        scopes: c.scopes.map((s) => s.scope),
                      })
                    }
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function RoleToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium ${
        active ? "bg-white text-blue-600" : "text-gray-500 hover:bg-gray-50"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function CollaboratorRowView({
  collaborator,
  onChangeRole,
  onRemove,
}: {
  collaborator: MergedCollaborator;
  onChangeRole: (p: CollabPermission) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [coords, setCoords] = useState<{ top: number; right: number } | null>(null);
  const label = collaborator.permission === "edit" ? "can edit" : "can view";

  useLayoutEffect(() => {
    if (!open || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  }, [open]);

  return (
    <div className="flex items-center justify-between px-1 py-2">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-600">
          {initials(collaborator.userName)}
        </span>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {collaborator.userName}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {collaborator.status}
            {collaborator.scopes.length
              ? ` · ${collaborator.scopes.length} module${collaborator.scopes.length > 1 ? "s" : ""}`
              : ""}
          </p>
        </div>
      </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 text-sm font-medium text-gray-700 hover:text-gray-900"
      >
        {label} <ChevronDown className="h-4 w-4 text-gray-400" />
      </button>
      {open && coords && typeof document !== "undefined" &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setOpen(false)}
            />
            <div
              className="fixed z-[61] w-44 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
              style={{ top: coords.top, right: coords.right }}
            >
              <RowMenuItem
                icon={<Eye className="h-4 w-4" />}
                label="can view"
                active={collaborator.permission === "view"}
                onClick={() => {
                  onChangeRole("view");
                  setOpen(false);
                }}
              />
              <RowMenuItem
                icon={<Pencil className="h-4 w-4" />}
                label="can edit"
                active={collaborator.permission === "edit"}
                onClick={() => {
                  onChangeRole("edit");
                  setOpen(false);
                }}
              />
              <div className="my-1 h-px bg-gray-100" />
              <button
                type="button"
                onClick={() => {
                  onRemove();
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-500 hover:bg-red-50"
              >
                <UserMinus className="h-4 w-4" /> Remove
              </button>
            </div>
          </>,
          document.body,
        )}
    </div>
  );
}

function RowMenuItem({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-gray-50 ${
        active ? "font-semibold text-blue-600" : "text-gray-700"
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      {active && <Check className="h-4 w-4" />}
    </button>
  );
}
