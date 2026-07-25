'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown, Search, CheckCircle2, Circle, Link, Trash2, Pencil, MapPin, Map, Plus } from 'lucide-react';
import { LOCATION_ICONS, LocationIcon } from './locationIcons';
import { RichTextEditor } from '@/components/breakdown/tagger/RichTextEditor';
// Scene #, I/E, D/N are display-only — derived from screenplay content
import { Button } from '@/components/ui/button';
import { getLocations, createLocation, updateLocation, deleteLocation, getScreenplayElements } from '@/lib/breakdown/breakdown';

type CastOption = { id: string; name: string | null; image: string | null; role: string | null; castId: string | null };

const SCENE_HEADINGS = ['INT.', 'EXT.', 'INT/EXT.', 'EXT.INT'];
const TIMES_OF_DAY = ['DAY', 'NIGHT', 'DAY/NIGHT', 'DAWN', 'DUSK', 'CONTINUOUS', 'LATER', 'MOMENTS LATER'];

interface EditSceneModalProps {
  breakdownId: string;
  screenplayId?: string;
  sceneNumber: number;
  sceneLabel: string | null;
  sceneHeading?: string | null;
  timeOfDay?: string | null;
  sceneDescription?: string | null;
  notes?: string | null;
  shootLocationIds?: string[];
  initialCastIds?: string[];
  initialCrewIds?: string[];
  initialRentalIds?: string[];
  onClose: () => void;
  onSave: (data: {
    scene_number: number;
    scene_heading: string;
    time_of_day: string;
    casts: string[];
    crews: string[];
    rentals: string[];
    shoot_locations: string[];
    scene_description: string;
    notes: string;
  }) => Promise<void>;
}

