'use client';

import React from 'react';
import { Settings, X } from 'lucide-react';

export type ColumnKey =
  | 'intExt'
  | 'dayNight'
  | 'description'
  | 'castId'
  | 'shootLocation'
  | 'crewId'
  | 'rentalId'
  | 'notes'
  | 'preview';

type ColumnDef = { key: ColumnKey; label: string };

const BASIC_COLUMNS: ColumnDef[] = [
  { key: 'intExt', label: 'INT/EXT' },
  { key: 'dayNight', label: 'Day/Night' },
  { key: 'description', label: 'Description' },
  { key: 'castId', label: 'Cast ID' },
  { key: 'shootLocation', label: 'Location' },
  { key: 'crewId', label: 'Crew ID' },
  { key: 'rentalId', label: 'Rental ID' },
  { key: 'notes', label: 'Notes' },
  { key: 'preview', label: 'Preview' },
];


type Props = {
  visibleColumns: Record<ColumnKey, boolean>;
  onChange: (key: ColumnKey, value: boolean) => void;
  onClose: () => void;
};

// Presentational only - the whole row is the click target, so this renders a
// span rather than a nested button.
const Toggle = ({ checked, locked = false }: { checked: boolean; locked?: boolean }) => (
  <span
    className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
      checked ? 'bg-blue-500' : 'bg-gray-300'
    } ${locked ? 'opacity-60' : ''}`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </span>
);


export default function CustomizeColumnsModal({ visibleColumns, onChange, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[560px] max-w-full mx-4 p-8 relative"
        onMouseDown={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100 text-gray-400"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-3">
            <Settings className="w-7 h-7 text-blue-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Adjust Columns</h2>
          <p className="text-sm text-gray-500 mt-1">Show or hide the following columns</p>
        </div>

        {/* BASIC */}
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Basic</p>
          {/* Each cell is one click target so the switch can't be mistaken for
              the neighbouring label's. */}
          <div className="grid grid-cols-3 gap-x-4 gap-y-2">
            {/* Scene # always on */}
            <div
              className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 cursor-not-allowed"
              title="Scene # is always shown"
            >
              <span className="text-sm text-gray-400">Scene #</span>
              <Toggle checked locked />
            </div>
            {BASIC_COLUMNS.map(col => (
              <button
                key={col.key}
                type="button"
                role="switch"
                aria-checked={visibleColumns[col.key]}
                onClick={() => onChange(col.key, !visibleColumns[col.key])}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-left cursor-pointer transition-colors hover:bg-gray-50"
              >
                <span className="text-sm text-gray-700">{col.label}</span>
                <Toggle checked={visibleColumns[col.key]} />
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
