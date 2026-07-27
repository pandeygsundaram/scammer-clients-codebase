"use client";

import { useCallback, useMemo, useState } from "react";
import {
  createEditor,
  Descendant,
  Editor,
  Element as SlateElement,
  Transforms,
} from "slate";
import { Editable, Slate, useSlate, withReact } from "slate-react";
import { withHistory } from "slate-history";
import {
  AlignLeft,
  AlignRight,
  Bold,
  Check,
  ChevronDown,
  CircleAlert,
  Cloud,
  Folder,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  LoaderCircle,
  Strikethrough,
  Underline,
  X,
} from "lucide-react";

// ─── Domain types ─────────────────────────────────────────────────────────────
type MarkType = "bold" | "italic" | "underline" | "strikethrough";
type BlockType =
  | "paragraph"
  | "heading-one"
  | "heading-two"
  | "code"
  | "bulleted-list"
  | "numbered-list"
  | "list-item"
  | "link"
  | "image";
type AlignType = "left" | "right" | "center";

const LIST_TYPES: string[] = ["bulleted-list", "numbered-list"];

// ─── Slate plugins ────────────────────────────────────────────────────────────
function withInlines(editor: Editor) {
  const { isInline, isVoid } = editor;
  editor.isInline = (el: any) => (el.type === "link" ? true : isInline(el));
  editor.isVoid = (el: any) => (el.type === "image" ? true : isVoid(el));
  return editor;
}

// ─── Mark helpers ─────────────────────────────────────────────────────────────
function isMarkActive(editor: Editor, format: MarkType) {
  const marks = Editor.marks(editor);
  return marks ? (marks as Record<string, unknown>)[format] === true : false;
}

function toggleMark(editor: Editor, format: MarkType) {
  isMarkActive(editor, format)
    ? Editor.removeMark(editor, format)
    : Editor.addMark(editor, format, true);
}

// ─── Block helpers ────────────────────────────────────────────────────────────
function isBlockActive(editor: Editor, format: string, prop = "type") {
  const { selection } = editor;
  if (!selection) return false;
  const [match] = Array.from(
    Editor.nodes(editor, {
      at: Editor.unhangRange(editor, selection),
      match: (n) =>
        !Editor.isEditor(n) &&
        SlateElement.isElement(n) &&
        (n as any)[prop] === format,
    })
  );
  return !!match;
}

function toggleBlock(editor: Editor, format: BlockType) {
  const isActive = isBlockActive(editor, format);
  const isList = LIST_TYPES.includes(format);
  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes((n as any).type),
    split: true,
  });
  Transforms.setNodes(editor, {
    type: isActive ? "paragraph" : isList ? "list-item" : format,
  } as any);
  if (!isActive && isList) {
    Transforms.wrapNodes(editor, { type: format, children: [] } as any);
  }
}

function setBlockStyle(editor: Editor, format: BlockType) {
  Transforms.unwrapNodes(editor, {
    match: (n) =>
      !Editor.isEditor(n) &&
      SlateElement.isElement(n) &&
      LIST_TYPES.includes((n as any).type),
    split: true,
  });
  Transforms.setNodes(editor, { type: format } as any);
}

function setAlign(editor: Editor, align: AlignType) {
  Transforms.setNodes(editor, { align } as any, {
    match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n),
  });
}

function setColor(editor: Editor, color: string | null) {
  if (color) {
    Editor.addMark(editor, "color", color);
  } else {
    Editor.removeMark(editor, "color");
  }
}

function insertLink(editor: Editor, url: string) {
  if (editor.selection) {
    Transforms.wrapNodes(
      editor,
      { type: "link", url, children: [] } as any,
      { split: true }
    );
  }
}


// ─── Serialization ────────────────────────────────────────────────────────────
const EMPTY_DOC: Descendant[] = [
  { type: "paragraph", children: [{ text: "" }] } as any,
];

