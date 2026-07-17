"use client";

import { Button } from "@/components/ui/button";
import {
  Check,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { DynField, DynSection } from "../../types/addStudio";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { genId } from "../../config/addStudio";
import { isBackendUuid } from "../../utils/addStudio";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

interface LayoutAndEquipmentProps {
  currentTab: string;
  subType: string[];
  equipmentSections: DynSection[];
  editingSectionHeader: string | null;
  newFieldSectionId: string | null;
  setNewFieldSectionId: (id: string | null) => void;
  newFieldLabel: string;
  setNewFieldLabel: (label: string) => void;
  newFieldValue: string;
  setNewFieldValue: (value: string) => void;
  setEditingSectionHeader: (id: string | null) => void;
  editingFieldMap: Record<string, boolean>;
  setEquipmentSections: React.Dispatch<React.SetStateAction<DynSection[]>>;
  setEditingFieldMap: React.Dispatch<
    React.SetStateAction<Record<string, boolean>>
  >;
  onDeleteLayout?: (layoutId: string) => Promise<void>;
}

export const LayoutAndEquipment = ({
  currentTab,
  subType,
  equipmentSections,
  editingSectionHeader,
  newFieldSectionId,
  setNewFieldSectionId,
  newFieldLabel,
  setNewFieldLabel,
  newFieldValue,
  setNewFieldValue,
  setEditingSectionHeader,
  editingFieldMap,
  setEquipmentSections,
  setEditingFieldMap,
  onDeleteLayout,
}: LayoutAndEquipmentProps) => {
  const [headerErrorSectionId, setHeaderErrorSectionId] = useState<string | null>(
    null,
  );
  // Holds draft (in-progress) edits for each field while in edit mode.
  // Only committed to equipmentSections when the user clicks the tick.
  const [draftFieldMap, setDraftFieldMap] = useState<
    Record<string, { label: string; value: string }>
  >({});

  useEffect(() => {
    const knownFieldIds = new Set(
      equipmentSections.flatMap((s) => s.fields.map((f) => f.id)),
    );
    setDraftFieldMap((prev) => {
      const keys = Object.keys(prev);
      const hasStale = keys.some((id) => !knownFieldIds.has(id));
      if (!hasStale) return prev;

      const next: typeof prev = {};
      for (const [id, draft] of Object.entries(prev)) {
        if (knownFieldIds.has(id)) {
          next[id] = draft;
        }
      }
      return next;
    });
  }, [equipmentSections]);

  const addEquipmentSection = () => {
    const sec: DynSection = {
      id: genId(),
      title: "",
      subtitle: "",
      fields: [],
      isCollapsed: false,
    };
    setEquipmentSections((prev) => [...prev, sec]);
    setEditingSectionHeader(sec.id);
    setHeaderErrorSectionId(null);
  };

  const toggleCollapseSection = (id: string) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, isCollapsed: !s.isCollapsed } : s,
      ),
    );

  const updateSection = (id: string, patch: Partial<DynSection>) =>
    setEquipmentSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );

  const deleteEquipmentSection = async (id: string) => {
    const section = equipmentSections.find((s) => s.id === id);
    if (section && onDeleteLayout && isBackendUuid(section.id)) {
      try {
        await onDeleteLayout(section.id);
        setEquipmentSections((prev) => prev.filter((s) => s.id !== id));
        toast.success("Layout section deleted");
      } catch {
        toast.error("Failed to delete layout section");
      }
      return;
    }

    setEquipmentSections((prev) => prev.filter((s) => s.id !== id));
  };

  const confirmSectionHeader = (section: DynSection) => {
    if (!section.title.trim()) {
      toast.error("Please enter a section title before saving");
      setHeaderErrorSectionId(section.id);
      return;
    }
    setHeaderErrorSectionId(null);
    setEditingSectionHeader(null);
  };

  const toggleSectionHeaderEdit = (section: DynSection) => {
    if (editingSectionHeader === section.id) {
      confirmSectionHeader(section);
      return;
    }
    setHeaderErrorSectionId(null);
    setEditingSectionHeader(section.id);
  };

  // Open edit mode: pre-populate draft with current field values.
  const openFieldEdit = (field: DynField) => {
    setDraftFieldMap((prev) => ({
      ...prev,
      [field.id]: { label: field.label, value: field.value },
    }));
    setEditingFieldMap((prev) => ({ ...prev, [field.id]: true }));
  };

  // Toggle: open → draft init; close (without confirm) → discard draft.
  const toggleFieldEdit = (field: DynField) => {
    if (editingFieldMap[field.id]) {
      // Discard draft and close
      setDraftFieldMap((prev) => { const n = { ...prev }; delete n[field.id]; return n; });
      setEditingFieldMap((prev) => ({ ...prev, [field.id]: false }));
    } else {
      openFieldEdit(field);
    }
  };

  // Write draft changes only to draftFieldMap (not live preview).
  const updateDraftField = (
    fieldId: string,
    key: "label" | "value",
    val: string,
  ) =>
    setDraftFieldMap((prev) => ({
      ...prev,
      [fieldId]: { ...prev[fieldId], [key]: val },
    }));

  // Commit draft → equipmentSections on tick, then close edit mode.
  const commitField = (sectionId: string, fieldId: string) => {
    const draft = draftFieldMap[fieldId];
    if (draft) {
      setEquipmentSections((prev) =>
        prev.map((s) =>
          s.id === sectionId
            ? {
                ...s,
                fields: s.fields.map((f) =>
                  f.id === fieldId
                    ? { ...f, label: draft.label, value: draft.value }
                    : f,
                ),
              }
            : s,
        ),
      );
    }
    setDraftFieldMap((prev) => { const n = { ...prev }; delete n[fieldId]; return n; });
    setEditingFieldMap((prev) => ({ ...prev, [fieldId]: false }));
  };

  const addFieldToSection = (sectionId: string) => {
    if (!newFieldLabel.trim()) return;
    const field: DynField = {
      id: genId(),
      label: newFieldLabel.trim(),
      value: newFieldValue.trim(),
    };
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId ? { ...s, fields: [...s.fields, field] } : s,
      ),
    );
    setNewFieldLabel("");
    setNewFieldValue("");
    setNewFieldSectionId(null);
  };

  const updateField = (
    sectionId: string,
    fieldId: string,
    key: "label" | "value",
    val: string,
  ) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              fields: s.fields.map((f) =>
                f.id === fieldId ? { ...f, [key]: val } : f,
              ),
            }
          : s,
      ),
    );

  const deleteField = (sectionId: string, fieldId: string) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) }
          : s,
      ),
    );

  return (
    <>
      {currentTab === "layout" && (
        <section id="section-layout">
          <div className="space-y-4">
            {/* Section Headline */}
            <div>
              <h3 className="text-[15px] font-semibold text-zinc-800">
                Layout & Equipment
              </h3>
              <p className="text-[12px] text-zinc-400 mt-0.5">
                Define the gear, setup, and technical specs for each area of your studio.
              </p>
              <div className="border-b border-zinc-200 mt-3" />
            </div>

            {/* Top toolbar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                {subType.length > 0 &&
                  subType.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 rounded-full bg-[#007FFF]/10 text-[#007FFF] text-[12px] font-medium px-3 py-1"
                    >
                      {s}
                    </span>
                  ))}
                {subType.length === 0 && (
                  <span className="text-[13px] text-zinc-400">
                    No services selected — add sections manually or select services above
                  </span>
                )}
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8 text-[12px] gap-1.5 shrink-0"
                onClick={addEquipmentSection}
              >
                <Plus className="h-3.5 w-3.5" /> Add Section
              </Button>
            </div>

            {/* Load defaults hint */}
            {subType.length > 0 && equipmentSections.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#007FFF]/30 bg-[#007FFF]/5 p-6 text-center">
                <LayoutDashboard className="h-8 w-8 text-[#007FFF]/40 mx-auto mb-2" />
                <p className="text-[13px] text-zinc-600">
                  Default templates are loading for your selected services.
                </p>
              </div>
            )}

            {/* Empty state when nothing */}
            {equipmentSections.length === 0 && subType.length === 0 && (
              <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-8 text-center">
                <LayoutDashboard className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
                <p className="text-[14px] font-medium text-zinc-500">
                  No equipment sections yet
                </p>
                <p className="text-[12px] text-zinc-400 mt-1">
                  Select services above to auto-fill, or click "Add Section" to
                  create your own.
                </p>
              </div>
            )}

            {/* Dynamic Section Cards */}
            {equipmentSections.map((section) => {
              const isHeaderEditing = editingSectionHeader === section.id;
              return (
                <div
                  key={section.id}
                  className="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-sm"
                >
                  {/* Section Header */}
                  <div className="flex items-center gap-3 px-4 py-3 bg-zinc-50/80 border-b border-zinc-100">
                    <button
                      type="button"
                      onClick={() => toggleCollapseSection(section.id)}
                      className="text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      {section.isCollapsed ? (
                        <ChevronRight className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                    {isHeaderEditing ? (
                      <div className="flex-1 space-y-1.5">
                        <Input
                          value={section.title}
                          onChange={(e) => {
                            updateSection(section.id, { title: e.target.value });
                            if (headerErrorSectionId === section.id) {
                              setHeaderErrorSectionId(null);
                            }
                          }}
                          placeholder="Section title"
                          className={cn(
                            "h-8 text-[13px] font-semibold focus-visible:ring-[#007FFF]",
                            headerErrorSectionId === section.id &&
                              "border-red-500 focus-visible:ring-red-500",
                          )}
                        />
                        <Input
                          value={section.subtitle}
                          onChange={(e) =>
                            updateSection(section.id, {
                              subtitle: e.target.value,
                            })
                          }
                          placeholder="Description (optional)"
                          className="h-7 text-[12px] text-zinc-500 focus-visible:ring-[#007FFF]"
                        />
                      </div>
                    ) : (
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-semibold text-zinc-800 truncate">
                          {section.title}
                        </p>
                        <p className="text-[12px] text-zinc-400 truncate">
                          {section.subtitle}
                        </p>
                      </div>
                    )}
                    <div className="flex items-center gap-1 shrink-0">
                      <Badge
                        variant="secondary"
                        className="text-[10px] px-2 py-0.5 bg-zinc-100 text-zinc-500 mr-1"
                      >
                        {section.fields.length} field
                        {section.fields.length !== 1 ? "s" : ""}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => toggleSectionHeaderEdit(section)}
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                          isHeaderEditing
                            ? "bg-[#007FFF] text-white"
                            : "hover:bg-zinc-200 text-zinc-400",
                        )}
                      >
                        {isHeaderEditing ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Pencil className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteEquipmentSection(section.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Section Body (collapsible) */}
                  {!section.isCollapsed && (
                    <div className="divide-y divide-zinc-100">
                      {/* Field Rows */}
                      {section.fields.map((field) => {
                        const isFieldEditing = !!editingFieldMap[field.id];
                        return (
                          <div
                            key={field.id}
                            className={cn("flex h-[46px] items-center gap-3 group pr-4 hover:bg-zinc-50/50 transition-colors", isFieldEditing ? "pl-2" : "pl-4")}
                          >
                            {isFieldEditing ? (
                              <>
                                <Input
                                  value={draftFieldMap[field.id]?.label ?? field.label}
                                  onChange={(e) =>
                                    updateDraftField(field.id, "label", e.target.value)
                                  }
                                  className="h-8 text-[14px] font-normal w-[160px] shrink-0 focus-visible:ring-[#007FFF]"
                                  placeholder="Label"
                                />
                                <Input
                                  value={draftFieldMap[field.id]?.value ?? field.value}
                                  onChange={(e) =>
                                    updateDraftField(field.id, "value", e.target.value)
                                  }
                                  className="h-8 text-[14px] font-medium flex-1 focus-visible:ring-[#007FFF]"
                                  placeholder="Enter"
                                />
                              </>
                            ) : (
                              <>
                                <span className="text-[14px] font-normal text-zinc-500 w-[160px] shrink-0">
                                  {field.label}
                                </span>
                                <span className="text-[14px] font-medium text-zinc-800 flex-1">
                                  {field.value || (
                                    <span className="text-zinc-300 italic">
                                      Empty
                                    </span>
                                  )}
                                </span>
                              </>
                            )}
                            <div className={cn("flex items-center gap-1 shrink-0 transition-opacity", isFieldEditing ? "opacity-100" : "opacity-0 group-hover:opacity-100")}>
                              <button
                                type="button"
                                onClick={() =>
                                  isFieldEditing
                                    ? commitField(section.id, field.id)
                                    : openFieldEdit(field)
                                }
                                className={cn(
                                  "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                                  isFieldEditing
                                    ? "bg-[#007FFF] text-white"
                                    : "hover:bg-zinc-200 text-zinc-400",
                                )}
                              >
                                {isFieldEditing ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Pencil className="h-3 w-3" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  deleteField(section.id, field.id)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {/* Empty fields state */}
                      {section.fields.length === 0 &&
                        newFieldSectionId !== section.id && (
                          <div className="px-4 py-5 text-center">
                            <p className="text-[12px] text-zinc-400">
                              No fields yet. Add your first field below.
                            </p>
                          </div>
                        )}

                      {/* Add new field inline form */}
                      {newFieldSectionId === section.id ? (
                        <div className="flex h-[46px] items-center gap-3 px-4 bg-white border-t border-zinc-100">
                          <Input
                            value={newFieldLabel}
                            onChange={(e) => setNewFieldLabel(e.target.value)}
                            placeholder="Field label (e.g. Microphones)"
                            className="h-8 text-[14px] font-normal w-[160px] shrink-0 focus-visible:ring-[#007FFF]"
                            autoFocus
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addFieldToSection(section.id);
                              }
                            }}
                          />
                          <Input
                            value={newFieldValue}
                            onChange={(e) => setNewFieldValue(e.target.value)}
                            placeholder="Value (e.g. Neumann U87, Sennheiser MKH 416)"
                            className="h-8 text-[14px] font-medium flex-1 focus-visible:ring-[#007FFF]"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addFieldToSection(section.id);
                              }
                            }}
                          />
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => addFieldToSection(section.id)}
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-[#007FFF] text-white transition-colors shrink-0"
                            >
                              <Check className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setNewFieldSectionId(null);
                                setNewFieldLabel("");
                                setNewFieldValue("");
                              }}
                              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-red-50 text-zinc-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="px-4 h-[46px] flex items-center border-t border-zinc-100">
                          <button
                            onClick={() => {
                              setNewFieldSectionId(section.id);
                              setNewFieldLabel("");
                              setNewFieldValue("");
                            }}
                            className="inline-flex items-center gap-1.5 text-[12px] text-[#007FFF] hover:text-[#0066CC] font-medium transition-colors"
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Field
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
};
