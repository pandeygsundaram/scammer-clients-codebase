'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getScenePreview, getLocations, assignLocations, createLocation, getBreakdownLocations, getCast, createCast, assignCasts } from '@/lib/breakdown/breakdown';
import { IoLocation, IoPeople, IoTrash } from 'react-icons/io5';
import AssignLocationModal from './AssignLocationModal';
import AssignCastModal from './AssignCastModal';
import OmitConfirmDialog from './OmitConfirmDialog';
import ScenePreviewModal from './ScenePreviewModal';

type BreakdownRow = {
  id: string;
  screenplay_id?: string;
  scene_number: number;
  scene_label?: string | null;
  description?: string | null;
  shoot_location_id?: string | null;
  pages?: string | null;
  elements_count?: number | null;
  notes?: string | null;
  preview_url?: string | null;
  is_omitted?: boolean;
};

type Props = {
  rows: BreakdownRow[];
  movieId: string;
};

export default function BreakdownTable({ rows, movieId }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const allSelected = rows.length > 0 && rows.every(r => selected[r.id]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewNodes, setPreviewNodes] = useState<Array<{ type: string; id?: string; children?: any[] }>>([]);
  const [previewHeading, setPreviewHeading] = useState<string>('');
  const [previewCharacters, setPreviewCharacters] = useState<string[]>([]);
  const [previewSceneNumber, setPreviewSceneNumber] = useState<number | null>(null);
  const [previewCache, setPreviewCache] = useState<Record<string, { heading?: string; nodes?: any[]; characters?: string[] }>>({});
  const [tooltip, setTooltip] = useState<{ visible: boolean; text: string; x: number; y: number }>({ visible: false, text: '', x: 0, y: 0 });

  // Location assignment state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigningRowIds, setAssigningRowIds] = useState<string[]>([]);
  const [locations, setLocations] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [newLocationName, setNewLocationName] = useState('');
  const [newLocationUrl, setNewLocationUrl] = useState('');
  const [showAddLocationInline, setShowAddLocationInline] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [rowLocations, setRowLocations] = useState<Record<string, string>>({});

  // Cast assignment state
  const [castOpen, setCastOpen] = useState(false);
  const [assigningCastRowId, setAssigningCastRowId] = useState<string | null>(null);
  const [castList, setCastList] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedCastIds, setSelectedCastIds] = useState<Set<string>>(new Set());
  const [assigningCast, setAssigningCast] = useState(false);
  const [castSearch, setCastSearch] = useState('');
  const [newCastName, setNewCastName] = useState('');
  const [showAddCastInline, setShowAddCastInline] = useState(false);
  const [tagAllMentionsChecked, setTagAllMentionsChecked] = useState(false);

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({ visible: false, message: '', type: 'success' });
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{ visible: boolean; count: number; selectedIds: string[] }>({ visible: false, count: 0, selectedIds: [] });
  const [omittedIds, setOmittedIds] = useState<Set<string>>(
    () => new Set(rows.filter(r => r.is_omitted).map(r => r.id))
  );

  // Prefetch preview characters for all scenes so badges are available immediately
  useEffect(() => {
    let mounted = true;
    (async () => {
      for (const r of rows) {
        if (!mounted) return;
        if (previewCache[r.id]) continue;
        try {
          const data = await getScenePreview(r.id as string);
          const nodes = Array.isArray(data.nodes) ? data.nodes : [];
          const characters = Array.isArray(data.characters) ? data.characters : [];
          if (!mounted) return;
          setPreviewCache((prev) => ({ ...prev, [r.id]: { heading: data.heading || '', nodes, characters } }));
        } catch (err) {
          console.debug('prefetch preview failed for', r.id, err);
        }
      }
    })();
    return () => { mounted = false; };
  }, [rows]);

  // Initialize rowLocations with existing shoot locations on component mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const rowIds = rows.map(r => r.id);
      if (rowIds.length === 0) return;
      try {
        const locMap = await getBreakdownLocations(rowIds) as Record<string, string>;
        if (mounted) setRowLocations(locMap);
      } catch (err) {
        console.debug('failed to load breakdown locations', err);
      }
    })();
    return () => { mounted = false; };
  }, [rows]);

  const toggle = (id: string) => setSelected(s => ({ ...s, [id]: !s[id] }));

  const toggleAll = () => {
    if (allSelected) {
      setSelected({});
    } else {
      const map: Record<string, boolean> = {};
      for (const r of rows) map[r.id] = true;
      setSelected(map);
    }
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const handleCreateLocation = async () => {
    try {
      const created = await createLocation(newLocationName.trim(), newLocationUrl) as any;
      setLocations(prev => [...prev, { id: created.id, name: created.name }]);
      setSelectedLocation(created.id);
      setNewLocationName('');
      setNewLocationUrl('');
      setShowAddLocationInline(false);
    } catch (err) {
      console.error('Create location failed', err);
    }
  };

  const handleApplyLocation = async () => {
    if (!selectedLocation || assigningRowIds.length === 0) return;
    try {
      setAssigning(true);
      await assignLocations(assigningRowIds, selectedLocation);
      const selectedLocName = locations.find(l => l.id === selectedLocation)?.name || '';
      setRowLocations(prev => {
        const updated = { ...prev };
        for (const id of assigningRowIds) updated[id] = selectedLocName;
        return updated;
      });
      setAssignOpen(false);
      setAssigning(false);
      setSelected({});
      setAssigningRowIds([]);
    } catch (err) {
      console.error('Assign failed', err);
      setAssigning(false);
    }
  };

  const handleCreateCast = async () => {
    try {
      const created = await createCast(newCastName.trim()) as any;
      setCastList(prev => [...prev, { id: created.id, name: created.name }]);
      setNewCastName('');
      setShowAddCastInline(false);
    } catch (err) {
      console.error('Create cast failed', err);
    }
  };

  const handleApplyCast = async () => {
    if (!assigningCastRowId) return;
    const assignments = Array.from(selectedCastIds).map(castId => ({ castId }));
    try {
      setAssigningCast(true);
      await assignCasts(assigningCastRowId, assignments);
      setCastOpen(false);
      setAssigningCast(false);
      setSelected({});
      setAssigningCastRowId(null);
      setToast({ visible: true, message: 'Cast assigned successfully', type: 'success' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } catch (err) {
      console.error('Assign cast failed', err);
      setAssigningCast(false);
    }
  };

  const handleOmitConfirm = () => {
    const selectedIds = deleteConfirmDialog.selectedIds;
    setDeleteConfirmDialog({ visible: false, count: 0, selectedIds: [] });
    setOmittedIds(prev => new Set([...prev, ...selectedIds]));
    setSelected({});
    const msg = selectedIds.length === 1
      ? 'Scene marked as omitted'
      : `${selectedIds.length} scenes marked as omitted`;
    setToast({ visible: true, message: msg, type: 'success' });
  };

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <button className="cursor-pointer px-3 py-2 bg-blue-50 text-blue-600 rounded">All Scenes</button>
          </div>
          <div className="text-sm text-gray-600">{selectedCount} of {rows.length} scenes selected</div>
        </div>

        <div className="flex items-center gap-3">
          <button
            className={`cursor-pointer px-4 py-2 bg-white border rounded text-sm flex items-center gap-2 ${selectedCount === 0 || selectedCount > 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={selectedCount === 0 || selectedCount > 1}
            onClick={async () => {
              const selectedIds = Object.keys(selected).filter(k => selected[k]);
              setAssigningRowIds(selectedIds);
              setAssignOpen(true);
              try {
                const list = await getLocations() as any[];
                setLocations(Array.isArray(list) ? list : []);
                const selectedRow = rows.find(r => r.id === selectedIds[0]);
                setSelectedLocation(selectedRow?.shoot_location_id ?? null);
              } catch (err) {
                console.error('Failed to load locations', err);
              }
            }}>
            <IoLocation className="text-sm" />
            <span>Assign Location</span>
          </button>
          <button
            className={`cursor-pointer px-4 py-2 bg-white border rounded text-sm flex items-center gap-2 ${selectedCount === 0 || selectedCount > 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={selectedCount === 0 || selectedCount > 1}
            onClick={async () => {
              const selectedIds = Object.keys(selected).filter(k => selected[k]);
              setAssigningCastRowId(selectedIds[0]);
              setCastOpen(true);
              setSelectedCastIds(new Set());
              setCastSearch('');
              setShowAddCastInline(false);
              setNewCastName('');
              setTagAllMentionsChecked(false);
              try {
                const list = await getCast() as any[];
                setCastList(Array.isArray(list) ? list : []);
              } catch (err) {
                console.error('Failed to load cast', err);
              }
            }}
          >
            <IoPeople className="text-sm" />
            <span>Assign Cast</span>
          </button>
          <button
            className={`cursor-pointer px-4 py-2 bg-white border rounded text-sm flex items-center gap-2 ${selectedCount === 0 ? 'opacity-50 cursor-not-allowed' : 'text-red-600'}`}
            disabled={selectedCount === 0}
            onClick={() => {
              const selectedIds = Object.keys(selected).filter(k => selected[k]);
              if (selectedIds.length === 0) return;
              setDeleteConfirmDialog({ visible: true, count: selectedIds.length, selectedIds });
            }}
          >
            <IoTrash className="text-sm" />
            <span>Omit</span>
          </button>
        </div>
      </div>

      <div className="bg-white border rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-500">
              <th className="p-3"><input type="checkbox" checked={allSelected} onChange={toggleAll} /></th>
              <th className="p-3">Scene #</th>
              <th className="p-3">Scene description</th>
              <th className="p-3">Cast ID</th>
              <th className="p-3">Shoot Location</th>
              <th className="p-3">Elements</th>
              <th className="p-3">Preview</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t hover:bg-gray-50">
                <td className="p-3"><input type="checkbox" checked={!!selected[r.id]} onChange={() => toggle(r.id)} /></td>
                <td className="p-3 font-medium">{r.scene_number}</td>
                <td className="p-3 cursor-pointer hover:text-blue-600" onClick={() => router.push(`/breakdown/${r.id}/tag`)}>
                  {omittedIds.has(r.id) ? (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">
                      Omitted
                    </span>
                  ) : (
                    r.description?.toUpperCase() || r.scene_label?.toUpperCase()
                  )}
                </td>
                <td className="p-3 text-center">
                  <div className="inline-flex gap-1">
                    {previewCache[r.id] && Array.isArray(previewCache[r.id].characters) && previewCache[r.id].characters!.length > 0 ? (
                      previewCache[r.id].characters!.map((c, idx) => (
                        <div
                          key={idx}
                          className="bg-blue-50 text-blue-600 rounded px-1 text-xs cursor-pointer"
                          onMouseEnter={(e) => {
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setTooltip({ visible: true, text: `${idx + 1}: ${c}`, x: rect.left + rect.width / 2, y: rect.top - 8 });
                          }}
                          onMouseLeave={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                          onFocus={(e) => {
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setTooltip({ visible: true, text: `${idx + 1}: ${c}`, x: rect.left + rect.width / 2, y: rect.top - 8 });
                          }}
                          onBlur={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                          tabIndex={0}
                          role="button"
                        >{idx + 1}</div>
                      ))
                    ) : (
                      <div className="text-gray-400">—</div>
                    )}
                  </div>
                </td>
                <td className="p-3">{rowLocations[r.id] || '—'}</td>
                <td className="p-3">{r.elements_count ?? 0}</td>
                <td className="p-3">
                  <button className="cursor-pointer text-sm px-3 py-1 bg-white border rounded" onClick={async () => {
                    try {
                      const cached = previewCache[r.id];
                      if (cached) {
                        setPreviewHeading(cached.heading || '');
                        setPreviewNodes(Array.isArray(cached.nodes) ? cached.nodes : []);
                        setPreviewCharacters(Array.isArray(cached.characters) ? cached.characters : []);
                        setPreviewSceneNumber(r.scene_number ?? null);
                        setPreviewOpen(true);
                        return;
                      }
                      const data = await getScenePreview(r.id as string);
                      const nodes = Array.isArray(data.nodes) ? data.nodes : [];
                      const characters = Array.isArray(data.characters) ? data.characters : [];
                      setPreviewCache(prev => ({ ...prev, [r.id]: { heading: data.heading || '', nodes, characters } }));
                      setPreviewHeading(data.heading || '');
                      setPreviewNodes(nodes);
                      setPreviewCharacters(characters);
                      setPreviewSceneNumber(r.scene_number ?? null);
                      setPreviewOpen(true);
                    } catch (err) {
                      console.error('Failed to load scene preview', err);
                    }
                  }}>Preview</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AssignLocationModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        locations={locations}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        locationSearch={locationSearch}
        onSearchChange={setLocationSearch}
        showAddInline={showAddLocationInline}
        onToggleAddInline={setShowAddLocationInline}
        newLocationName={newLocationName}
        onNewLocationNameChange={setNewLocationName}
        newLocationUrl={newLocationUrl}
        onNewLocationUrlChange={setNewLocationUrl}
        onCreateLocation={handleCreateLocation}
        replaceExisting={replaceExisting}
        onReplaceExistingChange={setReplaceExisting}
        assigning={assigning}
        onApply={handleApplyLocation}
      />

      <AssignCastModal
        open={castOpen}
        onClose={() => setCastOpen(false)}
        castList={castList}
        selectedCastIds={selectedCastIds}
        onToggleCast={(id) => setSelectedCastIds(prev => {
          const next = new Set(prev);
          next.has(id) ? next.delete(id) : next.add(id);
          return next;
        })}
        castSearch={castSearch}
        onSearchChange={setCastSearch}
        showAddInline={showAddCastInline}
        onToggleAddInline={setShowAddCastInline}
        newCastName={newCastName}
        onNewCastNameChange={setNewCastName}
        onCreateCast={handleCreateCast}
        tagAllMentionsChecked={tagAllMentionsChecked}
        onTagAllMentionsChange={setTagAllMentionsChecked}
        assigning={assigningCast}
        onApply={handleApplyCast}
      />

      <ScenePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        heading={previewHeading}
        sceneNumber={previewSceneNumber}
        nodes={previewNodes}
        characters={previewCharacters}
      />

      <OmitConfirmDialog
        visible={deleteConfirmDialog.visible}
        count={deleteConfirmDialog.count}
        onClose={() => setDeleteConfirmDialog({ visible: false, count: 0, selectedIds: [] })}
        onConfirm={handleOmitConfirm}
      />

      {tooltip.visible && (
        <div style={{ position: 'fixed', left: tooltip.x, top: tooltip.y, zIndex: 60, transform: 'translate(-50%, -100%)' }}>
          <div className="bg-white text-black text-xs rounded px-2 py-1 shadow border pointer-events-none">{tooltip.text}</div>
        </div>
      )}

      {toast.visible && (
        <div className="fixed bottom-6 right-6 z-[70] animate-in slide-in-from-bottom-4">
          <div className={`rounded-lg px-6 py-4 shadow-lg border ${toast.type === 'success'
              ? 'bg-green-50 border-green-200 text-green-800'
              : 'bg-red-50 border-red-200 text-red-800'
            }`}>
            <div className="flex items-center gap-3">
              <span className="text-xl">{toast.type === 'success' ? '✓' : '✕'}</span>
              <span className="font-medium">{toast.message}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