function parseNote(raw: string): Descendant[] {
  if (!raw.trim()) return EMPTY_DOC;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {}
  return raw.split("\n").map((line) => ({
    type: "paragraph",
    children: [{ text: line }],
  })) as Descendant[];
}

// ─── Renderers ────────────────────────────────────────────────────────────────
function RenderLeaf({ attributes, children, leaf }: any) {
  let c = children;
  if (leaf.bold) c = <strong>{c}</strong>;
  if (leaf.italic) c = <em>{c}</em>;
  if (leaf.underline) c = <u>{c}</u>;
  if (leaf.strikethrough) c = <s>{c}</s>;
  return (
    <span {...attributes} style={leaf.color ? { color: leaf.color } : undefined}>
      {c}
    </span>
  );
}

function RenderElement({ attributes, children, element }: any) {
  const style: React.CSSProperties = element.align
    ? { textAlign: element.align }
    : {};
  switch (element.type) {
    case "heading-one":
      return (
        <h1 style={style} className="mb-1 text-2xl font-bold leading-tight" {...attributes}>
          {children}
        </h1>
      );
    case "heading-two":
      return (
        <h2 style={style} className="mb-1 text-xl font-semibold leading-snug" {...attributes}>
          {children}
        </h2>
      );
    case "code":
      return (
        <pre style={style} className="my-0.5 rounded bg-gray-50 px-2 py-0.5 font-mono text-sm" {...attributes}>
          <code>{children}</code>
        </pre>
      );
    case "bulleted-list":
      return (
        <ul style={style} className="list-disc pl-6" {...attributes}>
          {children}
        </ul>
      );
    case "numbered-list":
      return (
        <ol style={style} className="list-decimal pl-6" {...attributes}>
          {children}
        </ol>
      );
    case "list-item":
      return (
        <li style={style} {...attributes}>
          {children}
        </li>
      );
    case "link":
      return (
        <a style={style} href={element.url} className="text-[#0059B5] underline" {...attributes}>
          {children}
        </a>
      );
    case "image":
      return (
        <div {...attributes}>
          <div contentEditable={false} className="my-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={element.url} className="max-w-full rounded" alt="" />
          </div>
          {children}
        </div>
      );
    default:
      return (
        <p style={style} className="leading-[26px]" {...attributes}>
          {children}
        </p>
      );
  }
}

// ─── Toolbar sub-components (must be inside Slate context) ────────────────────

function MarkBtn({
  format,
  title,
  className,
  children,
}: {
  format: MarkType;
  title: string;
  className: string;
  children: React.ReactNode;
}) {
  const editor = useSlate();
  const active = isMarkActive(editor, format);
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleMark(editor, format);
      }}
      className={`flex items-center justify-center rounded-sm transition-colors ${
        active ? "bg-[#E8F0FD] text-[#0059B5]" : "text-[#1C1B1B] hover:bg-[#F6F3F2]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function BlockBtn({
  format,
  title,
  className,
  children,
}: {
  format: BlockType;
  title: string;
  className: string;
  children: React.ReactNode;
}) {
  const editor = useSlate();
  const active = isBlockActive(editor, format);
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        toggleBlock(editor, format);
      }}
      className={`flex items-center justify-center rounded-sm transition-colors ${
        active ? "bg-[#E8F0FD] text-[#0059B5]" : "text-[#1C1B1B] hover:bg-[#F6F3F2]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function AlignBtn({
  align,
  title,
  className,
  children,
}: {
  align: AlignType;
  title: string;
  className: string;
  children: React.ReactNode;
}) {
  const editor = useSlate();
  const active = isBlockActive(editor, align, "align");
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        setAlign(editor, align);
      }}
      className={`flex items-center justify-center rounded-sm transition-colors ${
        active ? "bg-[#E8F0FD] text-[#0059B5]" : "text-[#1C1B1B] hover:bg-[#F6F3F2]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function LinkBtn({ className }: { className: string }) {
  const editor = useSlate();
  return (
    <button
      type="button"
      title="Insert link"
      onMouseDown={(e) => {
        e.preventDefault();
        const url = window.prompt("Link URL:");
        if (url) insertLink(editor, url);
      }}
      className={`flex items-center justify-center rounded-sm text-[#1C1B1B] transition-colors hover:bg-[#F6F3F2] ${className}`}
    >
      <LinkIcon className="h-[15px] w-[15px]" />
    </button>
  );
}

