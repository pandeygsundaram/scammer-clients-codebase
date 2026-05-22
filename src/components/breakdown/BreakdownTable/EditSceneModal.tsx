'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getLocations, getCast } from '@/lib/breakdown/breakdown';

const SCENE_HEADINGS = ['INT.', 'EXT.', 'INT/EXT.', 'EXT.INT'];
const TIMES_OF_DAY = ['DAY', 'NIGHT', 'DAY/NIGHT', 'DAWN', 'DUSK', 'CONTINUOUS', 'LATER', 'MOMENTS LATER'];

interface EditSceneModalProps {
  breakdownId: string;
  sceneNumber: number;
  sceneLabel: string | null;
  sceneHeading?: string | null;
  timeOfDay?: string | null;
  sceneDescription?: string | null;
  notes?: string | null;
  shootLocationId?: string | null;
  initialCastIds?: string[];
  onClose: () => void;
  onSave: (data: {
    scene_number: number;
    scene_heading: string;
    time_of_day: string;
    casts: string[];
    shoot_location: string;
    scene_description: string;
    notes: string;
  }) => Promise<void>;
}

export default function EditSceneModal({
  sceneNumber,
  sceneLabel,
  sceneHeading,
  timeOfDay,
  sceneDescription,
  notes,
  shootLocationId,
  initialCastIds = [],
  onClose,
  onSave,
}: EditSceneModalProps) {
  const [sceneNum, setSceneNum] = useState(String(sceneNumber));
  const [heading, setHeading] = useState(sceneHeading ?? '');
  const [tod, setTod] = useState(timeOfDay ?? '');
  const [sceneDesc, setSceneDesc] = useState(sceneDescription ?? '');
  const [note, setNote] = useState(notes ?? '');
  const [locationId, setLocationId] = useState(shootLocationId ?? '');
  const [selectedCastIds, setSelectedCastIds] = useState<string[]>(initialCastIds);
  const [saving, setSaving] = useState(false);

  const [locations, setLocations] = useState<Array<{ id: string; name: string }>>([]);
  const [castList, setCastList] = useState<Array<{ id: string; name: string }>>([]);
  const [castDropOpen, setCastDropOpen] = useState(false);
  const [locationDropOpen, setLocationDropOpen] = useState(false);

  useEffect(() => {
    getLocations().then((list: any) => setLocations(Array.isArray(list) ? list : [])).catch(() => {});
    getCast().then((list: any) => setCastList(Array.isArray(list) ? list : [])).catch(() => {});
  }, []);

  const toggleCast = (id: string) =>
    setSelectedCastIds(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({
        scene_number: Number(sceneNum),
        scene_heading: heading,
        time_of_day: tod,
        casts: selectedCastIds,
        shoot_location: locationId,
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
        className="bg-white rounded-2xl shadow-2xl w-[480px] mx-4 p-6 relative max-h-[90vh] overflow-y-auto"
        onMouseDown={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded hover:bg-gray-100 text-gray-400">
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2 mb-1">
          <img src="/icons/breakdownic.svg" alt="" className="w-5 h-5" />
          <h2 className="text-lg font-bold text-gray-900">Edit Details</h2>
        </div>

        {/* Scene label display */}
        {sceneLabel && (
          <div className="mb-5">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Scene Description</p>
            <p className="text-base font-bold text-gray-900 uppercase">{sceneLabel}</p>
          </div>
        )}

        <div className="space-y-5">
          {/* Row: Scene #, I/E, D/N */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Scene #</label>
              <input
                type="number"
                value={sceneNum}
                onChange={e => setSceneNum(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">I/E</label>
              <div className="relative">
                <select
                  value={heading}
                  onChange={e => setHeading(e.target.value)}
                  className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 pr-8"
                >
                  <option value="">—</option>
                  {SCENE_HEADINGS.map(h => <option key={h} value={h}>{h.replace('.', '')}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">D/N</label>
              <div className="relative">
                <select
                  value={tod}
                  onChange={e => setTod(e.target.value)}
                  className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 pr-8"
                >
                  <option value="">—</option>
                  {TIMES_OF_DAY.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Cast ID */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Cast ID</label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setCastDropOpen(o => !o)}
                className="w-full flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 text-left min-h-[38px]"
              >
                <div className="flex flex-wrap gap-1">
                  {selectedCastIds.length === 0 ? (
                    <span className="text-gray-400">Select cast...</span>
                  ) : (
                    selectedCastIds.map((id, idx) => (
                      <span key={id} className="bg-gray-100 text-gray-700 rounded px-1.5 py-0.5 text-xs font-medium">
                        {idx + 1}
                      </span>
                    ))
                  )}
                </div>
                <ChevronDown className="w-4 h-4 text-gray-400 shrink-0 ml-2" />
              </button>
              {castDropOpen && (
                <div className="absolute left-0 top-full mt-1 z-10 bg-white border border-gray-200 rounded-lg shadow-lg w-full max-h-48 overflow-y-auto py-1">
                  {castList.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-gray-400">No cast found</p>
                  ) : (
                    castList.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCast(c.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50 ${selectedCastIds.includes(c.id) ? 'text-blue-600' : 'text-gray-700'}`}
                      >
                        <span className="w-5 h-5 rounded bg-gray-100 text-gray-700 text-xs flex items-center justify-center font-medium shrink-0">{idx + 1}</span>
                        {c.name}
                        {selectedCastIds.includes(c.id) && <span className="ml-auto text-blue-500">✓</span>}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Shoot Location */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Shoot Location</label>
            <div className="relative">
              <select
                value={locationId}
                onChange={e => setLocationId(e.target.value)}
                className="w-full appearance-none border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 pr-8 text-gray-700"
              >
                <option value="">Assign Location...</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Set Name */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Set Name <span className="normal-case font-normal text-gray-400">(optional)</span></label>
            <div className="relative">
              <input
                type="text"
                value={sceneDesc}
                onChange={e => setSceneDesc(e.target.value)}
                placeholder="Assign Set name..."
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Note</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Enter scene notes..."
              rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300 resize-none"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <Button variant="outline" className="flex-1 uppercase tracking-wide" onClick={onClose}>Cancel</Button>
          <Button variant="brand" className="flex-1 uppercase tracking-wide" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}
