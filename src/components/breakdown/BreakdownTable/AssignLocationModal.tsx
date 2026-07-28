'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, Trash2, Plus, X, MapPin, Map, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { LOCATION_ICONS, LocationIcon } from './locationIcons';

type Location = {
  id: string;
  name: string;
  set_name?: string | null;
  city?: string | null;
  state?: string | null;
  address?: string | null;
  pincode?: string | null;
  google_map_url?: string | null;
  icon?: string | null;
};

export type AssignLocationModalProps = {
  open: boolean;
  onClose: () => void;
  locations: Location[];
  selectedLocations: string[];
  onToggleLocation: (id: string) => void;
  locationSearch: string;
  onSearchChange: (value: string) => void;
  showAddInline: boolean;
  onToggleAddInline: (show: boolean) => void;
  newLocationName: string;
  onNewLocationNameChange: (value: string) => void;
  newLocationUrl: string;
  onNewLocationUrlChange: (value: string) => void;
  onCreateLocation: (opts: { name: string; set_name?: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }) => void;
  onUpdateLocation: (id: string, opts: { name: string; set_name?: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }) => void | Promise<void>;
  onDeleteLocation: (id: string) => void | Promise<void>;
  replaceExisting: boolean;
  onReplaceExistingChange: (value: boolean) => void;
  assigning: boolean;
  savingLocationId?: string | null;
  deletingLocationId?: string | null;
  onApply: () => void;
};

