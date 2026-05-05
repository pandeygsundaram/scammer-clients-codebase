'use client';

import React from 'react';
import { IoLocation } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';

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
      <div className="relative bg-white rounded-2xl w-full max-w-[704px] mx-2 sm:mx-4 mt-[126px] p-8 shadow-xl">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
            <IoLocation className="text-blue-500 text-2xl" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-center text-gray-900 mb-5">Assign Locations</h3>

        <div className="relative mb-4">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <Input
            className="pl-9"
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
                <Checkbox
                  checked={selectedLocation === loc.id}
                  onCheckedChange={() => onSelectLocation(selectedLocation === loc.id ? null : loc.id)}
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
          <Button
            variant="link"
            size="sm"
            className="mb-4 px-0"
            onClick={() => onToggleAddInline(true)}
          >
            + Add Google Map URL
          </Button>
        ) : (
          <div className="mb-4 space-y-2">
            <Input
              placeholder="Location Name..."
              value={newLocationName}
              onChange={(e) => onNewLocationNameChange(e.target.value)}
              autoFocus
            />
            <Input
              placeholder="Add Google map URL here..."
              value={newLocationUrl}
              onChange={(e) => onNewLocationUrlChange(e.target.value)}
            />
            <div className="flex gap-2 pt-1">
              <Button
                size="sm"
                variant="brand"
                disabled={!newLocationName.trim()}
                onClick={onCreateLocation}
              >
                Create
              </Button>
              <Button
                variant="cancel"
                size="sm"
                onClick={() => { onToggleAddInline(false); onNewLocationNameChange(''); onNewLocationUrlChange(''); }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <label className="flex items-center gap-3 mb-6 cursor-pointer">
          <Checkbox
            checked={replaceExisting}
            onCheckedChange={(checked) => onReplaceExistingChange(!!checked)}
          />
          <span className="text-sm text-gray-700">Replace existing locations</span>
        </label>

        <Button
          variant="brand" className="w-full"
          size="lg"
          disabled={!selectedLocation || assigning}
          onClick={onApply}
        >
          {assigning ? 'Applying...' : 'Apply'}
        </Button>
      </div>
    </div>
  );
}
