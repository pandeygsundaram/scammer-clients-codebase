'use client';

import React, { useEffect, useState } from 'react';
import { Search, Building2, CheckCircle2, Circle, Trash2, Plus, X, MapPin, Map, Pencil, Save } from 'lucide-react';
import { Film, Home, Wrench, Waves, Mountain, TreePine, Sun, Car, Building, Store, LayoutGrid, ShoppingBag, Factory, DoorOpen, Tent, Landmark, Hotel, Warehouse, Clapperboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

type Location = {
  id: string;
  name: string;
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
  onCreateLocation: (opts: { name: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }) => void;
  onUpdateLocation: (id: string, opts: { name: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }) => void | Promise<void>;
  onDeleteLocation: (id: string) => void | Promise<void>;
  replaceExisting: boolean;
  onReplaceExistingChange: (value: boolean) => void;
  assigning: boolean;
  savingLocationId?: string | null;
  deletingLocationId?: string | null;
  onApply: () => void;
};

const LOCATION_ICONS: Array<{ key: string; icon: React.ReactNode }> = [
  { key: 'film',      icon: <Film /> },
  { key: 'building2', icon: <Building2 /> },
  { key: 'home',      icon: <Home /> },
  { key: 'wrench',    icon: <Wrench /> },
  { key: 'waves',     icon: <Waves /> },
  { key: 'mountain',  icon: <Mountain /> },
  { key: 'tree',      icon: <TreePine /> },
  { key: 'sun',       icon: <Sun /> },
  { key: 'car',       icon: <Car /> },
  { key: 'building',  icon: <Building /> },
  { key: 'store',     icon: <Store /> },
  { key: 'grid',      icon: <LayoutGrid /> },
  { key: 'shopping',  icon: <ShoppingBag /> },
  { key: 'factory',   icon: <Factory /> },
  { key: 'door',      icon: <DoorOpen /> },
  { key: 'tent',      icon: <Tent /> },
  { key: 'landmark',  icon: <Landmark /> },
  { key: 'hotel',     icon: <Hotel /> },
  { key: 'warehouse', icon: <Warehouse /> },
  { key: 'clapper',   icon: <Clapperboard /> },
];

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
  onUpdateLocation,
  onDeleteLocation,
  replaceExisting,
  onReplaceExistingChange,
  assigning,
  savingLocationId,
  deletingLocationId,
  onApply,
}: AssignLocationModalProps) {
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocCity, setNewLocCity] = useState('');
  const [newLocState, setNewLocState] = useState('');
  const [newLocPincode, setNewLocPincode] = useState('');
  const [newLocIcon, setNewLocIcon] = useState('');
  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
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
      address: newLocAddress || undefined,
      city: newLocCity || undefined,
      state: newLocState || undefined,
      pincode: newLocPincode || undefined,
      google_map_url: newLocationUrl || undefined,
      icon: newLocIcon || undefined,
    });
    setNewLocAddress(''); setNewLocCity(''); setNewLocState(''); setNewLocPincode(''); setNewLocIcon('');
    onToggleAddInline(false);
  };

  const beginEdit = (location: Location) => {
    setEditingLocationId(location.id);
    setEditName(location.name ?? '');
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
    setEditAddress('');
    setEditCity('');
    setEditState('');
    setEditPincode('');
    setEditUrl('');
    setEditIcon('');
  };

  const handleSaveEdit = async () => {
    if (!editingLocationId || !editName.trim()) return;
    await onUpdateLocation(editingLocationId, {
      name: editName.trim(),
      address: editAddress || undefined,
      city: editCity || undefined,
      state: editState || undefined,
      pincode: editPincode || undefined,
      google_map_url: editUrl || undefined,
      icon: editIcon || undefined,
    });
    resetEdit();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end" onMouseDown={onClose}>
      <div
        className="relative bg-white rounded-2xl w-full max-w-[560px] mx-2 sm:mx-4 mt-[126px] shadow-2xl border border-gray-100 max-h-[80vh] overflow-y-auto scroll-smooth"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white rounded-t-2xl px-6 pt-6 pb-4 border-b border-gray-100 z-10">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <h3 className="text-lg font-bold text-center text-gray-900 mb-4">Assign Locations</h3>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search locations..."
              value={locationSearch}
              onChange={e => onSearchChange(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-blue-300"
            />
          </div>
        </div>

        {/* Location list */}
        <div className="px-4 pt-3 space-y-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <MapPin className="w-8 h-8 mb-2 opacity-30" />
              <span className="text-sm">No locations found</span>
            </div>
          ) : (
            filtered.map(loc => {
              const isSelected = selectedLocation === loc.id;
              const subtitle = [loc.city, loc.state].filter(Boolean).join(', ');
              const isEditing = editingLocationId === loc.id;
              return (
                <div
                  key={loc.id}
                  onClick={() => onSelectLocation(isSelected ? null : loc.id)}
                  className={`flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-colors ${isSelected ? 'bg-gray-50 border border-gray-200' : 'hover:bg-gray-50'}`}
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4 text-gray-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="space-y-2" onClick={e => e.stopPropagation()}>
                        <input
                          value={editName}
                          onChange={e => setEditName(e.target.value)}
                          placeholder="Location name"
                          className="w-full border-b border-gray-200 py-1 text-sm font-bold uppercase text-gray-900 outline-none bg-transparent"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input value={editCity} onChange={e => setEditCity(e.target.value)} placeholder="City" className="w-full border-b border-gray-200 py-1 text-xs outline-none bg-transparent" />
                          <input value={editState} onChange={e => setEditState(e.target.value)} placeholder="State" className="w-full border-b border-gray-200 py-1 text-xs outline-none bg-transparent" />
                        </div>
                        <input value={editAddress} onChange={e => setEditAddress(e.target.value)} placeholder="Address" className="w-full border-b border-gray-200 py-1 text-xs outline-none bg-transparent" />
                        <div className="grid grid-cols-2 gap-2">
                          <input value={editPincode} onChange={e => setEditPincode(e.target.value)} placeholder="Pincode" className="w-full border-b border-gray-200 py-1 text-xs outline-none bg-transparent" />
                          <input value={editUrl} onChange={e => setEditUrl(e.target.value)} placeholder="Map link" className="w-full border-b border-gray-200 py-1 text-xs outline-none bg-transparent" />
                        </div>
                        <div className="grid grid-cols-8 gap-1 pt-1">
                          {LOCATION_ICONS.map(({ key, icon }) => (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setEditIcon(key)}
                              className={`flex h-7 w-7 items-center justify-center rounded-md ${editIcon === key ? 'bg-blue-100 text-blue-600 ring-1 ring-blue-400' : 'text-gray-500 hover:bg-gray-100'}`}
                            >
                              {icon}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-bold text-gray-900 uppercase truncate leading-tight">{loc.name}</p>
                        {subtitle && <p className="text-[10px] text-gray-400 uppercase tracking-wide mt-0.5">{subtitle}</p>}
                      </>
                    )}
                  </div>
                  {isEditing ? (
                    <div className="flex items-start gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        disabled={!editName.trim() || savingLocationId === loc.id}
                        className="p-1 rounded-lg text-blue-500 hover:bg-blue-50 disabled:opacity-50"
                      >
                        <Save className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={resetEdit}
                        className="p-1 rounded-lg text-gray-400 hover:bg-gray-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      {isSelected && (
                        <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full shrink-0">SELECTED</span>
                      )}
                      {isSelected
                        ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                        : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                      }
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); beginEdit(loc); }}
                        className="p-1 rounded-lg transition-colors shrink-0 text-gray-300 hover:bg-blue-50 hover:text-blue-500"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={async e => {
                          e.stopPropagation();
                          await onDeleteLocation(loc.id);
                        }}
                        disabled={deletingLocationId === loc.id}
                        className={`p-1 rounded-lg transition-colors shrink-0 ${isSelected ? 'text-red-400 hover:bg-red-50' : 'text-gray-300 hover:bg-red-50 hover:text-red-400'} disabled:opacity-50`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Add New Location toggle */}
        {!showAddInline && (
          <button
            type="button"
            onClick={() => onToggleAddInline(true)}
            className="w-full flex items-center gap-2 px-7 py-3 text-sm text-blue-500 font-semibold hover:bg-blue-50 border-t border-gray-100 mt-2"
          >
            <div className="w-5 h-5 rounded-full border-2 border-blue-400 flex items-center justify-center shrink-0">
              <Plus className="w-3 h-3" />
            </div>
            ADD NEW LOCATION
          </button>
        )}

        {/* Add New Location form — inline */}
        {showAddInline && (
          <div className="mx-4 mt-3 mb-3 bg-gray-50 border border-gray-200 rounded-2xl p-4">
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
              {/* Icon picker */}
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Location Type Icon</label>
                <div className="grid grid-cols-10 gap-1">
                  {LOCATION_ICONS.map(({ key, icon }) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNewLocIcon(key)}
                      className={`w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors ${newLocIcon === key ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400' : 'text-gray-500 hover:bg-gray-100'}`}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Address Line</label>
                <div className="relative">
                  <input value={newLocAddress} onChange={e => setNewLocAddress(e.target.value)} placeholder="Building name, Street..." className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300 bg-transparent" />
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
                  <input value={newLocPincode} onChange={e => setNewLocPincode(e.target.value)} placeholder="123456" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Map Link</label>
                <input value={newLocationUrl} onChange={e => onNewLocationUrlChange(e.target.value)} placeholder="https://maps.google.com/..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300 bg-transparent" />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button type="button" onClick={() => { onToggleAddInline(false); onNewLocationNameChange(''); onNewLocationUrlChange(''); }} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
              <button type="button" onClick={handleCreate} disabled={!newLocationName.trim()} className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 disabled:opacity-50">Save Location</button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="sticky bottom-0 bg-white rounded-b-2xl px-6 py-4 border-t border-gray-100">
          <label className="flex items-center gap-3 mb-4 cursor-pointer">
            <Checkbox checked={replaceExisting} onCheckedChange={checked => onReplaceExistingChange(!!checked)} />
            <span className="text-sm text-gray-700">Replace existing locations</span>
          </label>
          <Button variant="brand" className="w-full" size="lg" disabled={!selectedLocation || assigning} onClick={onApply}>
            {assigning ? 'Applying...' : 'Apply'}
          </Button>
        </div>
      </div>
    </div>
  );
}