// Paragraph style dropdown
const STYLE_OPTIONS: { label: string; type: BlockType; className: string }[] = [
  { label: "Heading 1", type: "heading-one", className: "text-base font-bold" },
  { label: "Heading 2", type: "heading-two", className: "text-base font-semibold" },
  { label: "Body", type: "paragraph", className: "text-sm" },
  { label: "Monostyled", type: "code", className: "text-sm font-mono" },
];

function TtDropdown() {
  const editor = useSlate();
  const [open, setOpen] = useState(false);

  const activeType = (() => {
    if (!editor.selection) return "paragraph";
    const [match] = Array.from(
      Editor.nodes(editor, {
        match: (n) => !Editor.isEditor(n) && SlateElement.isElement(n),
      })
    );
    return match ? (match[0] as any).type : "paragraph";
  })();

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }}
        className="flex h-[37px] items-center gap-1 rounded-sm px-2 font-[Inter] text-sm font-semibold leading-[21px] text-[#1C1B1B] hover:bg-[#F6F3F2]"
      >
        <span>Tt</span>
        <ChevronDown style={{ width: "8px", height: "4.93px" }} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onMouseDown={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-xl border border-[#C2C6D4] bg-white py-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setBlockStyle(editor, opt.type);
                  setOpen(false);
                }}
                className="flex w-full items-center justify-between px-4 py-2.5 hover:bg-[#F6F3F2]"
              >
                <span className={`${opt.className} text-[#424752]`}>{opt.label}</span>
                {activeType === opt.type && (
                  <Check style={{ width: "12px", height: "9px" }} className="text-[#0059B5]" />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// Text color dropdown
const COLOR_OPTIONS = [
  { label: "Blue", value: "#0059B5" },
  { label: "Black", value: "#1C1B1B" },
  { label: "Gray", value: "#424752" },
  { label: "Red", value: "#D32F2F" },
  { label: "Green", value: "#2E7D32" },
];

function ColorDropdown() {
  const editor = useSlate();
  const [open, setOpen] = useState(false);

  const activeColor: string | undefined = (() => {
    const marks = Editor.marks(editor);
    return marks ? (marks as any).color : undefined;
  })();

  const active = COLOR_OPTIONS.find((c) => c.value === activeColor);
  const displayColor = activeColor ?? "#0059B5";
  const displayLabel = active?.label ?? "Blue";

  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={(e) => {
          e.preventDefault();
          setOpen((v) => !v);
        }}
        className="flex h-[37px] items-center gap-1.5 rounded-sm px-2 font-[Inter] text-sm font-semibold leading-[21px] text-[#1C1B1B] hover:bg-[#F6F3F2]"
      >
        <span style={{ color: displayColor, fontSize: "14px", fontWeight: 700, lineHeight: "21px" }}>
          A
        </span>
        <span>{displayLabel}</span>
        <ChevronDown style={{ width: "8px", height: "4.93px" }} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onMouseDown={() => setOpen(false)} />
          <div className="absolute left-0 top-full z-20 mt-1 w-36 rounded-xl border border-[#C2C6D4] bg-white py-2 shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1),0_4px_6px_-4px_rgba(0,0,0,0.1)]">
            {COLOR_OPTIONS.map((opt) => {
              const isActive = activeColor === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setColor(editor, opt.value === "#1C1B1B" ? null : opt.value);
                    setOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 hover:bg-[#F6F3F2]"
                >
                  <span style={{ color: opt.value }} className="text-sm font-bold">
                    A
                  </span>
                  <span className="text-sm text-[#424752]">{opt.label}</span>
                  {isActive && (
                    <Check
                      style={{ width: "12px", height: "9px" }}
                      className="ml-auto text-[#0059B5]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface CallSheetNoteDialogProps {
  eyebrow: string;
  title: string;
  note: string;
  placeholder?: string;
  onSave: (note: string) => void | Promise<void>;
  onClose: () => void;
}

type NoteSaveStatus = "idle" | "saving" | "saved" | "failed";

// ─── Main dialog ──────────────────────────────────────────────────────────────
export default function CallSheetNoteDialog({
  eyebrow,
  title,
  note,
  placeholder = "Enter production notes, requirements, and updates here...",
  onSave,
  onClose,
}: CallSheetNoteDialogProps) {
  const editor = useMemo(
    () => withInlines(withHistory(withReact(createEditor()))),
    []
  );

  const initialValue = useMemo(
    () => parseNote(note),
    [note],
  );
  const [draftValue, setDraftValue] = useState<Descendant[]>(initialValue);
  const [saveStatus, setSaveStatus] =
    useState<NoteSaveStatus>("saved");

  const renderElement = useCallback((props: any) => <RenderElement {...props} />, []);
  const renderLeaf = useCallback((props: any) => <RenderLeaf {...props} />, []);

  const saving = saveStatus === "saving";

  async function handleDone() {
    if (saving) return;

    setSaveStatus("saving");

    try {
      await onSave(JSON.stringify(draftValue));
      setSaveStatus("saved");
      onClose();
    } catch (error) {
      console.error("Failed to save call-sheet note:", error);
      setSaveStatus("failed");
    }
  }

  function handleDiscard() {
    if (saving) return;
    onClose();
  }

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;
      switch (event.key) {
        case "b":
          event.preventDefault();
          toggleMark(editor, "bold");
          break;
        case "i":
          event.preventDefault();
          toggleMark(editor, "italic");
          break;
        case "u":
          event.preventDefault();
          toggleMark(editor, "underline");
          break;
      }
    },
    [editor]
  );

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/35 p-4">
      <Slate
        editor={editor}
        initialValue={initialValue}
        onChange={(value) => {
          setDraftValue(value);
          setSaveStatus("idle");
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="call-sheet-note-title"
          className="flex h-[620px] w-[820px] flex-col overflow-hidden rounded-[8px] border border-[#C2C6D4] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.08)]"
        >
          {/* ── HEADER ── */}
          <div className="flex h-24 shrink-0 items-center justify-between px-8 pb-4 pt-8">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F0EDED]">
                <Folder
                  style={{ width: "25.08px", height: "18.67px" }}
                  className="text-[#1C1B1B]"
                />
              </div>
              <div className="flex flex-col items-start">
                <p className="h-[11px] font-[Inter] text-[11px] font-bold uppercase leading-[11px] tracking-[0.55px] text-[#424752]">
                  {eyebrow}
                </p>
                <h2
                  id="call-sheet-note-title"
                  className="mt-1 font-[Inter] text-2xl font-bold leading-5 text-[#1C1B1B]"
                >
                  {title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {saveStatus !== "idle" && (
                <div
                  className={`flex h-[22px] items-center gap-1 rounded-xl px-2.5 py-1 ${
                    saveStatus === "failed"
                      ? "bg-red-50 text-red-600"
                      : "bg-[#F6F3F2] text-[#424752]"
                  }`}
                >
                  {saveStatus === "saving" ? (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                  ) : saveStatus === "failed" ? (
                    <CircleAlert className="h-3.5 w-3.5" />
                  ) : (
                    <Cloud
                      style={{ width: "14.67px", height: "10.67px" }}
                    />
                  )}
                  <span className="font-[Inter] text-xs font-medium leading-[14px] tracking-[0.12px]">
                    {saveStatus === "saving"
                      ? "Saving..."
                      : saveStatus === "failed"
                        ? "Failed"
                        : "Saved"}
                  </span>
                </div>
              )}

              <span className="h-6 w-px bg-[#C2C6D4]" />

              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                title="Close"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[#424752] hover:bg-[#F6F3F2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X style={{ width: "14px", height: "14px" }} />
              </button>
            </div>
          </div>

          {/* ── TOOLBAR ── */}
          <div className="shrink-0 px-8 pb-2">
            <div className="flex h-[54px] items-center border-b border-[#C2C6D4]">
              <TtDropdown />
              <ColorDropdown />

              <span className="mx-2 h-5 w-px bg-[#C2C6D4]" />

              <MarkBtn format="bold" title="Bold (Ctrl+B)" className="h-[28px] w-[25px]">
                <Bold className="h-[12px] w-[9px]" />
              </MarkBtn>
              <MarkBtn format="italic" title="Italic (Ctrl+I)" className="h-[28px] w-[27px]">
                <Italic className="h-[12px] w-[11px]" />
              </MarkBtn>
              <MarkBtn format="underline" title="Underline (Ctrl+U)" className="h-[31px] w-[28px]">
                <Underline className="h-[15px] w-[12px]" />
              </MarkBtn>
              <MarkBtn format="strikethrough" title="Strikethrough" className="h-[29px] w-[33px]">
                <Strikethrough className="h-[13px] w-[17px]" />
              </MarkBtn>

              <span className="mx-2 h-5 w-px bg-[#C2C6D4]" />

              <BlockBtn format="bulleted-list" title="Bullet list" className="h-[29px] w-[31px]">
                <List className="h-[13px] w-[15px]" />
              </BlockBtn>
              <BlockBtn format="numbered-list" title="Numbered list" className="h-[33px] w-[31px]">
                <ListOrdered className="h-[17px] w-[15px]" />
              </BlockBtn>

              <span className="mx-2 h-5 w-px bg-[#C2C6D4]" />

              <AlignBtn align="left" title="Align left" className="h-[31px] w-[31px]">
                <AlignLeft className="h-[15px] w-[15px]" />
              </AlignBtn>
              <AlignBtn align="right" title="Align right" className="h-[31px] w-[31px]">
                <AlignRight className="h-[15px] w-[15px]" />
              </AlignBtn>

              <span className="mx-2 h-5 w-px bg-[#C2C6D4]" />

              <LinkBtn className="h-[31px] w-[31px]" />
            </div>
          </div>

          {/* ── EDITOR ── */}
          <div className="flex min-h-0 flex-1 overflow-auto px-8 py-4">
            <Editable
              renderElement={renderElement}
              renderLeaf={renderLeaf}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              className="h-full min-h-[347px] w-full font-[Inter] text-base font-normal text-[#424752] outline-none"
              style={
                {
                  "--placeholder-color": "rgba(66,71,82,0.4)",
                } as React.CSSProperties
              }
            />
          </div>

          {/* ── FOOTER ── */}
          <div className="flex h-[81px] shrink-0 items-center justify-end border-t border-[#C2C6D4] bg-white px-8 pb-4 pt-6">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="flex h-10 cursor-pointer items-center justify-center rounded-lg border border-[#C2C6D4] px-6 font-[Inter] text-xs font-medium leading-[14px] tracking-[0.12px] text-[#1C1B1B] hover:bg-[#F6F3F2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDone}
                disabled={saving}
                className="flex h-10 min-w-[82px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2E72D2] px-6 font-[Inter] text-xs font-medium leading-[14px] tracking-[0.12px] text-[#FBFAFF] hover:bg-[#255fb0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
                {saving ? "Saving..." : "Done"}
              </button>
            </div>
          </div>
        </div>
      </Slate>
    </div>
  );
}