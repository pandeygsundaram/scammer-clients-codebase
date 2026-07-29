"use client";

import { useRef } from "react";
import { Circle, CircleCheck, Paperclip, Plus, Search, X } from "lucide-react";
import {
  callSheetActionButtonClass,
  callSheetTableSectionClass,
  deptNotesTextClass,
  deptTitleClass,
  interFontStyle,
} from "@/components/schedule/stripboard/callSheetUtils";
import type {
  AttachmentFile,
  DepartmentDraftSlot,
  DepartmentOption,
  DeptCard,
} from "../types";

interface DepartmentPickerProps {
  departments: DepartmentOption[];
  search: string;
  addedNames: Set<string>;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onAdd: (department: DepartmentOption) => void;
  onRemove: (name: string) => void;
}

function DepartmentPicker({
  departments,
  search,
  addedNames,
  onSearchChange,
  onClose,
  onAdd,
  onRemove,
}: DepartmentPickerProps) {
  const filtered = departments.filter((department) =>
    department.name.toLowerCase().includes(search.toLowerCase()),
  );

  const sorted = [...filtered].sort((a, b) => {
    const aAdded = addedNames.has(a.name);
    const bAdded = addedNames.has(b.name);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
      style={{
        width: 400,
        paddingTop: 16,
        paddingRight: 8,
        paddingBottom: 8,
        paddingLeft: 8,
        gap: 12,
      }}
    >
      <div className="flex items-center justify-between w-full px-2 -mt-2 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
          Departments
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-700 transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative shrink-0 w-full px-2">
        <Search
          className="absolute text-[#9CA3AF] pointer-events-none"
          style={{ width: 13.5, height: 13.5, left: 22, top: 14 }}
        />
        <input
          autoFocus
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search departments..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{
            height: 42,
            paddingTop: 11,
            paddingBottom: 12,
            paddingLeft: 40,
            paddingRight: 16,
          }}
        />
      </div>

      <div
        className="flex flex-col overflow-y-auto w-full px-2"
        style={{ maxHeight: 280, gap: 4 }}
      >
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">
            No departments found
          </div>
        ) : (
          sorted.map((department) => {
            const selected = addedNames.has(department.name);

            return (
              <div
                key={department.id}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${
                  selected
                    ? "border-2 border-[#E5E7EB]"
                    : "hover:bg-[#F9FAFB]"
                }`}
                onClick={() =>
                  selected ? onRemove(department.name) : onAdd(department)
                }
              >
                <span className="text-[13px] font-bold text-[#111827]">
                  {department.name}
                </span>
                <div className="flex items-center gap-2">
                  {selected && (
                    <span className="text-[10px] font-black uppercase tracking-wider text-[#16A34A] bg-[#F0FDF4] px-2 py-0.5 rounded">
                      Selected
                    </span>
                  )}
                  {selected ? (
                    <CircleCheck className="w-4 h-4 text-blue-500" />
                  ) : (
                    <Circle className="w-4 h-4 text-gray-300" />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

interface Props {
  cards: DeptCard[];
  departmentOptions: DepartmentOption[];
  addingDepartment: DepartmentDraftSlot[];
  pickerOpen: string | null;
  search: string;
  onAddDepartment: () => void;
  onCancelAdding: (slotId: string) => void;
  onTogglePicker: (slotId: string) => void;
  onClosePicker: () => void;
  onSearchChange: (value: string) => void;
  onSelectDepartment: (
    slotId: string,
    departmentId: string,
  ) => void;
  onRemoveDepartmentByName: (name: string) => void;
  onUpdateName: (id: string | undefined, oldName: string, newName: string) => void;
  onUpdateDescription: (
    id: string | undefined,
    name: string,
    value: string,
  ) => void;
  onRemoveDepartment: (id: string | undefined, name: string) => void;
  onAttachFiles: (
    id: string | undefined,
    name: string,
    files: FileList | null,
  ) => void;
  onDeleteAttachment: (
    attachment: AttachmentFile,
    id: string | undefined,
    name: string,
  ) => void;
}

export default function DepartmentRequirementsSection({
  cards,
  departmentOptions,
  addingDepartment,
  pickerOpen,
  search,
  onAddDepartment,
  onCancelAdding,
  onTogglePicker,
  onClosePicker,
  onSearchChange,
  onSelectDepartment,
  onRemoveDepartmentByName,
  onUpdateName,
  onUpdateDescription,
  onRemoveDepartment,
  onAttachFiles,
  onDeleteAttachment,
}: Props) {
  const fileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const totalGridCells = cards.length + addingDepartment.length;

  function getGridCellClasses(index: number): string {
    const lastRowStart =
      totalGridCells - (totalGridCells % 2 === 0 ? 2 : 1);
    const leftColumn = index % 2 === 0;
    const showBottomBorder = index < lastRowStart;

    return [
      "box-border flex min-h-[10rem] flex-col bg-white",
      showBottomBorder ? "border-b border-[#1E2939]" : "",
      leftColumn ? "md:border-r md:border-[#1E2939]" : "",
    ].join(" ");
  }

  return (
    <div className={callSheetTableSectionClass}>
      <div className="flex w-full items-center justify-between mb-3">
        <p className={deptTitleClass} style={interFontStyle}>
          Departmental Requirements
        </p>
        <button
          type="button"
          onClick={onAddDepartment}
          className={`${callSheetActionButtonClass} cursor-pointer`}
          style={interFontStyle}
        >
          <Plus className="w-3 h-3" /> ADD DEPT
        </button>
      </div>

      <div className="box-border grid w-full grid-cols-1 gap-0 rounded-none border border-[#1E2939] bg-white md:grid-cols-2">
        {cards.map((card, index) => {
          const key = card.id ?? card.name;

          return (
            <div
              key={key}
              className={getGridCellClasses(index)}
            >
              <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-4">
                <input
                  value={card.name}
                  onChange={(event) =>
                    onUpdateName(card.id, card.name, event.target.value)
                  }
                  className={`${deptTitleClass} bg-transparent focus:outline-none focus:bg-blue-50 rounded px-1 -mx-1`}
                  style={interFontStyle}
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileRefs.current[key]?.click()}
                    className="shrink-0 cursor-pointer transition hover:text-blue-500"
                    title="Attach file to this department"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-[#D1D5DC] hover:text-blue-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveDepartment(card.id, card.name)}
                    className="shrink-0 cursor-pointer transition"
                    title="Remove department"
                  >
                    <Plus className="h-3.5 w-3.5 rotate-45 text-[#D1D5DC] hover:text-red-400" />
                  </button>
                </div>
              </div>

              <input
                ref={(element) => {
                  fileRefs.current[key] = element;
                }}
                type="file"
                multiple
                className="hidden"
                onChange={(event) =>
                  onAttachFiles(card.id, card.name, event.target.files)
                }
              />

              <div className="flex shrink-0 flex-col self-stretch px-5">
                <div className="h-px w-full shrink-0 border-b border-[#F3F4F6]" />
              </div>

              <div className="flex min-h-[7.0625rem] flex-1 flex-col px-5 py-3">
                <textarea
                  value={card.description}
                  onChange={(event) =>
                    onUpdateDescription(card.id, card.name, event.target.value)
                  }
                  placeholder={`Notes for ${card.name}...`}
                  className={`m-0 h-full min-h-[5rem] w-full flex-1 resize-none border-0 bg-transparent p-0 shadow-none outline-none ring-0 focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 ${deptNotesTextClass}`}
                  style={interFontStyle}
                />
              </div>

              {card.files.length > 0 && (
                <div className="flex shrink-0 flex-wrap gap-1 px-5 pb-3">
                  {card.files.map((attachment, fileIndex) => {
                    const label = `File ${fileIndex + 1}`;
                    const isUrl = /^https?:\/\//i.test(attachment.url);

                    return (
                      <span
                        key={`${attachment.id ?? attachment.url}-${fileIndex}`}
                        className="flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[9px] text-blue-600"
                      >
                        <Paperclip className="h-2 w-2 shrink-0" />
                        {isUrl ? (
                          <a
                            href={attachment.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {label}
                          </a>
                        ) : (
                          <span>{label}</span>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            onDeleteAttachment(attachment, card.id, card.name)
                          }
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

        {addingDepartment.map((slot, slotIndex) => {
          const gridIndex = cards.length + slotIndex;
          const isPickerOpen = pickerOpen === slot.id;

          return (
            <div
              key={slot.id}
              className={`${getGridCellClasses(gridIndex)} bg-blue-50/30`}
            >
              <div className="relative flex shrink-0 items-center gap-1.5 px-5 pb-2 pt-4">
                <button
                  type="button"
                  onClick={() => onTogglePicker(slot.id)}
                  className={`flex-1 cursor-pointer border-0 bg-transparent text-left outline-none ring-0 ${deptTitleClass}`}
                  style={interFontStyle}
                >
                  Select department...
                </button>
                <button
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onCancelAdding(slot.id);
                  }}
                  className="shrink-0 cursor-pointer text-gray-300 transition hover:text-gray-500"
                  title="Remove empty department box"
                >
                  <Plus className="h-3 w-3 rotate-45" />
                </button>

                {isPickerOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={onClosePicker}
                    />
                    <div className="absolute bottom-full left-0 z-50 mb-2">
                      <DepartmentPicker
                        departments={departmentOptions}
                        search={search}
                        addedNames={new Set(
                          cards.map((card) => card.name),
                        )}
                        onSearchChange={onSearchChange}
                        onClose={onClosePicker}
                        onAdd={(department) =>
                          onSelectDepartment(slot.id, department.id)
                        }
                        onRemove={onRemoveDepartmentByName}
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
          );
        })}
      </div>
    </div>
  );
}