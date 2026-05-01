'use client';

import React from 'react';
import { IoLocation } from 'react-icons/io5';

type Location = { id: string; name: string };

export type AssignLocationModalProps = {
  open: boolean;
  onClose: () => void;
  locations: Location[];
  selectedLocation: string | null;
  onSelectLocation: (id: string | null) => void;
  locationSearch: string;
  onSearchChange: (value: string) => void;
  showAddInline: boolean;
  onToggleAddInline: (show: boolean) => void;
  newLocationName: string;
  onNewLocationNameChange: (value: string) => void;
  newLocationUrl: string;
  onNewLocationUrlChange: (value: string) => void;
  onCreateLocation: () => void;
  replaceExisting: boolean;
  onReplaceExistingChange: (value: boolean) => void;
  assigning: boolean;
  onApply: () => void;
};

const AVATAR_COLORS = ['bg-blue-500', 'bg-orange-400', 'bg-green-500', 'bg-purple-500', 'bg-pink-500'];

export default function AssignLocationModal({
  open,
  onClose,
  locations,
  selectedLocation,
  onSelectLocation,
  locationSearch,
  onSearchChange,
  showAddInline,
  onToggleAddInline,
  newLocationName,
  onNewLocationNameChange,
  newLocationUrl,
  onNewLocationUrlChange,
  onCreateLocation,
  replaceExisting,
  onReplaceExistingChange,
  assigning,
  onApply,
}: AssignLocationModalProps) {
  if (!open) return null;

  const filtered = locations.filter(l =>
    l.name.toLowerCase().includes(locationSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-[704px] mt-[126px] mr-4 p-8 shadow-xl">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
            <IoLocation className="text-blue-500 text-2xl" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-center text-gray-900 mb-5">Assign Locations</h3>

        <div className="relative mb-4">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-400"
            placeholder="Search location by name"
            value={locationSearch}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="max-h-52 overflow-y-auto mb-4 space-y-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
              <IoLocation className="text-4xl mb-2 opacity-30" />
              <span className="text-sm">No locations found</span>
            </div>
          ) : (
            filtered.map((loc, idx) => (
              <label key={loc.id} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-blue-600"
                  checked={selectedLocation === loc.id}
                  onChange={() => onSelectLocation(selectedLocation === loc.id ? null : loc.id)}
                />
                <div className={`w-8 h-8 rounded-full ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} text-white flex items-center justify-center text-xs font-semibold flex-shrink-0`}>
                  {loc.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="text-sm text-gray-800">{loc.name}</span>
              </label>
            ))
          )}
        </div>

        {!showAddInline ? (
          <button
            className="flex items-center gap-2 text-sm text-blue-600 hover:underline mb-4"
            onClick={() => onToggleAddInline(true)}
          >
            <span className="text-lg leading-none">+</span>
            <span>Add Google Map URL</span>
          </button>
        ) : (
          <div className="mb-4 space-y-2">
            <input
              className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-blue-400"
              placeholder="Location Name..."
              value={newLocationName}
              onChange={(e) => onNewLocationNameChange(e.target.value)}
              autoFocus
            />
            <input
              className="w-full border-b border-gray-300 py-1 text-sm outline-none focus:border-blue-400"
              placeholder="Add Google map URL here..."
              value={newLocationUrl}
              onChange={(e) => onNewLocationUrlChange(e.target.value)}
            />
            <div className="flex gap-2 pt-1">
              <button
                className="px-4 py-1.5 bg-blue-600 text-white text-sm rounded-lg disabled:opacity-50"
                disabled={!newLocationName.trim()}
                onClick={onCreateLocation}
              >Create</button>
              <button
                className="px-4 py-1.5 text-sm text-gray-500 hover:text-gray-700"
                onClick={() => { onToggleAddInline(false); onNewLocationNameChange(''); onNewLocationUrlChange(''); }}
              >Cancel</button>
            </div>
          </div>
        )}

        <label className="flex items-center gap-3 mb-6 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-blue-600"
            checked={replaceExisting}
            onChange={(e) => onReplaceExistingChange(e.target.checked)}
          />
          <span className="text-sm text-gray-700">Replace existing locations</span>
        </label>

        <button
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          disabled={!selectedLocation || assigning}
          onClick={onApply}
        >
          {assigning ? 'Applying...' : 'Apply'}
        </button>
      </div>
    </div>
  );
}
