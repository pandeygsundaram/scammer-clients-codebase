"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  FolderPlus,
  Folder,
  FileText,
  FilePlus2,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import type {
  FolderNode,
  ScreenplayDoc,
  ScreenplayDocFolder,
} from "@/types/screenplay";

interface DocsFolderTreeProps {
  folders: ScreenplayDocFolder[];
  docs: ScreenplayDoc[];
  selectedDocId: string | null;
  onSelectDoc: (id: string) => void;
  onAddFolder: (parentId: string | null) => void;
  onRenameFolder: (folder: ScreenplayDocFolder) => void;
  onDeleteFolder: (folder: ScreenplayDocFolder) => void;
  onAddDoc: (folderId: string | null) => void;
  onRenameDoc: (doc: ScreenplayDoc) => void;
  onDeleteDoc: (doc: ScreenplayDoc) => void;
  onToggleCollapsed: () => void;
}

/** Build a nested tree from the flat folder + doc lists. */
function buildTree(
  folders: ScreenplayDocFolder[],
  docs: ScreenplayDoc[],
): { roots: FolderNode[]; rootDocs: ScreenplayDoc[] } {
  const byId = new Map<string, FolderNode>();
  folders.forEach((f) => byId.set(f.id, { ...f, children: [], docs: [] }));

  const roots: FolderNode[] = [];
  byId.forEach((node) => {
    if (node.parent && byId.has(node.parent)) {
      byId.get(node.parent)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const rootDocs: ScreenplayDoc[] = [];
  docs.forEach((d) => {
    if (d.folder && byId.has(d.folder)) byId.get(d.folder)!.docs.push(d);
    else rootDocs.push(d);
  });

  const sortNode = (n: FolderNode) => {
    n.children.sort((a, b) => a.order_index - b.order_index);
    n.docs.sort((a, b) => a.order_index - b.order_index);
    n.children.forEach(sortNode);
  };
  roots.sort((a, b) => a.order_index - b.order_index);
  roots.forEach(sortNode);

  return { roots, rootDocs };
}

export function DocsFolderTree(props: DocsFolderTreeProps) {
  const { folders, docs, onToggleCollapsed } = props;
  const { roots, rootDocs } = useMemo(
    () => buildTree(folders, docs),
    [folders, docs],
  );

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex shrink-0 items-center justify-between px-4 py-3">
        <span className="text-sm font-semibold text-gray-800">
          Folder structure
        </span>
        <button
          aria-label="Collapse folders"
          onClick={onToggleCollapsed}
          className="rounded-md p-1 text-gray-500 hover:bg-gray-200"
        >
          <ChevronsLeft size={18} />
        </button>
      </div>

      {/* Add Folder - pinned above the list so it's always reachable, even
          after the folder list grows and scrolls. */}
      <button
        type="button"
        onClick={() => props.onAddFolder(null)}
        className="mx-3 mb-2 flex shrink-0 items-center gap-2 rounded-lg bg-orange-50 px-4 py-2.5 text-sm font-medium text-orange-500 hover:bg-orange-100"
      >
        <FolderPlus size={18} />
        Add Folder
      </button>

      {/* Independently scrollable list */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        {roots.map((node) => (
          <FolderRow key={node.id} node={node} depth={0} {...props} />
        ))}

        {rootDocs.map((doc) => (
          <DocRow key={doc.id} doc={doc} depth={0} {...props} />
        ))}
      </div>
    </aside>
  );
}

function FolderRow({
  node,
  depth,
  ...props
}: { node: FolderNode; depth: number } & DocsFolderTreeProps) {
  const [open, setOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div>
      <div
        className="group flex items-center gap-1 border-0 border-gray-100 px-2 py-2.5 hover:bg-gray-100"
        style={{ paddingLeft: 12 + depth * 16 }}
      >
        <button
          aria-label={open ? "Collapse folder" : "Expand folder"}
          onClick={() => setOpen((o) => !o)}
          className="text-gray-400"
        >
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <Folder size={16} className="text-gray-500" />
        <span className="flex-1 truncate text-sm text-gray-800">
          {node.name}
        </span>

        <div className="relative">
          <button
            aria-label="Folder actions"
            onClick={() => setMenuOpen((m) => !m)}
            className="opacity-0 transition group-hover:opacity-100"
          >
            <MoreVertical size={15} className="text-gray-400" />
          </button>
          {menuOpen && (
            <Menu onClose={() => setMenuOpen(false)}>
              <MenuItem onClick={() => props.onAddFolder(null)}>
                <FolderPlus size={15} /> Add folder
              </MenuItem>
              <MenuItem onClick={() => props.onRenameFolder(node)}>
                <Pencil size={15} /> Rename
              </MenuItem>
              <MenuDivider />
              <MenuItem danger onClick={() => props.onDeleteFolder(node)}>
                <Trash2 size={15} /> Delete
              </MenuItem>
            </Menu>
          )}
        </div>
      </div>

      {open && (
        <div>
          {node.children.map((child) => (
            <FolderRow
              key={child.id}
              node={child}
              depth={depth + 1}
              {...props}
            />
          ))}
          {node.docs.map((doc) => (
            <DocRow key={doc.id} doc={doc} depth={depth + 1} {...props} />
          ))}
        </div>
      )}
    </div>
  );
}

function DocRow({
  doc,
  depth,
  ...props
}: { doc: ScreenplayDoc; depth: number } & DocsFolderTreeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const active = props.selectedDocId === doc.id;

  return (
    <div
      className={`group flex items-center gap-2 px-2 py-2 ${
        active ? "bg-blue-50" : "hover:bg-gray-100"
      }`}
      style={{ paddingLeft: 30 + depth * 16 }}
    >
      <button
        onClick={() => props.onSelectDoc(doc.id)}
        className="flex flex-1 items-center gap-2 truncate text-left"
      >
        <FileText
          size={14}
          className={active ? "text-blue-600" : "text-gray-400"}
        />
        <span
          className={`truncate text-sm ${
            active ? "font-medium text-blue-700" : "text-gray-700"
          }`}
        >
          {doc.title}
        </span>
      </button>

      <div className="relative">
        <button
          aria-label="Document actions"
          onClick={() => setMenuOpen((m) => !m)}
          className="opacity-0 transition group-hover:opacity-100"
        >
          <MoreVertical size={15} className="text-gray-400" />
        </button>
        {menuOpen && (
          <Menu onClose={() => setMenuOpen(false)}>
            <MenuItem onClick={() => props.onAddDoc(doc.folder ?? null)}>
              <FilePlus2 size={15} /> Add document
            </MenuItem>
            <MenuItem onClick={() => props.onRenameDoc(doc)}>
              <Pencil size={15} /> Rename
            </MenuItem>
            <MenuDivider />
            <MenuItem danger onClick={() => props.onDeleteDoc(doc)}>
              <Trash2 size={15} /> Delete
            </MenuItem>
          </Menu>
        )}
      </div>
    </div>
  );
}

function Menu({
  children,
  onClose,
}: {
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div className="absolute right-0 z-20 mt-1 w-40 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
        {children}
      </div>
    </>
  );
}

function MenuItem({
  children,
  onClick,
  danger,
}: {
  children: React.ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-gray-50 [&_svg]:shrink-0 ${
        danger ? "text-red-600" : "text-gray-700"
      }`}
    >
      {children}
    </button>
  );
}

function MenuDivider() {
  return <div className="my-1 h-px bg-gray-100" />;
}
