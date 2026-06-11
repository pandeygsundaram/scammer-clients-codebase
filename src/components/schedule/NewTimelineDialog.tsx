"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Check, FileText, Shapes, X } from "lucide-react";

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
  return <p className="h-[17px] text-[11px] font-semibold text-slate-700 uppercase tracking-[1.65px] leading-4">{children}</p>;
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
      className={`h-[60px] rounded-xl border px-4 flex items-center justify-between text-base font-medium transition cursor-pointer ${
        active
          ? "border-2 border-[#2563EB] bg-blue-50/30 text-gray-900"
          : "border-gray-200 bg-[#FCFCFD] text-gray-600 hover:border-gray-300"
      }`}
    >
      <span className="flex h-6 items-center gap-3">
        {icon}
        {label}
      </span>
      {active ? (
        <span className="w-5 h-5 rounded-full bg-[#2563EB] flex items-center justify-center">
          <Check className="w-[11px] h-2 text-white" strokeWidth={3} />
        </span>
      ) : (
        <span className="w-5 h-5 rounded-full border-2 border-gray-200" />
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
    <div className="flex h-[512px] w-[540px] flex-col items-start gap-[24px] px-[32px] pb-[48px] pt-[32px]">
      <button
        onClick={onCancel}
        className="absolute right-6 top-6 flex h-[11.67px] w-[11.67px] items-center justify-center text-gray-400 hover:text-gray-600 transition cursor-pointer"
        type="button"
        aria-label="Close"
      >
        <X className="h-[11.67px] w-[11.67px]" />
      </button>

      <div className="flex h-[32px] w-[476px] items-center gap-[14px]">
        <Shapes className="w-[19px] h-5 text-gray-900" />
        <div className="h-8 w-[209.58px]">
          <DialogTitle className="text-2xl font-bold leading-8 tracking-[-0.6px] text-gray-900">
            Create Timeline
          </DialogTitle>
        </div>
      </div>

      <div className="flex h-[376px] w-[476px] flex-col items-start gap-[24px]">
        <div className="flex h-[76px] w-full flex-col items-end gap-2">
          <div className="h-[17px] w-[474px]">
            <SectionLabel>Timeline Name</SectionLabel>
          </div>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onSubmit()}
            placeholder="e.g., Props, Cast, Extras"
            className="h-[51px] w-full border-b border-gray-200 bg-transparent px-0.5 py-[13px] text-lg leading-[22px] text-gray-800 placeholder:text-gray-300 outline-none focus:border-gray-300 transition"
          />
        </div>

        <div className="flex h-[93px] w-full flex-col items-end gap-4">
          <div className="h-[17px] w-[474px]">
            <SectionLabel>Calendar Type</SectionLabel>
          </div>
          <div className="grid h-[60px] w-full grid-cols-[216px_230px] gap-[30px]">
            <TimelineTypeCard
              active={type === "blank"}
              icon={<FileText className="w-[18px] h-5 text-gray-400" />}
              label="Blank Calendar"
              onClick={() => onTypeChange("blank")}
            />
            <TimelineTypeCard
              active={type === "scripted"}
              icon={<FileText className="w-4 h-5 text-[#2563EB]" />}
              label="Scripted Calendar"
              onClick={() => onTypeChange("scripted")}
            />
          </div>
        </div>

        <div className="flex h-[65px] w-full flex-col items-end gap-4">
          <div className="h-[17px] w-[474px]">
            <SectionLabel>Color Palette</SectionLabel>
          </div>
          <div className="flex h-8 w-full items-center justify-between">
            {colorOptions.map((color) => {
              const isSelected = selectedColor === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onColorChange(color)}
                  className={`w-8 h-8 rounded-full shadow-sm transition flex items-center justify-center ${
                    isSelected ? "ring-4 ring-[#2563EB] ring-offset-2" : ""
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex h-[70px] w-full items-start justify-center gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="h-[54px] w-44 rounded-xl border border-gray-200 bg-white text-base font-semibold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={!name.trim()}
            className="h-[54px] w-[284px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-gray-200 text-white text-base font-semibold shadow-[0_4px_6px_-1px_rgba(59,130,246,0.1),0_2px_4px_-2px_rgba(59,130,246,0.1)] transition cursor-pointer"
          >
            Save Timeline
          </button>
        </div>
      </div>
    </div>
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
      <DialogContent className="!h-[512px] !w-[540px] !max-w-[540px] gap-0 rounded-[16px] border-0 bg-white p-0 shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] [&>button]:hidden">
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