export default function AssignLocationModal({
  open,
  onClose,
  locations,
  selectedLocations,
  onToggleLocation,
  locationSearch,
  onSearchChange,
  showAddInline,
  onToggleAddInline,
  newLocationName,
  onNewLocationNameChange,
  newLocationUrl,
  onNewLocationUrlChange,
  onCreateLocation,
  onUpdateLocation,
  onDeleteLocation,
  replaceExisting,
  onReplaceExistingChange,
  assigning,
  savingLocationId,
  deletingLocationId,
  onApply,
}: AssignLocationModalProps) {
  const [newLocSetName, setNewLocSetName] = useState('');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocCity, setNewLocCity] = useState('');
  const [newLocState, setNewLocState] = useState('');
  const [newLocPincode, setNewLocPincode] = useState('');
  const [newLocIcon, setNewLocIcon] = useState('');
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editSetName, setEditSetName] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editPincode, setEditPincode] = useState('');
  const [editUrl, setEditUrl] = useState('');
  const [editIcon, setEditIcon] = useState('');

  const filtered = locations.filter(l =>
    l.name.toLowerCase().includes(locationSearch.toLowerCase())
  );

  useEffect(() => {
    if (!open) {
      setEditingLocationId(null);
    }
  }, [open]);

  const handleCreate = () => {
    if (!newLocationName.trim()) return;
    onCreateLocation({
      name: newLocationName,
      set_name: newLocSetName || undefined,
      address: newLocAddress || undefined,
      city: newLocCity || undefined,
      state: newLocState || undefined,
      pincode: newLocPincode || undefined,
      google_map_url: newLocationUrl || undefined,
      icon: newLocIcon || undefined,
    });
    setNewLocSetName(''); setNewLocAddress(''); setNewLocCity(''); setNewLocState(''); setNewLocPincode(''); setNewLocIcon('');
    onToggleAddInline(false);
  };

  const beginEdit = (location: Location) => {
    setEditingLocationId(location.id);
    setEditName(location.name ?? '');
    setEditSetName(location.set_name ?? '');
    setEditAddress(location.address ?? '');
    setEditCity(location.city ?? '');
    setEditState(location.state ?? '');
    setEditPincode(location.pincode ?? '');
    setEditUrl(location.google_map_url ?? '');
    setEditIcon(location.icon ?? '');
  };

  const resetEdit = () => {
    setEditingLocationId(null);
    setEditName('');
    setEditSetName('');
    setEditAddress('');
    setEditCity('');
    setEditState('');
    setEditPincode('');
    setEditUrl('');
    setEditIcon('');
  };

  const handleSaveEdit = async () => {
    if (!editingLocationId || !editName.trim()) return;
    try {
      await onUpdateLocation(editingLocationId, {
        name: editName.trim(),
        set_name: editSetName || undefined,
        address: editAddress || undefined,
        city: editCity || undefined,
        state: editState || undefined,
        pincode: editPincode || undefined,
        google_map_url: editUrl || undefined,
        icon: editIcon || undefined,
      });
    } finally {
      resetEdit();
    }
  };

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);


  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="relative bg-white rounded-2xl w-[480px] max-w-[calc(100vw-2rem)] mx-4 flex flex-col shadow-2xl max-h-[90vh]"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-6 shrink-0">
          <button onClick={onClose} className="absolute top-5 right-5 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-blue-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Assign Locations</h3>
          </div>

          {/* Search field — triggers popup dropdown */}
          <div ref={searchRef} className="relative">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Search Location</label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Assign Location..."
                  value={locationSearch}
                  onChange={e => { onSearchChange(e.target.value); setDropdownOpen(true); }}
                  onFocus={() => setDropdownOpen(true)}
                  className="w-full border-b border-blue-400 py-2 pr-8 text-sm outline-none placeholder:text-gray-300 bg-transparent"
                />
                <MapPin className="absolute right-0 top-2 w-4 h-4 text-blue-400" />
              </div>
              {/* Close mark sits on the right corner of the search bar */}
              <button
                type="button"
                onClick={() => { setDropdownOpen(false); onSearchChange(''); }}
                className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
                <span className="text-sm font-semibold">Close</span>
              </button>
            </div>

            {/* Dropdown popup */}
            {dropdownOpen && (
              <div className="absolute left-0 top-full mt-2 z-50 w-full bg-white border border-gray-200 rounded-2xl shadow-xl overflow-hidden">
                <div className="max-h-[260px] overflow-y-auto py-1">
                  {filtered.length === 0 ? (
                    <div className="flex flex-col items-center py-8 text-gray-400">
                      <MapPin className="w-6 h-6 mb-1.5 opacity-30" />
                      <span className="text-sm">No locations found</span>
                    </div>
                  ) : (
                    filtered.map(loc => {
                      const isSelected = selectedLocations.includes(loc.id);
                      const subtitle = [loc.city, loc.state].filter(Boolean).join(', ');
                      return (
                        <div
                          key={loc.id}
                          onClick={() => { const selecting = !selectedLocations.includes(loc.id); onToggleLocation(loc.id); if (selecting) onSearchChange(''); }}
                          className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-gray-50 ${isSelected ? 'bg-blue-50/50' : ''}`}
                        >
                          <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                            <LocationIcon icon={loc.icon} className="w-3.5 h-3.5 text-gray-500" />
                          </div>
                          <div className="flex-1 min-w-0">
                            {loc.set_name && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm font-bold text-gray-900 truncate">{loc.set_name}</span>
                                <span className="text-[9px] font-bold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 uppercase tracking-wide shrink-0">Set Name</span>
                              </div>
                            )}
                            <p className="text-sm text-gray-700 truncate">{loc.name}</p>
                            {subtitle && <p className="text-[11px] text-gray-400 truncate mt-0.5">{subtitle}</p>}
                          </div>
                          {isSelected
                            ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                            : <Circle className="w-5 h-5 text-gray-200 shrink-0" />
                          }
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add new location — inside dropdown */}
                {!showAddInline && (
                  <div className="border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => { onToggleAddInline(true); setDropdownOpen(false); }}
                      className="flex items-center gap-2 w-full px-4 py-3 text-sm text-blue-500 font-semibold hover:bg-blue-50 transition-colors"
                    >
                      <div className="w-5 h-5 rounded-full border-2 border-blue-400 flex items-center justify-center shrink-0">
                        <Plus className="w-3 h-3" />
                      </div>
                      ADD NEW LOCATION
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Body — shows all selected locations */}
        <div className="px-8 pb-4 overflow-y-auto flex-1">
          {!showAddInline && selectedLocations.length > 0 && (
            <div className="space-y-2">
              {locations.filter(l => selectedLocations.includes(l.id)).map(loc => (
                <div key={loc.id}>
                  <div className="group flex items-start gap-3 px-3 py-3 rounded-xl bg-gray-50 border border-gray-100">
                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                      <LocationIcon icon={loc.icon} className="w-4 h-4 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      {loc.set_name && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-bold text-gray-900 truncate">{loc.set_name}</span>
                          <span className="text-[9px] font-bold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 uppercase tracking-wide shrink-0">Set Name</span>
                        </div>
                      )}
                      <p className="text-sm text-gray-700 truncate">{loc.name}</p>
                      {[loc.city, loc.state].filter(Boolean).length > 0 && (
                        <p className="text-[11px] text-gray-400 truncate mt-0.5">
                          {[loc.city, loc.state].filter(Boolean).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5">Selected</span>
                        <button
                          type="button"
                          onClick={() => { if (editingLocationId === loc.id) resetEdit(); onToggleLocation(loc.id); }}
                          title="Unselect"
                          className="p-0.5 rounded-full text-blue-500 hover:bg-blue-50 transition-colors"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                      </div>
                      {/* Edit / delete reveal on hover */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => beginEdit(loc)}
                          title="Edit location"
                          className="p-1 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => { if (editingLocationId === loc.id) resetEdit(); onDeleteLocation(loc.id); }}
                          disabled={deletingLocationId === loc.id}
                          title="Delete location"
                          className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Edit inline — same layout as Add New Location, prefilled */}
                  {editingLocationId === loc.id && (
                    <div className="mt-1 bg-gray-50 border border-gray-200 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-xs font-bold text-gray-900 uppercase tracking-wide">{loc.name}</p>
                        <button type="button" onClick={resetEdit} className="p-1 rounded hover:bg-gray-100 text-gray-400">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Location Name</label>
                          <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="e.g., Studio B" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Set Name <span className="normal-case font-normal text-gray-400">(optional)</span></label>
                          <input value={editSetName} onChange={e => setEditSetName(e.target.value)} placeholder="Assign Set, Studios name..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Address Line</label>
                          <input value={editAddress} onChange={e => setEditAddress(e.target.value)} placeholder="Address..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">City</label>
                            <input value={editCity} onChange={e => setEditCity(e.target.value)} placeholder="City" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">State</label>
                            <input value={editState} onChange={e => setEditState(e.target.value)} placeholder="State" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Pincode</label>
                            <input value={editPincode} onChange={e => setEditPincode(e.target.value)} placeholder="Pincode" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Map Link</label>
                          <input value={editUrl} onChange={e => setEditUrl(e.target.value)} placeholder="https://maps.google.com/..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Icon</label>
                          <div className="grid grid-cols-10 gap-1">
                            {LOCATION_ICONS.map(({ key, icon }) => (
                              <button key={key} type="button" onClick={() => setEditIcon(key)}
                                className={`w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors ${editIcon === key ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400' : 'text-gray-500 hover:bg-gray-100'}`}>
                                {icon}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button type="button" onClick={resetEdit} className="flex-1 py-2.5 border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
                        <button type="button" onClick={handleSaveEdit} disabled={!editName.trim() || savingLocationId === loc.id} className="flex-1 py-2.5 bg-blue-500 text-white rounded-full text-sm font-semibold hover:bg-blue-600 disabled:opacity-50">
                          {savingLocationId === loc.id ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add New Location form */}
          {showAddInline && (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-bold text-gray-900 uppercase tracking-wide">Add New Location</p>
                <button type="button" onClick={() => onToggleAddInline(false)} className="p-1 rounded hover:bg-gray-100 text-gray-400">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Location Name</label>
                  <div className="relative">
                    <input value={newLocationName} onChange={e => onNewLocationNameChange(e.target.value)} placeholder="e.g., Studio B" className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300 bg-transparent" />
                    <MapPin className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Set Name <span className="normal-case font-normal text-gray-400">(optional)</span></label>
                  <input value={newLocSetName} onChange={e => setNewLocSetName(e.target.value)} placeholder="Assign Set, Studios name..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Address Line</label>
                  <div className="relative">
                    <input value={newLocAddress} onChange={e => setNewLocAddress(e.target.value)} placeholder="Address..." className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300 bg-transparent" />
                    <Map className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">City</label>
                    <input value={newLocCity} onChange={e => setNewLocCity(e.target.value)} placeholder="City" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">State</label>
                    <input value={newLocState} onChange={e => setNewLocState(e.target.value)} placeholder="State" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Pincode</label>
                    <input value={newLocPincode} onChange={e => setNewLocPincode(e.target.value)} placeholder="Pincode" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Map Link</label>
                  <input value={newLocationUrl} onChange={e => onNewLocationUrlChange(e.target.value)} placeholder="https://maps.google.com/..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Icon</label>
                  <div className="grid grid-cols-10 gap-1">
                    {LOCATION_ICONS.map(({ key, icon }) => (
                      <button key={key} type="button" onClick={() => setNewLocIcon(key)}
                        className={`w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors ${newLocIcon === key ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400' : 'text-gray-500 hover:bg-gray-100'}`}>
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button type="button" onClick={() => { onToggleAddInline(false); onNewLocationNameChange(''); onNewLocationUrlChange(''); }}
                  className="flex-1 py-2.5 border border-gray-200 rounded-full text-sm font-semibold text-gray-600 hover:bg-gray-50">Cancel</button>
                <button type="button" onClick={handleCreate} disabled={!newLocationName.trim()}
                  className="flex-1 py-2.5 bg-blue-500 text-white rounded-full text-sm font-semibold hover:bg-blue-600 disabled:opacity-50">Save Location</button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-gray-100 shrink-0">
          <label className="flex items-center gap-3 mb-4 cursor-pointer">
            <Checkbox
              checked={replaceExisting}
              onCheckedChange={checked => onReplaceExistingChange(!!checked)}
              className="data-[state=checked]:bg-[#45464D] data-[state=checked]:border-[#45464D]"
            />
            <span className="text-sm text-gray-600">Replace existing locations</span>
          </label>
          <div className="flex gap-3">
            <button type="button" onClick={onClose}
              className="flex-1 py-3 border border-gray-200 rounded-full text-sm font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <Button variant="brand" className="flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-full bg-blue-500 hover:bg-blue-600" disabled={selectedLocations.length === 0 || assigning} onClick={onApply}>
              {assigning ? 'Applying...' : 'Save Location'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