export default function EditSceneModal({
  screenplayId,
  sceneNumber,
  sceneLabel,
  sceneHeading,
  timeOfDay,
  sceneDescription,
  notes,
  shootLocationIds = [],
  initialCastIds = [],
  initialCrewIds = [],
  initialRentalIds = [],
  onClose,
  onSave,
}: EditSceneModalProps) {
  const [sceneNum, setSceneNum] = useState(String(sceneNumber));
  const [heading, setHeading] = useState(sceneHeading ?? '');
  const [tod, setTod] = useState(timeOfDay ?? '');
  const [sceneDesc, setSceneDesc] = useState(sceneDescription ?? '');
  const [note, setNote] = useState(notes ?? '');
  const [selectedLocationIds, setSelectedLocationIds] = useState<string[]>(shootLocationIds);
  const [deletingLocationId, setDeletingLocationId] = useState<string | null>(null);
  const [deleteConfirmLocation, setDeleteConfirmLocation] = useState<{ id: string; name: string } | null>(null);
  const [deleteLocationError, setDeleteLocationError] = useState<string | null>(null);
  const [selectedCastIds, setSelectedCastIds] = useState<string[]>(initialCastIds);
  const [selectedCrewIds, setSelectedCrewIds] = useState<string[]>(initialCrewIds);
  const [selectedRentalIds, setSelectedRentalIds] = useState<string[]>(initialRentalIds);
  const [saving, setSaving] = useState(false);

  const [locations, setLocations] = useState<Array<{ id: string; name: string; set_name?: string | null; city?: string | null; state?: string | null; address?: string | null; pincode?: string | null; google_map_url?: string | null; icon?: string | null }>>([]);
  const [castList, setCastList] = useState<CastOption[]>([]);
  const [crewList, setCrewList] = useState<CastOption[]>([]);
  const [rentalList, setRentalList] = useState<CastOption[]>([]);
  const [castDropOpen, setCastDropOpen] = useState(false);
  const [castSearch, setCastSearch] = useState('');
  const [crewDropOpen, setCrewDropOpen] = useState(false);
  const [crewSearch, setCrewSearch] = useState('');
  const [rentalDropOpen, setRentalDropOpen] = useState(false);
  const [rentalSearch, setRentalSearch] = useState('');
  const [locDropOpen, setLocDropOpen] = useState(false);
  const [locSearch, setLocSearch] = useState('');
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocCity, setNewLocCity] = useState('');
  const [newLocState, setNewLocState] = useState('');
  const [newLocPincode, setNewLocPincode] = useState('');
  const [newLocMapUrl, setNewLocMapUrl] = useState('');
  const [newLocSetName, setNewLocSetName] = useState('');
  const [newLocIcon, setNewLocIcon] = useState('');
  // Inline edit of an existing location (mirrors the Add New Location form)
  const [editLocId, setEditLocId] = useState<string | null>(null);
  const [editLocName, setEditLocName] = useState('');
  const [editLocSetName, setEditLocSetName] = useState('');
  const [editLocAddress, setEditLocAddress] = useState('');
  const [editLocCity, setEditLocCity] = useState('');
  const [editLocState, setEditLocState] = useState('');
  const [editLocPincode, setEditLocPincode] = useState('');
  const [editLocMapUrl, setEditLocMapUrl] = useState('');
  const [editLocIcon, setEditLocIcon] = useState('');
  const [savingLocation, setSavingLocation] = useState(false);

  type LocationOption = (typeof locations)[number];

  const beginEditLocation = (l: LocationOption) => {
    setEditLocId(l.id);
    setEditLocName(l.name ?? '');
    setEditLocSetName(l.set_name ?? '');
    setEditLocAddress(l.address ?? '');
    setEditLocCity(l.city ?? '');
    setEditLocState(l.state ?? '');
    setEditLocPincode(l.pincode ?? '');
    setEditLocMapUrl(l.google_map_url ?? '');
    setEditLocIcon(l.icon ?? '');
    setShowAddLocation(false);
    setLocDropOpen(false);
  };

  const resetEditLocation = () => {
    setEditLocId(null);
    setEditLocName(''); setEditLocSetName(''); setEditLocAddress('');
    setEditLocCity(''); setEditLocState(''); setEditLocPincode('');
    setEditLocMapUrl(''); setEditLocIcon('');
  };

  const handleSaveEditLocation = async () => {
    if (!editLocId || !editLocName.trim()) return;
    setSavingLocation(true);
    try {
      await updateLocation(editLocId, {
        name: editLocName.trim(),
        set_name: editLocSetName || undefined,
        address: editLocAddress || undefined,
        city: editLocCity || undefined,
        state: editLocState || undefined,
        pincode: editLocPincode || undefined,
        google_map_url: editLocMapUrl || undefined,
        icon: editLocIcon || undefined,
      });
      setLocations(prev => prev.map(l => l.id === editLocId ? {
        ...l,
        name: editLocName.trim(),
        set_name: editLocSetName || null,
        address: editLocAddress || null,
        city: editLocCity || null,
        state: editLocState || null,
        pincode: editLocPincode || null,
        google_map_url: editLocMapUrl || null,
        icon: editLocIcon || null,
      } : l));
      resetEditLocation();
    } catch {
      // leave the form open so the edit isn't lost
    } finally {
      setSavingLocation(false);
    }
  };

  useEffect(() => {
    getLocations().then((list: unknown) => setLocations(Array.isArray(list) ? list : [])).catch(() => {});
    if (screenplayId) {
      const mapElements = (elements: Awaited<ReturnType<typeof getScreenplayElements>>): CastOption[] =>
        elements
          .map(el => ({
            id: el.id,
            name: el.name,
            image: el.user?.image ?? null,
            role: el.user?.subdepartment ?? null,
            castId: el.element_unique,
          }));
      getScreenplayElements(screenplayId, 'cast').then(elements => setCastList(mapElements(elements))).catch(() => {});
      getScreenplayElements(screenplayId, 'crew').then(elements => setCrewList(mapElements(elements))).catch(() => {});
      getScreenplayElements(screenplayId, 'rental').then(elements => setRentalList(mapElements(elements))).catch(() => {});
    }
  }, [screenplayId]);

  const toggleCast = (id: string) =>
    setSelectedCastIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  const toggleCrew = (id: string) =>
    setSelectedCrewIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  const toggleRental = (id: string) =>
    setSelectedRentalIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  const toggleLocation = (id: string) =>
    setSelectedLocationIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);

  const handleConfirmDeleteLocation = async () => {
    if (!deleteConfirmLocation) return;
    const { id } = deleteConfirmLocation;
    try {
      setDeletingLocationId(id);
      setDeleteLocationError(null);
      await deleteLocation(id);
      setLocations(prev => prev.filter(l => l.id !== id));
      setSelectedLocationIds(prev => prev.filter(c => c !== id));
      setDeleteConfirmLocation(null);
    } catch (err) {
      setDeleteLocationError(err instanceof Error ? err.message : 'Failed to delete location.');
    } finally {
      setDeletingLocationId(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        scene_number: Number(sceneNum),
        scene_heading: heading,
        time_of_day: tod,
        casts: selectedCastIds,
        crews: selectedCrewIds,
        rentals: selectedRentalIds,
        shoot_locations: selectedLocationIds,
        scene_description: sceneDesc,
        notes: note,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[600px] max-w-[calc(100vw-2rem)] mx-4 relative max-h-[92vh] flex flex-col"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* ── Sticky fixed header ── */}
        <div className="sticky top-0 z-10 bg-white rounded-t-2xl pt-8 pr-12 pb-4 pl-12 border-b border-gray-100 shrink-0">
          <button onClick={onClose} className="absolute top-8 right-12 p-1 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-1">
            <img src="/icons/breakdownic.svg" alt="" className="w-5 h-5" />
            <h2 className="text-lg font-bold text-gray-900">Edit Details</h2>
          </div>

          {sceneLabel && (
            <div className="mt-1">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Scene Description</p>
              <p className="text-base font-bold text-gray-900 uppercase">{sceneLabel}</p>
            </div>
          )}
        </div>

        {/* ── Scrollable body ── */}
        <div className="overflow-y-auto scroll-smooth px-12 pt-6 pb-6 flex-1">
        <div className="space-y-5">

          {/* Scene No., INT/EXT, DAY/NIGHT */}
          <div className="grid grid-cols-3 gap-6">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Scene No. #</label>
              <div className="w-full border-b border-gray-200 py-2 text-sm text-gray-800 select-none">{sceneNum || '—'}</div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">INT/EXT</label>
              <div className="w-full border-b border-gray-200 py-2 text-sm text-gray-800 select-none">{heading || '—'}</div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Day/Night</label>
              <div className="w-full border-b border-gray-200 py-2 text-sm text-gray-800 select-none">{tod || '—'}</div>
            </div>
          </div>

          {/* Cast ID */}
          <div className="relative">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Cast ID</label>
            {/* Trigger */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { setCastDropOpen(o => !o); setCrewDropOpen(false); setRentalDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCastDropOpen(o => !o); setCrewDropOpen(false); setRentalDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); } }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px] cursor-pointer"
            >
              <div className="flex flex-wrap gap-1">
                {selectedCastIds.length === 0 ? (
                  <span className="text-gray-400">Select cast...</span>
                ) : (
                  selectedCastIds.map((id) => {
                    const cast = castList.find(c => c.id === id);
                    if (!cast) return null;
                    const label = cast.castId ?? cast.name;
                    return (
                      <span key={id} className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {label}
                        <button
                          type="button"
                          title={`Remove ${label}`}
                          onClick={e => { e.stopPropagation(); toggleCast(id); }}
                          className="border-l border-gray-300 pl-1 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </div>
            {/* Dropdown */}
            {castDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="flex items-center gap-2 px-3 mb-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search cast..."
                      value={castSearch}
                      onChange={e => setCastSearch(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                      onClick={e => e.stopPropagation()}
                    />
                    {castSearch && (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setCastSearch(''); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    title="Close"
                    onClick={e => { e.stopPropagation(); setCastSearch(''); setCastDropOpen(false); }}
                    className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm font-semibold">Close</span>
                  </button>
                </div>
                {/* Cast list */}
                <div className="space-y-1 max-h-52 overflow-y-auto px-2">
              {castList.length === 0 ? (
                <p className="text-sm text-gray-400 px-1 py-2">No cast found</p>
              ) : (
                castList
                  .filter(c => (c.name ?? '').toLowerCase().includes(castSearch.toLowerCase()))
                  .map((c) => {
                    const isSelected = selectedCastIds.includes(c.id);
                    const initials = (c.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
                    return (
                      <div
                        key={c.id}
                        onClick={() => toggleCast(c.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'border border-gray-200 bg-white shadow-sm' : 'hover:bg-gray-50'}`}
                      >
                        {/* Cast ID badge */}
                        <span className={`min-w-[32px] h-8 px-1.5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}>
                          {c.castId}
                        </span>
                        {/* Link icon */}
                        <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        {/* Avatar */}
                        {c.image ? (
                          <img src={c.image} alt={c.name ?? ''} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                            {initials}
                          </div>
                        )}
                        {/* Name + role */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{c.name}</p>
                          {c.role && <p className="text-[10px] text-gray-400 uppercase tracking-wide truncate">{c.role}</p>}
                        </div>
                        {/* Selected badge */}
                        {isSelected && (
                          <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5 shrink-0">Selected</span>
                        )}
                        {/* Check / circle */}
                        {isSelected
                          ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                          : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                        }
                      </div>
                    );
                  })
              )}
                </div>
              </div>
            )}
          </div>

          {/* Crew ID */}
          <div className="relative">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Crew ID</label>
            {/* Trigger */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { setCrewDropOpen(o => !o); setCastDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCrewDropOpen(o => !o); setCastDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); } }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px] cursor-pointer"
            >
              <div className="flex flex-wrap gap-1">
                {selectedCrewIds.length === 0 ? (
                  <span className="text-gray-400">Select crew...</span>
                ) : (
                  selectedCrewIds.map((id) => {
                    const crew = crewList.find(c => c.id === id);
                    if (!crew) return null;
                    const label = crew.castId ?? crew.name;
                    return (
                      <span key={id} className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {label}
                        <button
                          type="button"
                          title={`Remove ${label}`}
                          onClick={e => { e.stopPropagation(); toggleCrew(id); }}
                          className="border-l border-gray-300 pl-1 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </div>
            {/* Dropdown */}
            {crewDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="flex items-center gap-2 px-3 mb-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search crew..."
                      value={crewSearch}
                      onChange={e => setCrewSearch(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                      onClick={e => e.stopPropagation()}
                    />
                    {crewSearch && (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setCrewSearch(''); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    title="Close"
                    onClick={e => { e.stopPropagation(); setCrewSearch(''); setCrewDropOpen(false); }}
                    className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm font-semibold">Close</span>
                  </button>
                </div>
                {/* Crew list */}
                <div className="space-y-1 max-h-52 overflow-y-auto px-2">
              {crewList.length === 0 ? (
                <p className="text-sm text-gray-400 px-1 py-2">No crew found</p>
              ) : (
                crewList
                  .filter(c => (c.name ?? '').toLowerCase().includes(crewSearch.toLowerCase()))
                  .map((c) => {
                    const isSelected = selectedCrewIds.includes(c.id);
                    const initials = (c.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
                    return (
                      <div
                        key={c.id}
                        onClick={() => toggleCrew(c.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'border border-gray-200 bg-white shadow-sm' : 'hover:bg-gray-50'}`}
                      >
                        {/* Crew ID badge */}
                        <span className={`min-w-[32px] h-8 px-1.5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}>
                          {c.castId}
                        </span>
                        {/* Link icon */}
                        <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        {/* Avatar */}
                        {c.image ? (
                          <img src={c.image} alt={c.name ?? ''} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                            {initials}
                          </div>
                        )}
                        {/* Name + role */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{c.name}</p>
                          {c.role && <p className="text-[10px] text-gray-400 uppercase tracking-wide truncate">{c.role}</p>}
                        </div>
                        {/* Selected badge */}
                        {isSelected && (
                          <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5 shrink-0">Selected</span>
                        )}
                        {/* Check / circle */}
                        {isSelected
                          ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                          : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                        }
                      </div>
                    );
                  })
              )}
                </div>
              </div>
            )}
          </div>

          {/* Rental ID */}
          <div className="relative">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Rental ID</label>
            {/* Trigger */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { setRentalDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setRentalDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); } }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px] cursor-pointer"
            >
              <div className="flex flex-wrap gap-1">
                {selectedRentalIds.length === 0 ? (
                  <span className="text-gray-400">Select rental agency...</span>
                ) : (
                  selectedRentalIds.map((id) => {
                    const rental = rentalList.find(c => c.id === id);
                    if (!rental) return null;
                    const label = rental.castId ?? rental.name;
                    return (
                      <span key={id} className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {label}
                        <button
                          type="button"
                          title={`Remove ${label}`}
                          onClick={e => { e.stopPropagation(); toggleRental(id); }}
                          className="border-l border-gray-300 pl-1 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </div>
            {/* Dropdown */}
            {rentalDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="flex items-center gap-2 px-3 mb-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search rental agency..."
                      value={rentalSearch}
                      onChange={e => setRentalSearch(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                      onClick={e => e.stopPropagation()}
                    />
                    {rentalSearch && (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setRentalSearch(''); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    title="Close"
                    onClick={e => { e.stopPropagation(); setRentalSearch(''); setRentalDropOpen(false); }}
                    className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm font-semibold">Close</span>
                  </button>
                </div>
                {/* Rental list */}
                <div className="space-y-1 max-h-52 overflow-y-auto px-2">
              {rentalList.length === 0 ? (
                <p className="text-sm text-gray-400 px-1 py-2">No rental agencies found</p>
              ) : (
                rentalList
                  .filter(c => (c.name ?? '').toLowerCase().includes(rentalSearch.toLowerCase()))
                  .map((c) => {
                    const isSelected = selectedRentalIds.includes(c.id);
                    const initials = (c.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
                    return (
                      <div
                        key={c.id}
                        onClick={() => toggleRental(c.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'border border-gray-200 bg-white shadow-sm' : 'hover:bg-gray-50'}`}
                      >
                        {/* Rental ID badge */}
                        <span className={`min-w-[32px] h-8 px-1.5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}>
                          {c.castId}
                        </span>
                        {/* Link icon */}
                        <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                        {/* Avatar */}
                        {c.image ? (
                          <img src={c.image} alt={c.name ?? ''} className="w-9 h-9 rounded-full object-cover shrink-0" />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                            {initials}
                          </div>
                        )}
                        {/* Name + role */}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{c.name}</p>
                          {c.role && <p className="text-[10px] text-gray-400 uppercase tracking-wide truncate">{c.role}</p>}
                        </div>
                        {/* Selected badge */}
                        {isSelected && (
                          <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5 shrink-0">Selected</span>
                        )}
                        {/* Check / circle */}
                        {isSelected
                          ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                          : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                        }
                      </div>
                    );
                  })
              )}
                </div>
              </div>
            )}
          </div>

          {/* Shoot Location */}
          <div className="relative">
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Shoot Location</label>
            {/* Trigger — selected locations render as removable chips */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => { setLocDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setRentalDropOpen(false); setShowAddLocation(false); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLocDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setRentalDropOpen(false); setShowAddLocation(false); } }}
              className="w-full flex items-center justify-between gap-2 border-b border-gray-200 px-0 py-2 text-sm text-left hover:border-gray-300 transition-colors cursor-pointer"
            >
              {selectedLocationIds.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  {selectedLocationIds.map(id => {
                    const loc = locations.find(l => l.id === id);
                    if (!loc) return null;
                    return (
                      <span
                        key={id}
                        className="inline-flex items-center gap-2 max-w-full bg-white border border-gray-200 rounded-lg pl-2 pr-1 py-1 shadow-sm"
                      >
                        <LocationIcon icon={loc.icon} className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="min-w-0 leading-tight">
                          {loc.set_name && (
                            <span className="block text-[10px] font-semibold text-gray-400 truncate">{loc.set_name}</span>
                          )}
                          <span className="block text-sm text-gray-800 truncate">{loc.name}</span>
                        </span>
                        <button
                          type="button"
                          title={`Remove ${loc.name}`}
                          onClick={e => { e.stopPropagation(); toggleLocation(id); }}
                          className="shrink-0 border-l border-gray-200 pl-1 py-0.5 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <span className="text-gray-400">Assign Location...</span>
              )}
              <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
            </div>

            {/* Dropdown */}
            {locDropOpen && !showAddLocation && (
              <div className="absolute left-0 top-full mt-2 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl w-full overflow-hidden">
                {/* Search — close mark sits on the right corner */}
                <div className="flex items-center gap-2 px-3 pt-3 pb-2">
                  <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search locations..."
                      value={locSearch}
                      onChange={e => setLocSearch(e.target.value)}
                      className="w-full bg-gray-50 rounded-xl pl-9 pr-9 py-2.5 text-sm outline-none border border-gray-100 focus:border-blue-300"
                      onClick={e => e.stopPropagation()}
                      autoFocus
                    />
                    {locSearch && (
                      <button
                        type="button"
                        onClick={e => { e.stopPropagation(); setLocSearch(''); }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    title="Close"
                    onClick={e => { e.stopPropagation(); setLocSearch(''); setLocDropOpen(false); }}
                    className="flex items-center gap-1 shrink-0 px-1.5 py-1 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <X className="w-4 h-4" />
                    <span className="text-sm font-semibold">Close</span>
                  </button>
                </div>
                {/* Location list */}
                <div className="space-y-1 max-h-52 overflow-y-auto px-2 pb-2">
                  {locations.filter(l => l.name?.toLowerCase().includes(locSearch.toLowerCase())).map(l => {
                    const isSelected = selectedLocationIds.includes(l.id);
                    const subtitle = [l.city, l.state].filter(Boolean).join(', ');
                    return (
                      <div
                        key={l.id}
                        onClick={() => toggleLocation(l.id)}
                        className={`group flex items-start gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'border border-gray-200 bg-gray-50' : 'hover:bg-gray-50'}`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                          <LocationIcon icon={l.icon} className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          {l.set_name && (
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-gray-900 truncate">{l.set_name}</span>
                              <span className="text-[9px] font-bold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 uppercase tracking-wide shrink-0">Set Name</span>
                            </div>
                          )}
                          <p className="text-sm text-gray-700 truncate leading-tight">{l.name}</p>
                          {subtitle && <p className="text-[11px] text-gray-400 truncate mt-0.5">{subtitle}</p>}
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <div className="flex items-center gap-2">
                            {isSelected && (
                              <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5">Selected</span>
                            )}
                            {isSelected
                              ? <CheckCircle2 className="w-5 h-5 text-blue-500" />
                              : <Circle className="w-5 h-5 text-gray-300" />
                            }
                          </div>
                          {/* Edit / delete reveal on hover */}
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                            <button
                              type="button"
                              title="Edit location"
                              onClick={e => { e.stopPropagation(); beginEditLocation(l); }}
                              className="p-1 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-500 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              title="Delete location"
                              disabled={deletingLocationId === l.id}
                              onClick={e => { e.stopPropagation(); setDeleteConfirmLocation({ id: l.id, name: l.name }); }}
                              className="p-1 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {/* Add new location */}
                <button
                  type="button"
                  onClick={() => { resetEditLocation(); setShowAddLocation(true); }}
                  className="w-full flex items-center gap-2 text-sm text-blue-500 font-semibold hover:bg-blue-50 border-t border-gray-100 transition-colors"
                  style={{ height: 41, padding: 12 }}
                >
                  <div className="w-5 h-5 rounded-full border-2 border-blue-400 flex items-center justify-center shrink-0">
                    <Plus className="w-3 h-3" />
                  </div>
                  ADD NEW LOCATION
                </button>
              </div>
            )}

            {/* Add New Location form — inline so it scrolls with the modal */}
            {showAddLocation && (
              <div className="mt-2 bg-gray-50 border border-gray-200 rounded-2xl w-full p-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-900 uppercase tracking-wide">Add New Location</p>
                  <button type="button" onClick={() => setShowAddLocation(false)} className="p-1 rounded hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Location Name</label>
                    <div className="relative">
                      <input value={newLocName} onChange={e => setNewLocName(e.target.value)} placeholder="e.g., Studio B" className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300" />
                      <MapPin className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Set Name <span className="normal-case font-normal text-gray-400">(optional)</span></label>
                    <input value={newLocSetName} onChange={e => setNewLocSetName(e.target.value)} placeholder="Assign Set, Studios name..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Address Line</label>
                    <div className="relative">
                      <input value={newLocAddress} onChange={e => setNewLocAddress(e.target.value)} placeholder="Building name, Street..." className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300" />
                      <Map className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">City</label>
                      <input value={newLocCity} onChange={e => setNewLocCity(e.target.value)} placeholder="City" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">State</label>
                      <input value={newLocState} onChange={e => setNewLocState(e.target.value)} placeholder="State" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Pincode</label>
                      <input value={newLocPincode} onChange={e => setNewLocPincode(e.target.value)} placeholder="123456" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Map Link</label>
                    <input value={newLocMapUrl} onChange={e => setNewLocMapUrl(e.target.value)} placeholder="https://maps.google.com/..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                  </div>
                  {/* Location Type Icon */}
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Location Type Icon</label>
                    <div className="grid grid-cols-10 gap-1">
                      {LOCATION_ICONS.map(({ key, icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setNewLocIcon(key)}
                          className={`w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors ${
                            newLocIcon === key
                              ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400'
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button type="button" onClick={() => setShowAddLocation(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!newLocName.trim()) return;
                      try {
                        const created = await createLocation(newLocName, newLocMapUrl || undefined, newLocAddress || undefined, newLocCity || undefined, newLocState || undefined, newLocPincode || undefined, newLocSetName || undefined, newLocIcon || undefined);
                        const newLoc = { ...created, set_name: newLocSetName || null, icon: newLocIcon || null };
                        setLocations(prev => [...prev, newLoc]);
                        setSelectedLocationIds(prev => [...prev, newLoc.id]);
                        setShowAddLocation(false);
                        setLocDropOpen(false);
                        setNewLocName(''); setNewLocAddress(''); setNewLocCity(''); setNewLocState(''); setNewLocPincode(''); setNewLocMapUrl(''); setNewLocSetName(''); setNewLocIcon('');
                      } catch {}
                    }}
                    className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600"
                  >Save Location</button>
                </div>
              </div>
            )}

            {/* Edit Location form — same layout as Add New Location, prefilled */}
            {editLocId && (
              <div className="mt-2 bg-gray-50 border border-gray-200 rounded-2xl w-full p-4">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-gray-900 uppercase tracking-wide">Edit Location</p>
                  <button type="button" onClick={resetEditLocation} className="p-1 rounded hover:bg-gray-100 text-gray-400"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Location Name</label>
                    <div className="relative">
                      <input value={editLocName} onChange={e => setEditLocName(e.target.value)} placeholder="e.g., Studio B" className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300" />
                      <MapPin className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Set Name <span className="normal-case font-normal text-gray-400">(optional)</span></label>
                    <input value={editLocSetName} onChange={e => setEditLocSetName(e.target.value)} placeholder="Assign Set, Studios name..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Address Line</label>
                    <div className="relative">
                      <input value={editLocAddress} onChange={e => setEditLocAddress(e.target.value)} placeholder="Building name, Street..." className="w-full border-b border-gray-200 py-2 text-sm outline-none pr-6 placeholder:text-gray-300" />
                      <Map className="absolute right-0 top-2 w-4 h-4 text-gray-300" />
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">City</label>
                      <input value={editLocCity} onChange={e => setEditLocCity(e.target.value)} placeholder="City" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">State</label>
                      <input value={editLocState} onChange={e => setEditLocState(e.target.value)} placeholder="State" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Pincode</label>
                      <input value={editLocPincode} onChange={e => setEditLocPincode(e.target.value)} placeholder="123456" className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Map Link</label>
                    <input value={editLocMapUrl} onChange={e => setEditLocMapUrl(e.target.value)} placeholder="https://maps.google.com/..." className="w-full border-b border-gray-200 py-2 text-sm outline-none placeholder:text-gray-300" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Location Type Icon</label>
                    <div className="grid grid-cols-10 gap-1">
                      {LOCATION_ICONS.map(({ key, icon }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setEditLocIcon(key)}
                          className={`w-8 h-8 flex items-center justify-center rounded-lg text-base transition-colors ${
                            editLocIcon === key
                              ? 'bg-blue-100 text-blue-600 ring-2 ring-blue-400'
                              : 'text-gray-500 hover:bg-gray-100'
                          }`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <button type="button" onClick={resetEditLocation} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                  <button
                    type="button"
                    onClick={handleSaveEditLocation}
                    disabled={!editLocName.trim() || savingLocation}
                    className="flex-1 py-2 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 disabled:opacity-50"
                  >{savingLocation ? 'Saving...' : 'Save Location'}</button>
                </div>
              </div>
            )}
          </div>

          {/* Note */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Note</label>
            {/* Same rich-text editor as Scene Notes — notes are stored as HTML,
                so a plain textarea here would strip formatting on save. */}
            <RichTextEditor
              value={note}
              onChange={setNote}
              placeholder="Enter scene notes..."
              rows={4}
              className="border border-gray-200 rounded-lg overflow-hidden"
              /* This field is much narrower than the note modals, so the
                 toolbar is allowed to wrap here rather than overflow. */
              toolbarClassName="flex-wrap px-2 py-1.5"
              editorClassName="px-3 py-2 min-h-[96px]"
            />
          </div>
        </div>
        </div>{/* end scrollable body */}

        {/* Sticky footer */}
        <div className="sticky bottom-0 bg-white rounded-b-2xl px-12 py-4 border-t border-gray-100 shrink-0">
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 uppercase tracking-wide" onClick={onClose}>Cancel</Button>
            <Button variant="brand" className="flex-1 uppercase tracking-wide" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </div>

      {deleteConfirmLocation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40" onMouseDown={() => { setDeleteConfirmLocation(null); setDeleteLocationError(null); }}>
          <div
            className="bg-white rounded-2xl shadow-2xl w-[440px] max-w-[calc(100vw-2rem)] mx-4 p-6 relative"
            onMouseDown={e => e.stopPropagation()}
          >
            <button
              onClick={() => { setDeleteConfirmLocation(null); setDeleteLocationError(null); }}
              className="absolute top-5 right-5 p-1 rounded hover:bg-gray-100 text-gray-400"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-red-500" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Delete Location</h3>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Are you sure you want to delete this <span className="font-bold text-gray-700">Location</span>?
              <br />
              All associated data will be permanently removed.
            </p>
            {deleteLocationError && (
              <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2 mb-4">
                {deleteLocationError}
              </p>
            )}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => { setDeleteConfirmLocation(null); setDeleteLocationError(null); }}
                className="px-5 py-2.5 border border-gray-200 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingLocationId === deleteConfirmLocation.id}
                onClick={handleConfirmDeleteLocation}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-400 hover:bg-red-500 text-white rounded-full text-sm font-semibold transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                {deletingLocationId === deleteConfirmLocation.id ? 'Deleting...' : 'Delete Item'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
