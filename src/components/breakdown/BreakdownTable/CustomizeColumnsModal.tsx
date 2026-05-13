'use client';

import React from 'react';
import { Settings, X } from 'lucide-react';

export type ColumnKey =
  | 'sceneSetting'
  | 'description'
  | 'castId'
  | 'shootLocation'
  | 'pageCount'
  | 'elements'
  | 'notes'
  | 'preview';

type ColumnDef = { key: ColumnKey; label: string };

const BASIC_COLUMNS: ColumnDef[] = [
  { key: 'sceneSetting', label: 'Scene Setting' },
  { key: 'description', label: 'Description' },
  { key: 'castId', label: 'Cast ID' },
  { key: 'shootLocation', label: 'Shoot Location' },
  { key: 'pageCount', label: 'Page Count' },
  { key: 'elements', label: 'Elements' },
  { key: 'notes', label: 'Notes' },
  { key: 'preview', label: 'Preview' },
];

const PRO_COLUMNS = ['Synopsis', 'Est. Time', 'Script Day', 'Prep Time', 'Shoot Time'];

type Props = {
  visibleColumns: Record<ColumnKey, boolean>;
  onChange: (key: ColumnKey, value: boolean) => void;
  onClose: () => void;
};

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
  <button
    role="switch"
    aria-checked={checked}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
      checked ? 'bg-blue-500' : 'bg-gray-300'
    }`}
  >
    <span
      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

const ProToggle = () => (
  <button
    role="switch"
    aria-checked={false}
    disabled
    className="relative inline-flex h-5 w-9 shrink-0 cursor-not-allowed rounded-full border-2 border-transparent bg-gray-200"
  >
    <span className="pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow translate-x-0" />
  </button>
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
        <div className="mb-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Basic</p>
          <div className="grid grid-cols-3 gap-x-6 gap-y-3">
            {/* Scene # always on */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-gray-700">Scene #</span>
              <Toggle checked onChange={() => {}} />
            </div>
            {BASIC_COLUMNS.map(col => (
              <div key={col.key} className="flex items-center justify-between gap-2">
                <span className="text-sm text-gray-700">{col.label}</span>
                <Toggle checked={visibleColumns[col.key]} onChange={() => onChange(col.key, !visibleColumns[col.key])} />
              </div>
            ))}
          </div>
        </div>

        {/* ADVANCED PRO */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Advanced</p>
            <span className="px-2 py-0.5 text-xs font-bold bg-pink-500 text-white rounded-full">PRO</span>
          </div>
          <div className="grid grid-cols-3 gap-x-6 gap-y-3">
            {PRO_COLUMNS.map(label => (
              <div key={label} className="flex items-center justify-between gap-2">
                <span className="text-sm text-gray-400">{label}</span>
                <ProToggle />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
