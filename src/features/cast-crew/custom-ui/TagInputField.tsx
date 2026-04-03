"use client";

import { useState } from "react";

export function TagInputField({
  label,
  values,
  onAdd,
  onRemove,
  placeholder,
}: {
  label: string;
  values: string[];
  onAdd: (v: string) => void;
  onRemove: (v: string) => void;
  placeholder: string;
}) {
  const [input, setInput] = useState("");

  return (
    <div className="space-y-2">
      <label className="text-sm font-normal text-zinc-700">{label}</label>

      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span
            key={v}
            className="px-3 space-x-3 py-1 bg-white border rounded-xl"
          >
            {v}
            <button onClick={() => onRemove(v)}>✕</button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 h-10 border rounded-xl px-3"
        />
        <button
          onClick={() => {
            onAdd(input);
            setInput("");
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}
