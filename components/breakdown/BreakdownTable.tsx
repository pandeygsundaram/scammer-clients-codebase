'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getScenePreview, getLocations, assignLocations, createLocation, getBreakdownLocations, getCast, createCast, assignCasts, getBreakdownCasts, tagAllMentions, deleteBreakdown, deleteBreakdownsMultiple } from '@/lib/breakdown/breakdown';
import { IoLocation, IoPeople, IoTrash } from 'react-icons/io5';

// Minimal local type for breakdown rows (matches `breakdown` table fields used by the UI)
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
  const [previewNodes, setPreviewNodes] = useState<Array<{ type: string; children?: any[] }> | null>(null);
  const [previewHeading, setPreviewHeading] = useState<string>('');
  const [previewCharacters, setPreviewCharacters] = useState<string[]>([]);
  const [previewSceneNumber, setPreviewSceneNumber] = useState<number | null>(null);
  const [previewCache, setPreviewCache] = useState<Record<string, { heading?: string; nodes?: any[]; characters?: string[] }>>({});
  const [tooltip, setTooltip] = useState<{ visible: boolean; text: string; x: number; y: number }>({ visible: false, text: '', x: 0, y: 0 });
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigningRowIds, setAssigningRowIds] = useState<string[]>([]);
  const [locations, setLocations] = useState<Array<{ id: string; name: string }>>([]);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [assigning, setAssigning] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [newLocationName, setNewLocationName] = useState('');
  const [newLocationUrl, setNewLocationUrl] = useState('');
  const [rowLocations, setRowLocations] = useState<Record<string, string>>({});
  
  // Cast assignment states
  const [castOpen, setCastOpen] = useState(false);
  const [assigningCastRowId, setAssigningCastRowId] = useState<string | null>(null);
  const [castList, setCastList] = useState<Array<{ id: string; name: string }>>([]);
  const [characterToCast, setCharacterToCast] = useState<Record<string, string>>({});
  const [assigningCast, setAssigningCast] = useState(false);
  const [castSearch, setCastSearch] = useState('');
  const [newCastName, setNewCastName] = useState('');
  const [showAddCastForm, setShowAddCastForm] = useState(false);
  const [newCastAge, setNewCastAge] = useState('');
  const [newCastGender, setNewCastGender] = useState('');
  const [newCastContact, setNewCastContact] = useState('');
  const [rowCasts, setRowCasts] = useState<Record<string, Array<{ castId: string; castName: string; characterName: string | null }>>>({});
  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({ visible: false, message: '', type: 'success' });
  const [deleting, setDeleting] = useState(false);
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{ visible: boolean; count: number; selectedIds: string[] }>({ visible: false, count: 0, selectedIds: [] });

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
          // ignore individual failures
          // eslint-disable-next-line no-console
          console.debug('prefetch preview failed for', r.id, err);
        }
      }
    })();
    return () => { mounted = false; };
  // we intentionally depend on rows only; previewCache checked inside loop to avoid refiring
  }, [rows]);

  // Initialize rowLocations with existing shoot locations on component mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const rowIds = rows.map(r => r.id);
      if (rowIds.length === 0) return;
      try {
        const locMap = await getBreakdownLocations(rowIds) as Record<string, string>;
        if (mounted) {
          setRowLocations(locMap);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.debug('failed to load breakdown locations', err);
      }
    })();
    return () => { mounted = false; };
  }, [rows]);

  // Initialize rowCasts with existing cast assignments on component mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      const rowIds = rows.map(r => r.id);
      if (rowIds.length === 0) return;
      try {
        const castMap = await getBreakdownCasts(rowIds) as Record<string, Array<{ castId: string; castName: string; characterName: string | null }>>;
        if (mounted) {
          setRowCasts(castMap);
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.debug('failed to load breakdown casts', err);
      }
    })();
    return () => { mounted = false; };
  }, [rows]);

  const toggle = (id: string) => {
    setSelected(s => ({ ...s, [id]: !s[id] }));
  };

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
            // open assign modal and fetch locations
            const selectedIds = Object.keys(selected).filter(k => selected[k]);
            setAssigningRowIds(selectedIds);
            setAssignOpen(true);
            try {
              const list = await getLocations() as any[];
              setLocations(Array.isArray(list) ? list : []);
              
              // get the location id for the single selected row
              const selectedRowId = selectedIds[0];
              const selectedRow = rows.find(r => r.id === selectedRowId);
              
              // pre-select the location if the row already has one assigned
              if (selectedRow?.shoot_location_id) {
                setSelectedLocation(selectedRow.shoot_location_id);
              } else {
                setSelectedLocation(null);
              }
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
              const selectedRowId = selectedIds[0];
              setAssigningCastRowId(selectedRowId);
              setCastOpen(true);
              try {
                const list = await getCast() as any[];
                setCastList(Array.isArray(list) ? list : []);
                
                // build character-to-cast mapping from existing assignments
                const currentCasts = rowCasts[selectedRowId] || [];
                const charToCastMap: Record<string, string> = {};
                for (const assignment of currentCasts) {
                  if (assignment.characterName) {
                    charToCastMap[assignment.characterName] = assignment.castId;
                  }
                }
                setCharacterToCast(charToCastMap);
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
            disabled={selectedCount === 0 || deleting}
            onClick={() => {
              const selectedIds = Object.keys(selected).filter(k => selected[k]);
              if (selectedIds.length === 0) return;
              
              // Show delete confirmation dialog
              setDeleteConfirmDialog({ visible: true, count: selectedIds.length, selectedIds });
            }}
          >
            <IoTrash className="text-sm" />
            <span>Delete</span>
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
                <td className="p-3 cursor-pointer hover:text-blue-600" onClick={() => window.location.href = `/breakdown/${r.id}/tag`}>{r.description?.toUpperCase() || r.scene_label?.toUpperCase()}</td>
                <td className="p-3 text-center">
                  <div className="inline-flex gap-1">
                    {/* show numeric badges for characters using previewCache */}
                    {previewCache[r.id] && Array.isArray(previewCache[r.id].characters) && previewCache[r.id].characters!.length > 0 ? (
                      previewCache[r.id].characters!.map((c, idx) => (
                        <div
                          key={idx}
                          className="bg-blue-50 text-blue-600 rounded px-1 text-xs cursor-pointer"
                          onMouseEnter={(e) => {
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            const centerX = rect.left + rect.width / 2;
                            // position tooltip slightly above the badge
                            setTooltip({ visible: true, text: `${idx+1}: ${c}`, x: centerX, y: rect.top - 8 });
                          }}
                          onMouseLeave={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                          onFocus={(e) => {
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            const centerX = rect.left + rect.width / 2;
                            setTooltip({ visible: true, text: `${idx+1}: ${c}`, x: centerX, y: rect.top - 8 });
                          }}
                          onBlur={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                          tabIndex={0}
                          role="button"
                        >{idx+1}</div>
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
                      // use cache if available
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
                      // cache it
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

      {assignOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-12">
          <div className="absolute inset-0 bg-black/30" onClick={() => setAssignOpen(false)} />
          <div className="relative bg-white rounded-lg max-w-lg w-full mx-6 p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <IoLocation className="text-blue-600" />
                <span>Assign Location</span>
              </h3>
              <div className="text-sm text-gray-600 space-y-2">
                <div>
                  <span className="font-medium">Scene(s): </span>
                  {assigningRowIds.map(rid => {
                    const row = rows.find(r => r.id === rid);
                    return row ? `Scene ${row.scene_number}` : '';
                  }).join(', ')}
                </div>
                {assigningRowIds.map(rid => {
                  const row = rows.find(r => r.id === rid);
                  const currentLoc = rowLocations[rid];
                  return (
                    <div key={rid}>
                      <span className="font-medium">Current location: </span>
                      <span>{currentLoc || 'None'}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="mb-4 border-t pt-4">
              <label className="block text-sm text-gray-700 mb-2">Search locations</label>
              <input className="w-full border rounded px-3 py-2" placeholder="Search by name" value={locationSearch} onChange={(e) => setLocationSearch(e.target.value)} />
            </div>
            <div className="mb-4 max-h-40 overflow-auto border rounded">
              {locations.filter(l => l.name.toLowerCase().includes(locationSearch.toLowerCase())).map(loc => (
                <label key={loc.id} className={`p-3 hover:bg-gray-50 flex items-center gap-3 cursor-pointer ${selectedLocation === loc.id ? 'bg-blue-50' : ''}`}>
                  <input
                    type="radio"
                    name="location"
                    value={loc.id}
                    checked={selectedLocation === loc.id}
                    onChange={() => setSelectedLocation(loc.id)}
                    className="cursor-pointer"
                  />
                  <span>{loc.name}</span>
                </label>
              ))}
              {locations.length === 0 && <div className="p-3 text-sm text-gray-500">No locations</div>}
            </div>

            <div className="mb-4 border-t pt-4">
              <label className="block text-sm font-semibold mb-2">Create new location</label>
              <input className="w-full border rounded px-3 py-2 mb-2" placeholder="Location name" value={newLocationName} onChange={(e) => setNewLocationName(e.target.value)} />
              <input className="w-full border rounded px-3 py-2 mb-2" placeholder="Google map URL" value={newLocationUrl} onChange={(e) => setNewLocationUrl(e.target.value)} />
              <div className="flex items-center gap-3">
                <button className={`cursor-pointer px-4 py-2 bg-blue-600 text-white rounded ${!newLocationName ? 'opacity-60 cursor-not-allowed' : ''}`} disabled={!newLocationName} onClick={async () => {
                  try {
                    const created = await createLocation(newLocationName, newLocationUrl) as any;
                    // add to locations list and select
                    setLocations(prev => [{ id: created.id, name: created.name }, ...prev]);
                    setSelectedLocation(created.id);
                    setNewLocationName('');
                    setNewLocationUrl('');
                  } catch (err) {
                    console.error('Create location failed', err);
                  }
                }}>Add & Select</button>
                <div className="text-sm text-gray-500">or select from existing above</div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3">
              <button className="cursor-pointer px-4 py-2 bg-gray-100 rounded" onClick={() => setAssignOpen(false)}>Cancel</button>
              <button
                className={`cursor-pointer px-4 py-2 bg-blue-600 text-white rounded ${!selectedLocation ? 'opacity-60 cursor-not-allowed' : ''}`}
                disabled={!selectedLocation || assigning}
                onClick={async () => {
                  if (!selectedLocation || assigningRowIds.length === 0) return;
                  try {
                    setAssigning(true);
                    await assignLocations(assigningRowIds, selectedLocation);
                    
                    // find the location name for the selected location
                    const selectedLocName = locations.find(l => l.id === selectedLocation)?.name || '';
                    
                    // update rowLocations state to reflect the new assignments
                    setRowLocations(prev => {
                      const updated = { ...prev };
                      for (const id of assigningRowIds) {
                        updated[id] = selectedLocName;
                      }
                      return updated;
                    });
                    
                    setAssignOpen(false);
                    setAssigning(false);
                    // clear selection
                    setSelected({});
                    setAssigningRowIds([]);
                  } catch (err) {
                    console.error('Assign failed', err);
                    setAssigning(false);
                  }
                }}
              >Assign</button>
            </div>
          </div>
        </div>
      )}

      {castOpen && !showAddCastForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 overflow-auto">
          <div className="absolute inset-0 bg-black/30" onClick={() => setCastOpen(false)} />
          <div className="relative bg-white rounded-lg max-w-2xl w-full mx-6 p-6 my-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <IoPeople className="text-blue-600" />
                <span>Assign Cast to Characters</span>
              </h3>
              <div className="text-sm text-gray-600">
                <span className="font-medium">Scene: </span>
                {assigningCastRowId && (() => {
                  const row = rows.find(r => r.id === assigningCastRowId);
                  return row ? `Scene ${row.scene_number}` : '';
                })()}
              </div>
            </div>

            {/* Characters list with cast assignment */}
            <div className="mb-4 border-t pt-4">
              <h4 className="text-sm font-semibold mb-3">Characters in this scene:</h4>
              {assigningCastRowId && previewCache[assigningCastRowId]?.characters && previewCache[assigningCastRowId].characters!.length > 0 ? (
                <div className="space-y-3">
                  {previewCache[assigningCastRowId].characters!.map((character, idx) => (
                    <div key={idx} className="border rounded p-3 bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-sm">{character}</div>
                        <div className="flex items-center gap-2">
                          {characterToCast[character] && (
                            <>
                              <button 
                                className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                onClick={async () => {
                                  const castId = characterToCast[character];
                                  const row = rows.find(r => r.id === assigningCastRowId);
                                  if (!row?.screenplay_id || !castId) return;
                                  
                                  try {
                                    await tagAllMentions(row.screenplay_id, character, castId);
                                    // Refresh cast data for all rows
                                    const rowIds = rows.map(r => r.id);
                                    const castMap = await getBreakdownCasts(rowIds) as Record<string, Array<{ castId: string; castName: string; characterName: string | null }>>;
                                    setRowCasts(castMap);
                                    setToast({ visible: true, message: `Tagged all mentions of "${character}" across all scenes!`, type: 'success' });
                                    setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
                                  } catch (err) {
                                    console.error('Tag all mentions failed', err);
                                    setToast({ visible: true, message: 'Failed to tag all mentions', type: 'error' });
                                    setTimeout(() => setToast({ visible: false, message: '', type: 'error' }), 3000);
                                  }
                                }}
                                title="Assign this cast member to all scenes where this character appears"
                              >
                                <span>🏷️</span>
                                <span>Tag All Mentions</span>
                              </button>
                              <button 
                                className="text-xs text-red-600 hover:underline"
                                onClick={() => {
                                  setCharacterToCast(prev => {
                                    const updated = { ...prev };
                                    delete updated[character];
                                    return updated;
                                  });
                                }}
                              >
                                Clear
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <select
                        className="w-full border rounded px-3 py-2 text-sm"
                        value={characterToCast[character] || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            setCharacterToCast(prev => ({ ...prev, [character]: e.target.value }));
                          }
                        }}
                      >
                        <option value="">Select cast member...</option>
                        {castList.map(cast => (
                          <option key={cast.id} value={cast.id}>{cast.name}</option>
                        ))}
                      </select>
                      {characterToCast[character] && (
                        <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                          <span>✓</span>
                          <span>Assigned to {castList.find(c => c.id === characterToCast[character])?.name}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500 py-4">No characters detected in this scene</div>
              )}
            </div>

            {/* Add new cast button */}
            <div className="mb-4 border-t pt-4">
              <button 
                className="cursor-pointer px-4 py-2 bg-green-600 text-white rounded text-sm"
                onClick={() => setShowAddCastForm(true)}
              >
                + Add New Cast Member
              </button>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 border-t pt-4">
              <button className="cursor-pointer px-4 py-2 bg-gray-100 rounded" onClick={() => {
                setCastOpen(false);
                setCharacterToCast({});
              }}>Cancel</button>
              <button
                className={`cursor-pointer px-4 py-2 bg-blue-600 text-white rounded ${Object.keys(characterToCast).length === 0 ? 'opacity-60 cursor-not-allowed' : ''}`}
                disabled={Object.keys(characterToCast).length === 0 || assigningCast}
                onClick={async () => {
                  if (!assigningCastRowId) return;
                  const assignments = Object.entries(characterToCast).map(([characterName, castId]) => ({
                    castId,
                    characterName
                  }));
                  if (assignments.length === 0) return;
                  try {
                    setAssigningCast(true);
                    await assignCasts(assigningCastRowId, assignments);
                    
                    // update rowCasts state to reflect the new assignments
                    const assignmentDetails = assignments.map(a => ({
                      castId: a.castId,
                      castName: castList.find(c => c.id === a.castId)?.name || '',
                      characterName: a.characterName
                    }));
                    
                    setRowCasts(prev => ({
                      ...prev,
                      [assigningCastRowId]: assignmentDetails
                    }));
                    
                    setCastOpen(false);
                    setAssigningCast(false);
                    setCharacterToCast({});
                    // clear selection
                    setSelected({});
                    setAssigningCastRowId(null);
                  } catch (err) {
                    console.error('Assign cast failed', err);
                    setAssigningCast(false);
                  }
                }}
              >Assign Cast</button>
            </div>
          </div>
        </div>
      )}

      {showAddCastForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-12 overflow-auto">
          <div className="absolute inset-0 bg-black/30" onClick={() => setShowAddCastForm(false)} />
          <div className="relative bg-white rounded-lg max-w-lg w-full mx-6 p-6 my-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <IoPeople className="text-blue-600" />
                <span>Add New Cast Member</span>
              </h3>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input 
                  className="w-full border rounded px-3 py-2" 
                  placeholder="Cast member name" 
                  value={newCastName} 
                  onChange={(e) => setNewCastName(e.target.value)} 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Age</label>
                <input 
                  type="number"
                  className="w-full border rounded px-3 py-2" 
                  placeholder="Age" 
                  value={newCastAge} 
                  onChange={(e) => setNewCastAge(e.target.value)} 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Gender</label>
                <select 
                  className="w-full border rounded px-3 py-2"
                  value={newCastGender}
                  onChange={(e) => setNewCastGender(e.target.value)}
                >
                  <option value="">Select gender...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Contact Info</label>
                <input 
                  className="w-full border rounded px-3 py-2" 
                  placeholder="Phone or email" 
                  value={newCastContact} 
                  onChange={(e) => setNewCastContact(e.target.value)} 
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6 border-t pt-4">
              <button 
                className="cursor-pointer px-4 py-2 bg-gray-100 rounded" 
                onClick={() => {
                  setShowAddCastForm(false);
                  setNewCastName('');
                  setNewCastAge('');
                  setNewCastGender('');
                  setNewCastContact('');
                }}
              >
                Cancel
              </button>
              <button 
                className={`cursor-pointer px-4 py-2 bg-blue-600 text-white rounded ${!newCastName ? 'opacity-60 cursor-not-allowed' : ''}`} 
                disabled={!newCastName} 
                onClick={async () => {
                  try {
                    const created = await createCast(
                      newCastName, 
                      newCastAge ? parseInt(newCastAge) : undefined,
                      newCastGender || undefined,
                      newCastContact || undefined
                    ) as any;
                    // add to cast list
                    setCastList(prev => [{ id: created.id, name: created.name }, ...prev]);
                    setShowAddCastForm(false);
                    setNewCastName('');
                    setNewCastAge('');
                    setNewCastGender('');
                    setNewCastContact('');
                  } catch (err) {
                    console.error('Create cast failed', err);
                  }
                }}
              >
                Add Cast Member
              </button>
            </div>
          </div>
        </div>
      )}

      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-6">
          <div className="absolute inset-0 bg-black/30" onClick={() => setPreviewOpen(false)} />
          <div className="relative bg-white rounded-lg max-w-5xl w-full mx-6 h-[calc(100vh-48px)] overflow-hidden flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{previewHeading} {previewSceneNumber ? <span className="text-sm text-gray-500">— Scene {previewSceneNumber}</span> : null}</h3>
                <div className="text-sm text-gray-500">Scene preview (read-only)</div>
              </div>
              <div>
                <button onClick={() => setPreviewOpen(false)} className="cursor-pointer text-sm text-gray-500">Close</button>
              </div>
            </div>
            <div className="p-6 flex-1 overflow-auto">
              {previewNodes ? (
                <div className="max-w-full break-words box-border">
                  {previewNodes.map((n: any, idx: number) => {
                    const text = (n.children || []).map((c: any) => c.text).join('\n');
                    if (n.type === 'scene') {
                      return (
                        <div key={n.id || idx} className="relative flex items-start mt-8 mb-4 tracking-wider" style={{ minHeight: 32 }}>
                          <div className="scene-text px-8" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{text}</div>
                        </div>
                      );
                    }
                    if (n.type === 'character') {
                      return <div key={n.id || idx} className="uppercase text-center mb-1 mt-4 font-medium tracking-wide w-full">{text}</div>;
                    }
                    if (n.type === 'parenthetical') {
                      return <div key={n.id || idx} className="text-sm text-center mb-1 italic relative mx-auto max-w-md">({text})</div>;
                    }
                    if (n.type === 'dialogue') {
                      return <div key={n.id || idx} className="text-left mb-4 px-6 sm:px-24">{text}</div>;
                    }
                    if (n.type === 'transition') {
                      return <div key={n.id || idx} className="uppercase text-right mb-4 mt-4 font-medium tracking-wide px-6 sm:px-16">{text}</div>;
                    }
                    return <div key={n.id || idx} className="mb-4 px-6 sm:px-16">{text}</div>;
                  })}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No preview available</div>
              )}
            </div>
          </div>
        </div>
      )}
      {tooltip.visible && (
        <div style={{ position: 'fixed', left: tooltip.x, top: tooltip.y, zIndex: 60, transform: 'translate(-50%, -100%)' }}>
          <div className="bg-white text-black text-xs rounded px-2 py-1 shadow border pointer-events-none">{tooltip.text}</div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmDialog.visible && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Scenes</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete {deleteConfirmDialog.count} scene{deleteConfirmDialog.count > 1 ? 's' : ''}? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmDialog({ visible: false, count: 0, selectedIds: [] })}
                className="px-4 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  setDeleteConfirmDialog({ visible: false, count: 0, selectedIds: [] });
                  setDeleting(true);
                  try {
                    const selectedIds = deleteConfirmDialog.selectedIds;
                    if (selectedIds.length === 1) {
                      // Single deletion
                      await deleteBreakdown(selectedIds[0]);
                      setToast({ visible: true, message: `Scene deleted successfully`, type: 'success' });
                    } else {
                      // Batch deletion
                      await deleteBreakdownsMultiple(selectedIds);
                      setToast({ visible: true, message: `${selectedIds.length} scenes deleted successfully`, type: 'success' });
                    }
                    
                    // Check if all breakdowns are deleted
                    const remainingCount = rows.length - selectedIds.length;
                    if (remainingCount === 0) {
                      // Navigate to breakdown page if all deleted
                      setTimeout(() => router.push(`/breakdown/${movieId}`), 1000);
                    } else {
                      // Clear selection and refresh
                      setSelected({});
                      window.location.reload();
                    }
                  } catch (err) {
                    const errorMsg = err instanceof Error ? err.message : 'Failed to delete scenes';
                    setToast({ visible: true, message: errorMsg, type: 'error' });
                    console.error('Failed to delete scenes:', err);
                  } finally {
                    setDeleting(false);
                  }
                }}
                disabled={deleting}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
      
      {toast.visible && (
        <div className="fixed bottom-6 right-6 z-[70] animate-in slide-in-from-bottom-4">
          <div className={`rounded-lg px-6 py-4 shadow-lg border ${
            toast.type === 'success' 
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
