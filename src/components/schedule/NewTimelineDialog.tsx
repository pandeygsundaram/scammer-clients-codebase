"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Check, Circle, FileText, Shapes, X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, type: "scripted" | "blank", color: string) => void;
}

interface TimelineFormProps {
  name: string;
  type: "scripted" | "blank";
  selectedColor: string;
  colorOptions: string[];
  onNameChange: (v: string) => void;
  onTypeChange: (v: "scripted" | "blank") => void;
  onColorChange: (v: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-[0.2em] mb-2">{children}</p>;
}

function TimelineTypeCard({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 rounded-xl border px-3 flex items-center justify-between text-sm transition cursor-pointer ${
        active
          ? "border-[#3B82F6] bg-white text-[#1F2937]"
          : "border-gray-200 bg-[#FCFCFD] text-gray-600 hover:border-gray-300"
      }`}
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
      </span>
      {active ? (
        <span className="w-4 h-4 rounded-full bg-[#2563EB] flex items-center justify-center">
          <Check className="w-3 h-3 text-white" strokeWidth={3} />
        </span>
      ) : (
        <Circle className="w-3.5 h-3.5 text-gray-300" />
      )}
    </button>
  );
}

function NewTimelineForm({
  name,
  type,
  selectedColor,
  colorOptions,
  onNameChange,
  onTypeChange,
  onColorChange,
  onCancel,
  onSubmit,
}: TimelineFormProps) {
  return (
    <>
      <div className="flex items-start justify-between mb-5">
        <div className="flex items-center gap-2">
          <Shapes className="w-4 h-4 text-gray-700" />
          <DialogTitle className="text-lg font-semibold text-gray-900">Create the Timeline</DialogTitle>
        </div>
        <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 transition cursor-pointer" type="button" aria-label="Close">
          <X className="w-4 h-4" />
        </button>
      </div>

      <SectionLabel>Element Name</SectionLabel>
      <input
        type="text"
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSubmit()}
        placeholder="e.g., Props, Cast, Extras"
        className="w-full border-b border-gray-200 pb-2 text-sm text-gray-800 placeholder:text-gray-300 outline-none focus:border-gray-300 transition mb-5"
      />

      <SectionLabel>Calendar Type</SectionLabel>
      <div className="grid grid-cols-2 gap-2 mb-5">
        <TimelineTypeCard
          active={type === "blank"}
          icon={<FileText className="w-4 h-4 text-gray-400" />}
          label="Blank Calendar"
          onClick={() => onTypeChange("blank")}
        />
        <TimelineTypeCard
          active={type === "scripted"}
          icon={<FileText className="w-4 h-4 text-[#2563EB]" />}
          label="Scripted Calendar"
          onClick={() => onTypeChange("scripted")}
        />
      </div>

      <SectionLabel>Color Palette</SectionLabel>
      <div className="flex items-center gap-3 mb-6">
        {colorOptions.map((color) => {
          const isSelected = selectedColor === color;
          return (
            <button
              key={color}
              type="button"
              onClick={() => onColorChange(color)}
              className={`w-6 h-6 rounded-full transition flex items-center justify-center ${
                isSelected ? "ring-2 ring-[#3B82F6] ring-offset-2" : ""
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
            />
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 rounded-lg border border-gray-200 bg-[#F8FAFC] text-sm font-semibold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!name.trim()}
          className="h-10 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-gray-200 text-white text-sm font-semibold transition cursor-pointer"
        >
          Save Element
        </button>
      </div>
    </>
  );
}

export default function NewTimelineDialog({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"scripted" | "blank">("scripted");
  const colorOptions = ["#EF4444", "#F97316", "#EAB308", "#22C55E", "#14B8A6", "#3B82F6", "#6366F1", "#A855F7", "#EC4899", "#64748B"];
  const [selectedColor, setSelectedColor] = useState(colorOptions[5]);

  function handleCreate() {
    if (!name.trim()) return;
    onCreate(name.trim(), type, selectedColor);
    setName("");
    setType("scripted");
    setSelectedColor(colorOptions[5]);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md p-5 rounded-2xl border border-gray-200 shadow-[0_24px_60px_rgba(15,23,42,0.22)] [&>button]:hidden">
        <NewTimelineForm
          name={name}
          type={type}
          selectedColor={selectedColor}
          colorOptions={colorOptions}
          onNameChange={setName}
          onTypeChange={setType}
          onColorChange={setSelectedColor}
          onCancel={onClose}
          onSubmit={handleCreate}
        />
      </DialogContent>
    </Dialog>
  );
}
