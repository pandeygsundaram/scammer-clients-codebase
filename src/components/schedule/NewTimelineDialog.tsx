"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, type: "scripted" | "blank") => void;
}

export default function NewTimelineDialog({ open, onClose, onCreate }: Props) {
  const [name, setName] = useState("");
  const [type, setType] = useState<"scripted" | "blank">("scripted");

  function handleCreate() {
    if (!name.trim()) return;
    onCreate(name.trim(), type);
    setName("");
    setType("scripted");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm p-8 rounded-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-6 bg-blue-500 rounded-full" />
          <DialogTitle className="text-lg font-semibold text-gray-900">New Timeline Name</DialogTitle>
        </div>

        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          placeholder="Give a nice name to your Calendar"
          className="w-full px-4 py-3 border border-orange-300 rounded-xl text-sm outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400 transition placeholder:text-gray-300 mb-5"
        />

        <div className="flex items-center gap-6 mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <div
              onClick={() => setType("blank")}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer transition ${type === "blank" ? "border-blue-500" : "border-gray-300"}`}
            >
              {type === "blank" && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
            </div>
            <span className="text-sm font-medium text-gray-700">Blank Calendar</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <div
              onClick={() => setType("scripted")}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center cursor-pointer transition ${type === "scripted" ? "border-blue-500" : "border-gray-300"}`}
            >
              {type === "scripted" && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
            </div>
            <span className="text-sm font-medium text-gray-700">Scripted Calendar</span>
          </label>
        </div>

        <button
          onClick={handleCreate}
          disabled={!name.trim()}
          className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-200 text-white font-semibold py-3 rounded-xl transition cursor-pointer"
        >
          Create Calendar
        </button>
      </DialogContent>
    </Dialog>
  );
}
