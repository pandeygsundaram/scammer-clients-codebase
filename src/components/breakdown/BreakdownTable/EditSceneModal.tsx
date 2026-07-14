'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown, Search, CheckCircle2, Circle, Link, Trash2, MapPin, Map, Plus, Film, Building2, Home, Wrench, Waves, Mountain, TreePine, Sun, Car, Building, Store, LayoutGrid, ShoppingBag, Factory, DoorOpen, Tent, Landmark, Hotel, Warehouse, Clapperboard } from 'lucide-react';
// Scene #, I/E, D/N are display-only — derived from screenplay content
import { Button } from '@/components/ui/button';
import { getLocations, createLocation, deleteLocation, getScreenplayElements } from '@/lib/breakdown/breakdown';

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

  const [locations, setLocations] = useState<Array<{ id: string; name: string; city?: string | null; state?: string | null; address?: string | null; google_map_url?: string | null }>>([]);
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
            <button
              type="button"
              onClick={() => { setCastDropOpen(o => !o); setCrewDropOpen(false); setRentalDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px]"
            >
              <div className="flex flex-wrap gap-1">
                {selectedCastIds.length === 0 ? (
                  <span className="text-gray-400">Select cast...</span>
                ) : (
                  selectedCastIds.map((id) => {
                    const cast = castList.find(c => c.id === id);
                    if (!cast) return null;
                    return (
                      <span key={id} className="bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {cast.castId ?? cast.name}
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </button>
            {/* Dropdown */}
            {castDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="relative px-3 mb-2">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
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
                      className="absolute right-6 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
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
                        {/* Delete */}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); toggleCast(c.id); }}
                          className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
            <button
              type="button"
              onClick={() => { setCrewDropOpen(o => !o); setCastDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px]"
            >
              <div className="flex flex-wrap gap-1">
                {selectedCrewIds.length === 0 ? (
                  <span className="text-gray-400">Select crew...</span>
                ) : (
                  selectedCrewIds.map((id) => {
                    const crew = crewList.find(c => c.id === id);
                    if (!crew) return null;
                    return (
                      <span key={id} className="bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {crew.castId ?? crew.name}
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </button>
            {/* Dropdown */}
            {crewDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="relative px-3 mb-2">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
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
                      className="absolute right-6 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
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
                        {/* Delete */}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); toggleCrew(c.id); }}
                          className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
            <button
              type="button"
              onClick={() => { setRentalDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setLocDropOpen(false); setShowAddLocation(false); }}
              className="w-full flex items-center justify-between border-b border-gray-200 py-2 text-sm text-left min-h-[38px]"
            >
              <div className="flex flex-wrap gap-1">
                {selectedRentalIds.length === 0 ? (
                  <span className="text-gray-400">Select rental agency...</span>
                ) : (
                  selectedRentalIds.map((id) => {
                    const rental = rentalList.find(c => c.id === id);
                    if (!rental) return null;
                    return (
                      <span key={id} className="bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {rental.castId ?? rental.name}
                      </span>
                    );
                  })
                )}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
            </button>
            {/* Dropdown */}
            {rentalDropOpen && (
              <div className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-lg w-full py-2">
                {/* Search */}
                <div className="relative px-3 mb-2">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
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
                      className="absolute right-6 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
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
                        {/* Delete */}
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); toggleRental(c.id); }}
                          className="p-1 rounded hover:bg-red-50 text-gray-300 hover:text-red-400 transition-colors shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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
            {/* Trigger */}
            <button
              type="button"
              onClick={() => { setLocDropOpen(o => !o); setCastDropOpen(false); setCrewDropOpen(false); setRentalDropOpen(false); setShowAddLocation(false); }}
              className="w-full flex items-center justify-between border-b border-gray-200 px-0 py-2 text-sm text-left hover:border-gray-300 transition-colors"
            >
              <span className={selectedLocationIds.length > 0 ? 'text-gray-800 truncate' : 'text-gray-400'}>
                {selectedLocationIds.length > 0
                  ? selectedLocationIds.map(id => locations.find(l => l.id === id)?.name).filter(Boolean).join(', ')
                  : 'Assign Location...'}
              </span>
              <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
            </button>

            {/* Dropdown */}
            {locDropOpen && !showAddLocation && (
              <div className="absolute left-0 top-full mt-2 z-20 bg-white border border-gray-100 rounded-2xl shadow-xl w-full overflow-hidden">
                {/* Search */}
                <div className="relative px-3 pt-3 pb-2">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 mt-1.5" />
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
                      className="absolute right-6 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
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
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'border border-gray-200 bg-white shadow-sm' : 'hover:bg-gray-50'}`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center shrink-0">
                          <Building2 className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 uppercase truncate leading-tight">{l.name}</p>
                          {subtitle && <p className="text-[10px] text-gray-400 uppercase tracking-wide mt-0.5">{subtitle}</p>}
                        </div>
                        {isSelected && (
                          <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5 shrink-0">Selected</span>
                        )}
                        {isSelected
                          ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                          : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                        }
                        <button
                          type="button"
                          disabled={deletingLocationId === l.id}
                          onClick={e => { e.stopPropagation(); setDeleteConfirmLocation({ id: l.id, name: l.name }); }}
                          className="p-1 rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-400 transition-colors shrink-0 disabled:opacity-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
                {/* Add new location */}
                <button
                  type="button"
                  onClick={() => setShowAddLocation(true)}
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
                        const newLoc = created;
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
          </div>

          {/* Note */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Note</label>
            <div className="relative">
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Enter scene notes..."
                rows={3}
                className="w-full border-b border-gray-200 py-2 pr-7 text-sm outline-none placeholder:text-gray-300 bg-transparent resize-none"
              />
              <svg className="absolute right-0 bottom-3 w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
          </div>
        </div>
        </div>{/* end scrollable body */}

        {/* Sticky footer */}
        <div className="sticky bottom-0 bg-white rounded-b-2xl h-[100px] pt-4 pr-12 pb-8 pl-12 border-t border-gray-100 shrink-0">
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
