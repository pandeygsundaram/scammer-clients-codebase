'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { getScenePreview, getLocations, assignLocations, createLocation, updateLocation, deleteLocation, connectElementsToBreakdowns, omitBreakdown, createBreakdownScene, createSubscene, updateBreakdownScene, duplicateBreakdownScene, saveColumnPreferences, saveSceneNote, createBreakdownFromScreenplay } from '@/lib/breakdown/breakdown';
import type { CreatedLocation } from '@/lib/breakdown/breakdown';
import { getAllScreenplays } from '@/lib/screenplay/screenplay';
import { resolveProjectColor } from '@/lib/constants/projectColors';
import { IoLocation, IoPeople, IoTrash } from 'react-icons/io5';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import { Search, X, Plus, MoreHorizontal, MoreVertical, Printer, Download, Settings, FileText, FilePlus, Pencil, Copy, Layers, Slash, Eye, RefreshCw, StickyNote, Truck } from 'lucide-react';
import AssignLocationModal from './AssignLocationModal';
import { LocationIcon } from './locationIcons';
import { htmlToText } from '@/lib/richText';
import WriteSceneModal from './WriteSceneModal';
import EditSceneModal from './EditSceneModal';
import AssignElementsModal, { type AssignableElement } from './AssignElementsModal';
import OmitConfirmDialog from './OmitConfirmDialog';
import ScenePreviewModal from './ScenePreviewModal';
import CustomizeColumnsModal, { type ColumnKey } from './CustomizeColumnsModal';
import type { CustomElement } from '@/types/breakdown';

import SelectScenesModal from './SelectScenesModal';
import BreakdownNotesModal from './BreakdownNotesModal';

const DEFAULT_COLUMNS: Record<ColumnKey, boolean> = {
  intExt: true,
  dayNight: true,
  description: true,
  castId: true,
  shootLocation: true,
  crewId: true,
  rentalId: false,
  notes: true,
  preview: true,
};

// Maps frontend ColumnKey ↔ backend column name
const COLUMN_TO_API: Record<ColumnKey, string> = {
  intExt: 'scene_heading',
  dayNight: 'time_of_day',
  description: 'description',
  castId: 'cast',
  shootLocation: 'shoot_location',
  crewId: 'crew_id',
  rentalId: 'rental_id',
  notes: 'notes',
  preview: 'preview',
};
const API_TO_COLUMN = Object.fromEntries(
  Object.entries(COLUMN_TO_API).map(([k, v]) => [v, k as ColumnKey])
) as Record<string, ColumnKey>;

function columnsFromApi(apiCols: string[], hasPreference = false): Record<ColumnKey, boolean> {
  // An empty list means "everything hidden" only when a preference row exists;
  // otherwise the user has never chosen and gets the defaults.
  if (!apiCols.length) {
    return hasPreference
      ? Object.fromEntries((Object.keys(DEFAULT_COLUMNS) as ColumnKey[]).map(k => [k, false])) as Record<ColumnKey, boolean>
      : { ...DEFAULT_COLUMNS };
  }
  const result = Object.fromEntries(
    (Object.keys(DEFAULT_COLUMNS) as ColumnKey[]).map(k => [k, false])
  ) as Record<ColumnKey, boolean>;
  let recognized = 0;
  for (const col of apiCols) {
    const key = API_TO_COLUMN[col];
    if (key) { result[key] = true; recognized++; }
  }
  // Nothing matched: the stored names use a vocabulary we don't know, so fall
  // back to the defaults rather than rendering a table with no columns.
  if (!recognized) return { ...DEFAULT_COLUMNS };
  return result;
}

function columnsToApi(cols: Record<ColumnKey, boolean>): string[] {
  return (Object.keys(cols) as ColumnKey[])
    .filter(k => cols[k])
    .map(k => COLUMN_TO_API[k]);
}

type RowLocationInfo = { id: string; name: string; set_name?: string | null; city?: string | null; state?: string | null; icon?: string | null };

type BreakdownRow = {
  id: string;
  screenplay_id?: string;
  scene_number: number;
  scene_label?: string | null;
  description?: string | null;
  shoot_location_id?: string | null;
  shoot_location?: { id: string; name: string; set_name?: string | null; city?: string | null; state?: string | null } | null;
  shoot_locations?: Array<{ id: string; name: string; set_name?: string | null; city?: string | null; state?: string | null; icon?: string | null }>;
  pages?: string | null;
  elements_count?: number | null;
  notes?: string | null;
  preview_url?: string | null;
  is_omitted?: boolean;
  scene_heading?: string | null;
  time_of_day?: string | null;
  synopsis?: string | null;
  scene_description?: string | null;
  cast_ids?: string[];
  scene_suffix?: string | null;
  assigned_casts?: { id: string; cast_id: { id: string; name: string | null; image: string | null; subdepartment?: string | null } | null; character_name?: string | null }[];
  character_names?: string[];
  elements?: { id: string; cast_id?: string | null; element_number?: number | null; name?: string | null; assigned_cast?: { id?: string; name?: string | null; image?: string | null } | null }[];
  cast_elements?: ElementBadge[];
  crew_elements?: ElementBadge[];
  rental_elements?: ElementBadge[];
};

type ElementBadge = { id: string; cast_id?: string | null; element_number?: number | null; name?: string | null; assigned_cast?: { id?: string; name?: string | null; image?: string | null; subdepartment?: string | null } | null };

type Props = {
  rows: BreakdownRow[];
  movieId: string;
  omittedFilter?: 'all' | 'active' | 'omitted';
  savedColumns?: string[];
  hasColumnPreference?: boolean;
};

export default function BreakdownTable({ rows, movieId, omittedFilter = 'all', savedColumns = [], hasColumnPreference = false }: Props) {
  const router = useRouter();
  const [showWriteScene, setShowWriteScene] = useState(false);
  const [addSceneAfterId, setAddSceneAfterId] = useState<string | null>(null);
  const [editDetailsRow, setEditDetailsRow] = useState<BreakdownRow | null>(null);
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);
  const [showSelectScenes, setShowSelectScenes] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const nextSceneNumber = Math.max(0, ...rows.map(r => r.scene_number)) + 1;
  const screenplayId = rows[0]?.screenplay_id ?? '';
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const allSelected = rows.length > 0 && rows.every(r => selected[r.id]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewNodes, setPreviewNodes] = useState<CustomElement[]>([]);
  const [previewHeading, setPreviewHeading] = useState<string>('');
  const [previewCharacters, setPreviewCharacters] = useState<string[]>([]);
  const [previewSceneNumber, setPreviewSceneNumber] = useState<number | null>(null);
  const [previewCache, setPreviewCache] = useState<Record<string, { heading?: string; nodes?: CustomElement[]; characters?: string[] }>>({});
  const prefetchedIds = useRef<Set<string>>(new Set());
  const [tooltip, setTooltip] = useState<{ visible: boolean; text: string; x: number; y: number; image?: string | null; subdepartment?: string | null }>({ visible: false, text: '', x: 0, y: 0 });

  // Location assignment state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigningRowIds, setAssigningRowIds] = useState<string[]>([]);
  const [locations, setLocations] = useState<Array<{
    id: string;
    name: string;
    set_name?: string | null;
    city?: string | null;
    state?: string | null;
    address?: string | null;
    pincode?: string | null;
    google_map_url?: string | null;
    icon?: string | null;
  }>>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [assigning, setAssigning] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [newLocationName, setNewLocationName] = useState('');
  const [newLocationUrl, setNewLocationUrl] = useState('');
  const [showAddLocationInline, setShowAddLocationInline] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [rowLocations, setRowLocations] = useState<Record<string, RowLocationInfo[]>>({});
  const [locationTooltip, setLocationTooltip] = useState<{ visible: boolean; x: number; y: number; locations: RowLocationInfo[] }>({ visible: false, x: 0, y: 0, locations: [] });
  const [savingLocationId, setSavingLocationId] = useState<string | null>(null);
  const [deletingLocationId, setDeletingLocationId] = useState<string | null>(null);

  // Cast assignment state
  const [castOpen, setCastOpen] = useState(false);
  const [assigningCastRowId, setAssigningCastRowId] = useState<string | null>(null);
  const [castList, setCastList] = useState<AssignableElement[]>([]);
  const [castListLoading, setCastListLoading] = useState(false);
  const [selectedCastIds, setSelectedCastIds] = useState<Set<string>>(new Set());
  const [assigningCast, setAssigningCast] = useState(false);
  const [castSearch, setCastSearch] = useState('');

  // Crew assignment state
  const [crewOpen, setCrewOpen] = useState(false);
  const [assigningCrewRowId, setAssigningCrewRowId] = useState<string | null>(null);
  const [crewList, setCrewList] = useState<AssignableElement[]>([]);
  const [crewListLoading, setCrewListLoading] = useState(false);
  const [selectedCrewIds, setSelectedCrewIds] = useState<Set<string>>(new Set());
  const [crewSearch, setCrewSearch] = useState('');
  const [assigningCrew, setAssigningCrew] = useState(false);

  // Rental agency assignment state
  const [rentalOpen, setRentalOpen] = useState(false);
  const [assigningRentalRowId, setAssigningRentalRowId] = useState<string | null>(null);
  const [rentalList, setRentalList] = useState<AssignableElement[]>([]);
  const [rentalListLoading, setRentalListLoading] = useState(false);
  const [selectedRentalIds, setSelectedRentalIds] = useState<Set<string>>(new Set());
  const [rentalSearch, setRentalSearch] = useState('');
  const [assigningRental, setAssigningRental] = useState(false);

  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
const [searchQuery, setSearchQuery] = useState('');
  const [rowMenuId, setRowMenuId] = useState<string | null>(null);
  const [rowMenuPos, setRowMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const rowMenuRef = useRef<HTMLDivElement>(null);
  const [showCustomizeColumns, setShowCustomizeColumns] = useState(false);
  const [notesRow, setNotesRow] = useState<BreakdownRow | null>(null);
  const [rowNotes, setRowNotes] = useState<Record<string, string>>({});
  const initialColumns = useMemo(
    () => columnsFromApi(savedColumns, hasColumnPreference),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>(initialColumns);

  const handleColumnChange = (key: ColumnKey, value: boolean) => {
    setVisibleColumns(prev => ({ ...prev, [key]: value }));
  };

  const [toast, setToast] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({ visible: false, message: '', type: 'success' });

  // Persist column preferences from an effect, never from inside the state
  // updater: React can replay an updater during render, which fired the server
  // action mid-render ("Cannot update a component (Router) while rendering…")
  // and issued the request twice. Comparing against the last persisted set also
  // keeps StrictMode's double-mounted effect from saving on load, and the delay
  // collapses several quick toggles into one request.
  const lastSavedColumnsRef = useRef(columnsToApi(initialColumns).join(','));
  useEffect(() => {
    if (!screenplayId) return;
    const serialized = columnsToApi(visibleColumns).join(',');
    if (serialized === lastSavedColumnsRef.current) return;
    const t = setTimeout(() => {
      lastSavedColumnsRef.current = serialized;
      saveColumnPreferences(screenplayId, columnsToApi(visibleColumns)).catch(() => {
        // Let the next change retry, and tell the user it did not stick.
        lastSavedColumnsRef.current = '';
        setToast({ visible: true, message: 'Could not save column preferences.', type: 'error' });
        setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
      });
    }, 400);
    return () => clearTimeout(t);
  }, [visibleColumns, screenplayId]);

  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{ visible: boolean; count: number; selectedIds: string[] }>({ visible: false, count: 0, selectedIds: [] });
  const [omittedIds, setOmittedIds] = useState<Set<string>>(
    () => new Set(rows.filter(r => r.is_omitted).map(r => r.id))
  );

  // Sync Project modal state
  type ScreenplayItem = { id: string; title: string; updated_at?: string | null; created_at?: string | null; version?: number | null; color?: string | null };
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncScreenplays, setSyncScreenplays] = useState<ScreenplayItem[] | null>(null);
  const [syncSelectedId, setSyncSelectedId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!syncModalOpen) return;
    let mounted = true;
    setSyncScreenplays(null);
    setSyncSelectedId(null);
    (async () => {
      try {
        const list = await getAllScreenplays({ movieId });
        if (!mounted) return;
        const arr = Array.isArray(list) ? list : (list ? [list] : []);
        setSyncScreenplays(arr as ScreenplayItem[]);
        if (arr.length > 0) setSyncSelectedId((arr[0] as ScreenplayItem).id);
      } catch {
        if (mounted) setSyncScreenplays([]);
      }
    })();
    return () => { mounted = false; };
  }, [syncModalOpen, movieId]);

  const handleSyncConfirm = async () => {
    const pickId = syncSelectedId || (syncScreenplays && syncScreenplays[0]?.id) || null;
    if (!pickId) return;
    setSyncing(true);
    try {
      await createBreakdownFromScreenplay(pickId);
      setSyncModalOpen(false);
      router.refresh();
      setToast({ visible: true, message: 'Script synced successfully', type: 'success' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } catch {
      setToast({ visible: true, message: 'Failed to sync script. Please try again.', type: 'error' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } finally {
      setSyncing(false);
    }
  };

  // Prefetch preview characters for all scenes so badges are available immediately
  useEffect(() => {
    let mounted = true;
    (async () => {
      for (const r of rows) {
        if (!mounted) return;
        if (prefetchedIds.current.has(r.id)) continue;
        prefetchedIds.current.add(r.id);
        try {
          const data = await getScenePreview(r.id as string);
          if (!data) continue;
          const nodes = Array.isArray(data.nodes) ? data.nodes : [];
          const characters = Array.isArray(data.characters) ? data.characters : [];
          if (!mounted) return;
          setPreviewCache((prev) => ({ ...prev, [r.id]: { heading: data.heading || '', nodes, characters } }));
        } catch {
          // silently skip prefetch failure
        }
      }
    })();
    return () => { mounted = false; };
  }, [rows]);

  // Initialize rowLocations from shoot_locations in row data
  useEffect(() => {
    const locMap: Record<string, RowLocationInfo[]> = {};
    for (const r of rows) {
      if (r.shoot_locations && r.shoot_locations.length > 0) {
        locMap[r.id] = r.shoot_locations;
      }
    }
    setRowLocations(locMap);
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

  const handleCreateLocation = async (opts: { name: string; set_name?: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }) => {
    try {
      const created = await createLocation(opts.name, opts.google_map_url, opts.address, opts.city, opts.state, opts.pincode, opts.set_name, opts.icon) as CreatedLocation;
      setLocations(prev => [...prev, {
        id: created.id,
        name: created.name,
        set_name: opts.set_name ?? null,
        city: created.city,
        state: created.state,
        address: opts.address ?? null,
        pincode: opts.pincode ?? null,
        google_map_url: opts.google_map_url ?? null,
        icon: opts.icon ?? null,
      }]);
      setSelectedLocations(prev => [...prev, created.id]);
      setNewLocationName('');
      setNewLocationUrl('');
      setShowAddLocationInline(false);
      router.refresh();
    } catch (err) {
      console.error('Create location failed', err);
    }
  };

  const handleUpdateLocation = async (
    locationId: string,
    opts: { name: string; set_name?: string; address?: string; city?: string; state?: string; pincode?: string; google_map_url?: string; icon?: string }
  ) => {
    try {
      setSavingLocationId(locationId);
      const updated = await updateLocation(locationId, {
        name: opts.name,
        set_name: opts.set_name,
        address: opts.address,
        city: opts.city,
        state: opts.state,
        pincode: opts.pincode,
        google_map_url: opts.google_map_url,
        icon: opts.icon,
      }) as CreatedLocation;
      setLocations(prev => prev.map((location) => (
        location.id === locationId
          ? {
            ...location,
            name: updated.name,
            set_name: opts.set_name ?? null,
            city: updated.city ?? opts.city ?? null,
            state: updated.state ?? opts.state ?? null,
            address: opts.address ?? null,
            pincode: opts.pincode ?? null,
            google_map_url: opts.google_map_url ?? null,
            icon: opts.icon ?? null,
          }
          : location
      )));
      if (selectedLocations.includes(locationId)) {
        setRowLocations(prev => {
          const next = { ...prev };
          for (const rowId of assigningRowIds) {
            next[rowId] = (next[rowId] ?? []).map(l =>
              l.id === locationId
                ? { ...l, name: updated.name, city: updated.city ?? opts.city ?? null, state: updated.state ?? opts.state ?? null }
                : l
            );
          }
          return next;
        });
      }
      router.refresh();
    } catch (err) {
      console.error('Update location failed', err);
    } finally {
      setSavingLocationId(null);
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    try {
      setDeletingLocationId(locationId);
      await deleteLocation(locationId);
      setLocations(prev => prev.filter((location) => location.id !== locationId));
      if (selectedLocations.includes(locationId)) setSelectedLocations(prev => prev.filter(id => id !== locationId));
      router.refresh();
    } catch (err) {
      console.error('Delete location failed', err);
    } finally {
      setDeletingLocationId(null);
    }
  };

  const handleApplyLocation = async () => {
    if (selectedLocations.length === 0 || assigningRowIds.length === 0) return;
    try {
      setAssigning(true);
      await assignLocations(assigningRowIds, selectedLocations);
      const selectedLocs: RowLocationInfo[] = selectedLocations
        .map(id => locations.find(l => l.id === id))
        .filter((l): l is NonNullable<typeof l> => !!l)
        .map(l => ({ id: l.id, name: l.name, set_name: l.set_name, city: l.city, state: l.state, icon: l.icon }));
      setRowLocations(prev => {
        const updated = { ...prev };
        for (const id of assigningRowIds) updated[id] = selectedLocs;
        return updated;
      });
      setAssignOpen(false);
      setAssigning(false);
      setSelected({});
      setAssigningRowIds([]);
      router.refresh();
    } catch (err) {
      console.error('Assign failed', err);
      setAssigning(false);
    }
  };

  const handleApplyCast = async () => {
    if (!assigningCastRowId) return;
    try {
      setAssigningCast(true);
      await connectElementsToBreakdowns(Array.from(selectedCastIds), [assigningCastRowId]);
      setCastOpen(false);
      setSelected({});
      setAssigningCastRowId(null);
      setToast({ visible: true, message: 'Cast assigned successfully', type: 'success' });
      router.refresh();
    } catch (err) {
      console.error('Assign cast failed', err);
      setToast({ visible: true, message: 'Failed to assign cast. Please try again.', type: 'error' });
    } finally {
      setAssigningCast(false);
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    }
  };

  const handleOmitConfirm = async () => {
    const selectedIds = deleteConfirmDialog.selectedIds;
    setDeleteConfirmDialog({ visible: false, count: 0, selectedIds: [] });
    try {
      await Promise.all(selectedIds.map(id => omitBreakdown(id, true)));
      setOmittedIds(prev => new Set([...prev, ...selectedIds]));
      setSelected({});
      const msg = selectedIds.length === 1
        ? 'Scene marked as omitted'
        : `${selectedIds.length} scenes marked as omitted`;
      setToast({ visible: true, message: msg, type: 'success' });
    } catch (err) {
      console.error('Failed to omit scene(s)', err);
      setToast({ visible: true, message: 'Failed to omit scene. Please try again.', type: 'error' });
    }
    setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
  };

  const escHtml = (s: string | number) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const handlePrint = () => {
    setMoreMenuOpen(false);
    const win = window.open('', '_blank', 'width=1100,height=800');
    if (!win) return;
    const ths = [
      'Scene #',
      ...(visibleColumns.intExt ? ['INT/EXT'] : []),
      ...(visibleColumns.dayNight ? ['Day/Night'] : []),
      ...(visibleColumns.description ? ['Description'] : []),
      ...(visibleColumns.castId ? ['Cast ID'] : []),
      ...(visibleColumns.shootLocation ? ['Location'] : []),
      ...(visibleColumns.crewId ? ['Crew ID'] : []),
      ...(visibleColumns.rentalId ? ['Rental ID'] : []),
      ...(visibleColumns.notes ? ['Notes'] : []),
    ].map(h => `<th style="border:1px solid #ddd;padding:8px;background:#f3f4f6;text-align:left">${h}</th>`).join('');
    const badgeLabel = (list?: ElementBadge[]) =>
      (list ?? []).map(el => el.element_number ?? el.assigned_cast?.name ?? el.cast_id ?? el.name).filter(Boolean).join(', ') || '—';
    const trs = filteredRows.map(r => {
      const tds = [
        `${r.scene_number}${r.scene_suffix ?? ''}`,
        ...(visibleColumns.intExt ? [r.scene_heading || '—'] : []),
        ...(visibleColumns.dayNight ? [r.time_of_day || '—'] : []),
        ...(visibleColumns.description ? [r.description || '—'] : []),
        ...(visibleColumns.castId ? [badgeLabel(r.cast_elements)] : []),
        ...(visibleColumns.shootLocation ? [(rowLocations[r.id] ?? []).map(l => l.name).join(', ') || '—'] : []),
        ...(visibleColumns.crewId ? [badgeLabel(r.crew_elements)] : []),
        ...(visibleColumns.rentalId ? [badgeLabel(r.rental_elements)] : []),
        ...(visibleColumns.notes ? [htmlToText(r.notes) || '—'] : []),
      ].map(v => `<td style="border:1px solid #ddd;padding:8px">${escHtml(v)}</td>`).join('');
      return `<tr>${tds}</tr>`;
    }).join('');
    win.document.head.innerHTML = `<title>Breakdown</title><style>body{font-family:sans-serif;font-size:13px}table{border-collapse:collapse;width:100%}@media print{button{display:none}}</style>`;
    win.document.body.innerHTML = `<h2 style="margin-bottom:12px">Scene Breakdown</h2><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table><br><button onclick="window.print()">Print</button>`;
    win.focus();
  };

  const handleExportCSV = () => {
    setMoreMenuOpen(false);
    const headers = [
      'Scene #',
      ...(visibleColumns.intExt ? ['INT/EXT'] : []),
      ...(visibleColumns.dayNight ? ['Day/Night'] : []),
      ...(visibleColumns.description ? ['Description'] : []),
      ...(visibleColumns.castId ? ['Cast ID'] : []),
      ...(visibleColumns.shootLocation ? ['Location'] : []),
      ...(visibleColumns.crewId ? ['Crew ID'] : []),
      ...(visibleColumns.rentalId ? ['Rental ID'] : []),
      ...(visibleColumns.notes ? ['Notes'] : []),
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const badgeLabel = (list?: ElementBadge[]) =>
      (list ?? []).map(el => el.element_number ?? el.assigned_cast?.name ?? el.cast_id ?? el.name).filter(Boolean).join(', ');
    const csvRows = [
      headers.map(esc).join(','),
      ...filteredRows.map(r => [
        `${r.scene_number}${r.scene_suffix ?? ''}`,
        ...(visibleColumns.intExt ? [r.scene_heading || ''] : []),
        ...(visibleColumns.dayNight ? [r.time_of_day || ''] : []),
        ...(visibleColumns.description ? [r.description || ''] : []),
        ...(visibleColumns.castId ? [badgeLabel(r.cast_elements)] : []),
        ...(visibleColumns.shootLocation ? [(rowLocations[r.id] ?? []).map(l => l.name).join(', ')] : []),
        ...(visibleColumns.crewId ? [badgeLabel(r.crew_elements)] : []),
        ...(visibleColumns.rentalId ? [badgeLabel(r.rental_elements)] : []),
        ...(visibleColumns.notes ? [htmlToText(r.notes) || ''] : []),
      ].map(esc).join(',')),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'breakdown.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGeneratePDF = async (selectedIds: string[]) => {
    setGeneratingPdf(true);
    try {
      const { jsPDF } = await import('jspdf');
      const selectedRows = rows.filter(r => selectedIds.includes(r.id));

      // Build unique cast list across selected scenes
      const allCharsOrdered: string[] = [];
      const seenChars = new Set<string>();
      for (const r of selectedRows) {
        for (const c of previewCache[r.id]?.characters ?? []) {
          if (!seenChars.has(c)) { seenChars.add(c); allCharsOrdered.push(c); }
        }
      }
      const castIndexMap = new Map(allCharsOrdered.map((c, i) => [c, i + 1]));

      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const marginL = 36;
      const marginR = 36;
      const contentW = pageW - marginL - marginR;
      let y = 44;

      // Header
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(20, 20, 20);
      doc.text('BREAKDOWN REPORT', pageW / 2, y, { align: 'center' });
      y += 20;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text(`Generated ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}  ·  ${selectedRows.length} scene${selectedRows.length !== 1 ? 's' : ''}`, pageW / 2, y, { align: 'center' });
      doc.setTextColor(0, 0, 0);
      y += 18;
      doc.setDrawColor(220, 220, 220);
      doc.line(marginL, y, pageW - marginR, y);
      y += 16;

      // Cast Legend
      if (allCharsOrdered.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(80, 80, 80);
        doc.text('CAST LEGEND', marginL, y);
        y += 13;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(0, 0, 0);
        const colW = contentW / 3;
        allCharsOrdered.forEach((name, idx) => {
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          doc.text(`${idx + 1}.  ${name}`, marginL + col * colW, y + row * 13);
        });
        y += Math.ceil(allCharsOrdered.length / 3) * 13 + 12;
        doc.setDrawColor(220, 220, 220);
        doc.line(marginL, y, pageW - marginR, y);
        y += 16;
      }

      // Table columns (widths must sum to contentW ≈ 523pt)
      const cols = [
        { label: 'SC.#', w: 36 },
        { label: 'SCENE SETTING', w: 162 },
        { label: 'CAST ID', w: 62 },
        { label: 'SHOOT LOCATION', w: 115 },
        { label: 'PAGES', w: 50 },
        { label: 'ELMS', w: 48 },
        { label: 'EST.', w: 50 },
      ];
      const rowH = 22;

      const drawTableHeader = () => {
        doc.setFillColor(245, 245, 247);
        doc.rect(marginL, y, contentW, rowH, 'F');
        doc.setDrawColor(210, 210, 210);
        doc.rect(marginL, y, contentW, rowH, 'S');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(80, 80, 80);
        let x = marginL + 5;
        for (const col of cols) {
          doc.text(col.label, x, y + 14);
          x += col.w;
        }
        y += rowH;
      };

      drawTableHeader();

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(0, 0, 0);

      for (let i = 0; i < selectedRows.length; i++) {
        if (y + rowH > pageH - 36) {
          doc.addPage();
          y = 40;
          drawTableHeader();
        }
        const r = selectedRows[i];
        if (i % 2 === 1) {
          doc.setFillColor(251, 251, 253);
          doc.rect(marginL, y, contentW, rowH, 'F');
        }
        doc.setDrawColor(225, 225, 225);
        doc.rect(marginL, y, contentW, rowH, 'S');

        const chars = previewCache[r.id]?.characters ?? [];
        const castIds = chars.map(c => castIndexMap.get(c)).filter(Boolean).join(', ');

        const cells = [
          String(r.scene_number),
          r.scene_label || '—',
          castIds || '—',
          (rowLocations[r.id] ?? []).map(l => l.name).join(', ') || '—',
          r.pages || '—',
          String(r.elements_count ?? 0),
          r.pages || '—',
        ];

        let x = marginL + 5;
        doc.setTextColor(0, 0, 0);
        for (let ci = 0; ci < cols.length; ci++) {
          const truncated = doc.splitTextToSize(cells[ci], cols[ci].w - 8)[0] ?? '';
          doc.text(truncated, x, y + 14);
          x += cols[ci].w;
        }
        y += rowH;
      }

      doc.save('breakdown-report.pdf');
      setShowSelectScenes(false);
    } catch (err) {
      console.error('PDF generation failed', err);
      setToast({ visible: true, message: 'Failed to generate PDF. Please try again.', type: 'error' });
      setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
    } finally {
      setGeneratingPdf(false);
    }
  };

  const moreMenuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
      if (rowMenuRef.current && !rowMenuRef.current.contains(e.target as Node)) {
        setRowMenuId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const renderElementBadges = (list?: ElementBadge[]) => {
    const assigned = (list ?? []).filter(el => el.cast_id ?? el.element_number);
    return (
    <div className="inline-flex flex-wrap gap-1 justify-start">
      {assigned.length ? (
        assigned.map((el) => {
          const hasAssignedCast = !!el.assigned_cast;
          const actorName = el.assigned_cast?.name ?? null;
          const image = el.assigned_cast?.image ?? null;
          const subdepartment = el.assigned_cast?.subdepartment ?? null;
          const showTooltip = (e: React.SyntheticEvent) => {
            if (!hasAssignedCast) return;
            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
            setTooltip({ visible: true, text: actorName ?? el.cast_id ?? el.name ?? '', image, subdepartment, x: rect.left + rect.width / 2, y: rect.top - 8 });
          };
          const hideTooltip = () => setTooltip({ visible: false, text: '', x: 0, y: 0 });
          return (
            <div
              key={el.id}
              className="bg-blue-50 text-blue-600 rounded px-2 py-0.5 text-xs cursor-pointer font-medium"
              onMouseEnter={showTooltip}
              onMouseLeave={hideTooltip}
              onFocus={showTooltip}
              onBlur={hideTooltip}
              tabIndex={0}
              role="button"
            >{el.cast_id ?? el.element_number}</div>
          );
        })
      ) : (
        <span className="text-gray-400">—</span>
      )}
    </div>
    );
  };

  const loadCastList = async (search: string) => {
    setCastListLoading(true);
    try {
      const { getScreenplayElements } = await import('@/lib/breakdown/breakdown');
      const elements = await getScreenplayElements(screenplayId, 'cast', search || undefined);
      const list = elements
        .filter(el => el.element_unique)
        .map(el => ({
          id: el.id,
          name: el.name,
          image: el.user?.image ?? null,
          role: el.user?.subdepartment,
          castId: el.element_unique,
        }));
      setCastList(list);
    } catch (err) {
      console.error('Failed to load cast', err);
    } finally {
      setCastListLoading(false);
    }
  };

  const loadCrewList = async (search: string) => {
    setCrewListLoading(true);
    try {
      const { getScreenplayElements } = await import('@/lib/breakdown/breakdown');
      const elements = await getScreenplayElements(screenplayId, 'crew', search || undefined);
      const list = elements
        .filter(el => el.element_unique)
        .map(el => ({
          id: el.id,
          name: el.name,
          image: el.user?.image ?? null,
          role: el.user?.subdepartment,
          castId: el.element_unique,
        }));
      setCrewList(list);
    } catch (err) {
      console.error('Failed to load crew', err);
    } finally {
      setCrewListLoading(false);
    }
  };

  const loadRentalList = async (search: string) => {
    setRentalListLoading(true);
    try {
      const { getScreenplayElements } = await import('@/lib/breakdown/breakdown');
      const elements = await getScreenplayElements(screenplayId, 'rental', search || undefined);
      const list = elements
        .filter(el => el.element_unique)
        .map(el => ({
          id: el.id,
          name: el.name,
          image: el.user?.image ?? null,
          role: el.user?.subdepartment,
          castId: el.element_unique,
        }));
      setRentalList(list);
    } catch (err) {
      console.error('Failed to load rental agencies', err);
    } finally {
      setRentalListLoading(false);
    }
  };

  // Debounced re-fetch when searching within the Assign Cast / Crew / Rental Agency modals
  useEffect(() => {
    if (!castOpen) return;
    const timeout = setTimeout(() => { loadCastList(castSearch); }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [castSearch, castOpen]);

  useEffect(() => {
    if (!crewOpen) return;
    const timeout = setTimeout(() => { loadCrewList(crewSearch); }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crewSearch, crewOpen]);

  useEffect(() => {
    if (!rentalOpen) return;
    const timeout = setTimeout(() => { loadRentalList(rentalSearch); }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rentalSearch, rentalOpen]);

  const filteredRows = searchQuery
    ? rows.filter(r =>
      [r.description, r.scene_label, r.scene_heading, r.synopsis, r.time_of_day].filter(Boolean).join(' ').toLowerCase().includes(searchQuery.toLowerCase())
    )
    : rows;

  return (
    <div className=" px-6 pt-4 pb-6">
      {/* Toolbar */}
      <div className="h-[70px] flex items-center justify-between gap-2 bg-white border border-gray-200  px-5 mb-4">
        {selectedCount === 0 ? (
          /* Default toolbar — no selection */
          <>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 font-semibold"
                  onClick={() => setFilterMenuOpen(o => !o)}
                >
                  {omittedFilter === 'omitted' ? 'Omitted Scenes' : omittedFilter === 'active' ? 'Active Scenes' : 'All Scenes'}
                  <svg className="ml-1 w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </Button>
                {filterMenuOpen && (
                  <div className="absolute left-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-xl w-44 py-1">
                    {(['all', 'active', 'omitted'] as const).map(f => (
                      <button
                        key={f}
                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${omittedFilter === f ? 'text-blue-600 font-medium' : 'text-gray-700'}`}
                        onClick={() => {
                          setFilterMenuOpen(false);
                          const params = new URLSearchParams(window.location.search);
                          if (f === 'all') params.delete('omitted');
                          else params.set('omitted', f === 'omitted' ? 'true' : 'false');
                          router.push(`?${params.toString()}`);
                        }}
                      >
                        {f === 'all' ? 'All Scenes' : f === 'active' ? 'Active Scenes' : 'Omitted Scenes'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-[70px] w-px bg-gray-200" />
                <span className="text-sm text-gray-500">{rows.length} scene{rows.length !== 1 ? 's' : ''}</span>
                <div className="h-[70px] w-px bg-gray-200" />
              </div>
              <div className="relative flex items-center">
                <Search className="absolute left-0 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search Scenes..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-6 pr-6 py-0.5 text-sm bg-transparent border-0 border-b border-gray-300 outline-none focus:border-blue-400 w-40 placeholder:text-gray-400 transition-colors"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-0 text-gray-400 hover:text-gray-600">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button onClick={() => setSyncModalOpen(true)}
                className="bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer transition-all duration-200"
              >
                <span className="font-semibold text-sm">Sync Project</span>
                <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                  <span >
                    <Image src="/script/sync.svg" alt="Sync" width={22} height={22} />
                  </span>
                </div>

              </button>
              <button onClick={() => setShowWriteScene(true)} className="bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center justify-between gap-1 hover:bg-blue-400 cursor-pointer transition-all duration-200">
                <span className="text-sm font-semibold">New Scene</span>
               <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                  <Plus className="-mt-0.5 text-white " />
                </div>
              </button>

              {/* 3-dot more menu */}
              <div className="relative" ref={moreMenuRef}>
                <Button
                  variant="ghost"
                  onClick={() => setMoreMenuOpen(o => !o)}
                  className="cursor-pointer bg-blue-50 hover:bg-blue-100 rounded-lg p-2 flex items-center justify-center w-10 h-10"
                >
                  <MoreHorizontal className="w-[22px] h-[22px] text-blue-500" />
                </Button>
                {moreMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 z-50 bg-white border border-gray-200 rounded-lg shadow-xl w-56 py-2">
                    <div className="px-3 py-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">More Options</div>
                    <button
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={handlePrint}
                    >
                      <Printer className="w-4 h-4 text-gray-400" /> Print
                    </button>
                    <button
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => { setMoreMenuOpen(false); setShowSelectScenes(true); }}
                    >
                      <FileText className="w-4 h-4 text-gray-400" /> Export PDF
                    </button>
                    <button
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={handleExportCSV}
                    >
                      <Download className="w-4 h-4 text-gray-400" /> Export CSV
                    </button>
                    <button
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => { setMoreMenuOpen(false); setShowCustomizeColumns(true); }}
                    >
                      <Settings className="w-4 h-4 text-gray-400" /> Customize Columns
                    </button>
                  </div>
                )}
              </div>

            </div>
          </>
        ) : (
          /* Selection toolbar */
          <div className="flex items-center gap-3 w-full">
            <span className="text-sm font-medium text-gray-700">{selectedCount} of {rows.length} scenes selected</span>
            <div className="h-6 w-px bg-gray-200 -mx-1.5" />

            <button
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm px-4 py-2 rounded-full transition-colors disabled:opacity-50"
              onClick={async () => {
                const selectedIds = Object.keys(selected).filter(k => selected[k]);
                setAssigningRowIds(selectedIds);
                try {
                  const list = await getLocations();
                  setLocations(list);
                  const selectedRow = rows.find(r => r.id === selectedIds[0]);
                  const existingIds = (selectedRow as any)?.shoot_location_ids ?? (selectedRow?.shoot_location_id ? [selectedRow.shoot_location_id] : []);
                  setSelectedLocations(existingIds);
                } catch (err) {
                  console.error('Failed to load locations', err);
                }
                setAssignOpen(true);
              }}
            >
              <IoLocation className="w-4 h-4" />
              Assign Locations
            </button>
            <button
              disabled={selectedCount > 1}
              title={selectedCount > 1 ? 'Assign Cast supports one scene at a time' : undefined}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm px-4 py-2 rounded-full transition-colors disabled:opacity-50"
              onClick={async () => {
                const selectedIds = Object.keys(selected).filter(k => selected[k]);
                const rowId = selectedIds[0];
                setAssigningCastRowId(rowId);
                const existingRow = rows.find(r => r.id === rowId);
                setSelectedCastIds(new Set((existingRow?.cast_elements ?? []).map(el => el.id)));
                setCastSearch('');
                setCastOpen(true);
              }}
            >
              <img src="/script/c.svg" alt="cast" width={16} height={16} />
              Assign Cast
            </button>
            <button
              disabled={selectedCount > 1}
              title={selectedCount > 1 ? 'Assign Crew supports one scene at a time' : undefined}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm px-4 py-2 rounded-full transition-colors disabled:opacity-50"
              onClick={async () => {
                const selectedIds = Object.keys(selected).filter(k => selected[k]);
                const rowId = selectedIds[0];
                setAssigningCrewRowId(rowId);
                const existingRow = rows.find(r => r.id === rowId);
                setSelectedCrewIds(new Set((existingRow?.crew_elements ?? []).map(el => el.id)));
                setCrewSearch('');
                setCrewOpen(true);
              }}
            >
              <IoPeople className="w-4 h-4" />
              Assign Crew
            </button>
            <button
              disabled={selectedCount > 1}
              title={selectedCount > 1 ? 'Assign Rental Agency supports one scene at a time' : undefined}
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-sm px-4 py-2 rounded-full transition-colors disabled:opacity-50"
              onClick={async () => {
                const selectedIds = Object.keys(selected).filter(k => selected[k]);
                const rowId = selectedIds[0];
                setAssigningRentalRowId(rowId);
                const existingRow = rows.find(r => r.id === rowId);
                setSelectedRentalIds(new Set((existingRow?.rental_elements ?? []).map(el => el.id)));
                setRentalSearch('');
                setRentalOpen(true);
              }}
            >
              <Truck className="w-4 h-4" />
              Assign Rental Agency
            </button>
            <button
              className="flex items-center gap-1.5 bg-gray-100 hover:bg-red-50 text-red-500 font-semibold text-sm px-4 py-2 rounded-full transition-colors"
              onClick={() => {
                const selectedIds = Object.keys(selected).filter(k => selected[k]);
                if (selectedIds.length === 0) return;
                setDeleteConfirmDialog({ visible: true, count: selectedIds.length, selectedIds });
              }}
            >
              <IoTrash className="w-4 h-4" />
              Omit Scene
            </button>
            <button
              onClick={() => setSelected({})}
              className="ml-auto p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
              title="Clear selection"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border rounded overflow-x-auto">
        <table className="w-full text-sm min-w-[700px]">
          <thead>
            <tr className="text-left text-xs text-gray-500">
              <th className="p-3"><Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label="Select all" /></th>
              <th className="p-3">Scene</th>
              {visibleColumns.intExt && <th className="p-3">INT/EXT</th>}
              {visibleColumns.dayNight && <th className="p-3">Day/Night</th>}
              {visibleColumns.description && <th className="p-3">Description</th>}
              {visibleColumns.castId && <th className="p-3">Cast ID</th>}
              {visibleColumns.shootLocation && <th className="p-3">Location</th>}
              {visibleColumns.crewId && <th className="p-3">Crew ID</th>}
              {visibleColumns.rentalId && <th className="p-3">Rental ID</th>}
              {visibleColumns.notes && <th className="p-3">Notes</th>}
              {visibleColumns.preview && <th className="p-3">Preview</th>}
            </tr>
          </thead>
          <tbody>
            {filteredRows.map((r) => (
              <tr key={r.id} className="border-t hover:bg-gray-50 relative group">
                <td className="p-3"><Checkbox checked={!!selected[r.id]} onCheckedChange={() => toggle(r.id)} /></td>
                <td className="p-3 font-medium whitespace-nowrap">
                  {r.scene_number}{r.scene_suffix ? <span className="text-gray-500">{r.scene_suffix}</span> : null}
                </td>
                {visibleColumns.intExt && (
                  <td className="p-3 text-gray-700">{r.scene_heading || '—'}</td>
                )}
                {visibleColumns.dayNight && (
                  <td className="p-3 text-gray-700">{r.time_of_day || '—'}</td>
                )}
                {visibleColumns.description && (
                  <td className="p-3 cursor-pointer hover:text-blue-600" onClick={() => router.push(`/breakdown/${r.id}/tag`)}>
                    {omittedIds.has(r.id) ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-600">
                        Omitted
                      </span>
                    ) : (
                      <span className="block max-w-[320px] truncate" title={r.description || undefined}>
                        {r.description?.toUpperCase() || '—'}
                      </span>
                    )}
                  </td>
                )}
                {visibleColumns.castId && (
                  <td className="p-3">
                    {renderElementBadges(r.cast_elements)}
                  </td>
                )}
                {visibleColumns.shootLocation && (
                  <td className="p-3 text-gray-700">
                    {(() => {
                      const locs = rowLocations[r.id] ?? [];
                      if (locs.length === 0) return <span>—</span>;
                      if (locs.length === 1) {
                        const loc = locs[0];
                        return (
                          <div className="flex items-start gap-2">
                            <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                              <LocationIcon icon={loc.icon} className="w-3.5 h-3.5 text-gray-500" />
                            </div>
                            <div className="min-w-0">
                              {loc.set_name && (
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm font-bold text-gray-900 truncate">{loc.set_name}</span>
                                  <span className="text-[9px] font-bold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 uppercase tracking-wide shrink-0">Set Name</span>
                                </div>
                              )}
                              <p className="text-sm text-gray-700 truncate">{loc.name}</p>
                              {(loc.city || loc.state) && (
                                <p className="text-xs text-gray-400 truncate">
                                  {[loc.city, loc.state].filter(Boolean).join(', ')}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      }
                      return (
                        <div
                          className="flex items-center gap-1.5 cursor-pointer w-fit"
                          onMouseEnter={(e) => {
                            const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                            setLocationTooltip({ visible: true, locations: locs, x: rect.left, y: rect.bottom + 6 });
                          }}
                          onMouseLeave={() => setLocationTooltip({ visible: false, x: 0, y: 0, locations: [] })}
                        >
                          <IoLocation className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                          <span className="text-sm text-gray-700">Multiple Location</span>
                          <span className="text-[10px] font-semibold text-gray-500 bg-gray-100 rounded-full px-2 py-0.5 shrink-0">
                            +{locs.length - 1} more
                          </span>
                        </div>
                      );
                    })()}
                  </td>
                )}
                {visibleColumns.crewId && (
                  <td className="p-3">
                    {renderElementBadges(r.crew_elements)}
                  </td>
                )}
                {visibleColumns.rentalId && (
                  <td className="p-3">
                    {renderElementBadges(r.rental_elements)}
                  </td>
                )}
                {visibleColumns.notes && (
                  <td className="p-3">
                    <button
                      className={`p-1.5 rounded hover:bg-gray-100 transition-colors ${(rowNotes[r.id] ?? r.notes) ? 'text-blue-500 hover:text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                      title={(rowNotes[r.id] ?? r.notes) ? 'Edit notes' : 'Add notes'}
                      onClick={() => setNotesRow(r)}
                    >
                      <StickyNote className="w-4 h-4" />
                    </button>
                  </td>
                )}
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {visibleColumns.preview && (
                      <button
                        className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Preview scene"
                        onClick={async () => {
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
                            const nodes = Array.isArray(data?.nodes) ? data.nodes : [];
                            const characters = Array.isArray(data?.characters) ? data.characters : [];
                            setPreviewCache(prev => ({ ...prev, [r.id]: { heading: data?.heading || '', nodes, characters } }));
                            setPreviewHeading(data?.heading || '');
                            setPreviewNodes(nodes);
                            setPreviewCharacters(characters);
                            setPreviewSceneNumber(r.scene_number ?? null);
                            setPreviewOpen(true);
                          } catch (err) {
                            console.error('Failed to load scene preview', err);
                          }
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    )}
                    <div ref={rowMenuId === r.id ? rowMenuRef : undefined}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (rowMenuId === r.id) { setRowMenuId(null); return; }
                          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                          const menuHeight = 220;
                          const spaceBelow = window.innerHeight - rect.bottom;
                          const top = spaceBelow < menuHeight ? rect.top - menuHeight - 4 : rect.bottom + 4;
                          setRowMenuPos({ top, left: rect.right - 208 });
                          setRowMenuId(r.id);
                        }}
                        className="p-1 ml-3 rounded hover:bg-gray-200 text-gray-500 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {rowMenuId === r.id && (
                        <div
                          style={{ top: rowMenuPos.top, left: rowMenuPos.left }}
                          className="fixed z-[999] bg-white border border-gray-200 rounded-lg shadow-xl w-52 py-1.5"
                        >
                          <button
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => { setRowMenuId(null); setAddSceneAfterId(r.id); }}
                          >
                            <FilePlus className="w-4 h-4 text-gray-400" /> Add Scene Under
                          </button>
                          <button
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => { setRowMenuId(null); setEditDetailsRow(r); }}
                          >
                            <Pencil className="w-4 h-4 text-gray-400" /> Edit Details
                          </button>
                          <button
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            disabled={duplicatingId === r.id}
                            onClick={async () => {
                              setRowMenuId(null);
                              setDuplicatingId(r.id);
                              try {
                                await duplicateBreakdownScene(r.id);
                                router.refresh();
                              } catch {
                                setToast({ visible: true, message: 'Failed to duplicate scene.', type: 'error' });
                                setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
                              } finally {
                                setDuplicatingId(null);
                              }
                            }}
                          >
                            <Copy className="w-4 h-4 text-gray-400" />
                            {duplicatingId === r.id ? 'Duplicating...' : 'Duplicate Scene'}
                          </button>
                          <button
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            onClick={() => { setRowMenuId(null); router.push(`/breakdown/${r.id}/tag`); }}
                          >
                            <Layers className="w-4 h-4 text-gray-400" /> View Breakdown
                          </button>
                          <div className="border-t my-1" />
                          <button
                            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                            onClick={() => {
                              setRowMenuId(null);
                              setDeleteConfirmDialog({ visible: true, count: 1, selectedIds: [r.id] });
                            }}
                          >
                            <Slash className="w-4 h-4" /> Omit Scene
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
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
        selectedLocations={selectedLocations}
        onToggleLocation={(id) => setSelectedLocations(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
        locationSearch={locationSearch}
        onSearchChange={setLocationSearch}
        showAddInline={showAddLocationInline}
        onToggleAddInline={setShowAddLocationInline}
        newLocationName={newLocationName}
        onNewLocationNameChange={setNewLocationName}
        newLocationUrl={newLocationUrl}
        onNewLocationUrlChange={setNewLocationUrl}
        onCreateLocation={handleCreateLocation}
        onUpdateLocation={handleUpdateLocation}
        onDeleteLocation={handleDeleteLocation}
        replaceExisting={replaceExisting}
        onReplaceExistingChange={setReplaceExisting}
        assigning={assigning}
        savingLocationId={savingLocationId}
        deletingLocationId={deletingLocationId}
        onApply={handleApplyLocation}
      />

      <AssignElementsModal
        open={castOpen}
        onClose={() => setCastOpen(false)}
        title="Assign Cast"
        icon={<img src="/script/c.svg" alt="cast" width={18} height={18} />}
        idLabel="Cast ID"
        listLabel="Cast Members from Element Database"
        searchPlaceholder="Select cast..."
        emptyLabel="No cast members found"
        saveLabel="Save Cast"
        list={castList}
        loading={castListLoading}
        selectedIds={selectedCastIds}
        onToggle={(id) => setSelectedCastIds(prev => {
          const next = new Set(prev);
          next.has(id) ? next.delete(id) : next.add(id);
          return next;
        })}
        search={castSearch}
        onSearchChange={setCastSearch}
        assigning={assigningCast}
        onApply={handleApplyCast}
      />

      <AssignElementsModal
        open={crewOpen}
        onClose={() => setCrewOpen(false)}
        title="Assign Crew"
        icon={<IoPeople className="w-4.5 h-4.5 text-blue-500" />}
        idLabel="Crew ID"
        listLabel="Crew Members from Element Database"
        searchPlaceholder="Select crew..."
        emptyLabel="No crew members found"
        saveLabel="Save Crew"
        list={crewList}
        loading={crewListLoading}
        selectedIds={selectedCrewIds}
        onToggle={(id) => setSelectedCrewIds(prev => {
          const next = new Set(prev);
          next.has(id) ? next.delete(id) : next.add(id);
          return next;
        })}
        search={crewSearch}
        onSearchChange={setCrewSearch}
        assigning={assigningCrew}
        onApply={async () => {
          if (!assigningCrewRowId) return;
          try {
            setAssigningCrew(true);
            await connectElementsToBreakdowns(Array.from(selectedCrewIds), [assigningCrewRowId]);
            setCrewOpen(false);
            setToast({ visible: true, message: 'Crew assigned successfully', type: 'success' });
            router.refresh();
          } catch (err) {
            console.error('Failed to assign crew', err);
            setToast({ visible: true, message: 'Failed to assign crew. Please try again.', type: 'error' });
          } finally {
            setAssigningCrew(false);
            setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
          }
        }}
      />

      <AssignElementsModal
        open={rentalOpen}
        onClose={() => setRentalOpen(false)}
        title="Assign Rental Agency"
        icon={<Truck className="w-4.5 h-4.5 text-blue-500" />}
        idLabel="Rental ID"
        listLabel="Rental Agencies from Element Database"
        searchPlaceholder="Select rental agency..."
        emptyLabel="No rental agencies found"
        saveLabel="Save Rental Agency"
        list={rentalList}
        loading={rentalListLoading}
        selectedIds={selectedRentalIds}
        onToggle={(id) => setSelectedRentalIds(prev => {
          const next = new Set(prev);
          next.has(id) ? next.delete(id) : next.add(id);
          return next;
        })}
        search={rentalSearch}
        onSearchChange={setRentalSearch}
        assigning={assigningRental}
        onApply={async () => {
          if (!assigningRentalRowId) return;
          try {
            setAssigningRental(true);
            await connectElementsToBreakdowns(Array.from(selectedRentalIds), [assigningRentalRowId]);
            setRentalOpen(false);
            setToast({ visible: true, message: 'Rental agency assigned successfully', type: 'success' });
            router.refresh();
          } catch (err) {
            console.error('Failed to assign rental agency', err);
            setToast({ visible: true, message: 'Failed to assign rental agency. Please try again.', type: 'error' });
          } finally {
            setAssigningRental(false);
            setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
          }
        }}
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

      {notesRow && (
        <BreakdownNotesModal
          breakdownId={notesRow.id}
          sceneLabel={notesRow.scene_label}
          initialNote={rowNotes[notesRow.id] ?? notesRow.notes}
          onClose={() => setNotesRow(null)}
          onSaved={(id, note) => setRowNotes(prev => ({ ...prev, [id]: note }))}
        />
      )}

      {showCustomizeColumns && (
        <CustomizeColumnsModal
          visibleColumns={visibleColumns}
          onChange={handleColumnChange}
          onClose={() => setShowCustomizeColumns(false)}
        />
      )}

      {tooltip.visible && (
        <div style={{ position: 'fixed', left: tooltip.x, top: tooltip.y, zIndex: 60, transform: 'translate(-50%, -100%)' }}>
          <div className="bg-white rounded-full shadow-lg border border-gray-100 pl-1.5 pr-4 py-1.5 pointer-events-none flex items-center gap-2.5 whitespace-nowrap">
            {tooltip.image ? (
              <img src={tooltip.image} alt="" className="w-9 h-9 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                {(tooltip.text ?? '?').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-gray-900">{tooltip.text}</span>
              {tooltip.subdepartment && (
                <span className="text-xs text-gray-400">{tooltip.subdepartment}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {locationTooltip.visible && (
        <div style={{ position: 'fixed', left: locationTooltip.x, top: locationTooltip.y, zIndex: 60 }}>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-[280px] py-2 pointer-events-none">
            <p className="px-4 py-2 text-sm font-bold text-gray-900 border-b border-gray-100">
              All Locations ({locationTooltip.locations.length})
            </p>
            <div className="max-h-64 overflow-y-auto">
              {locationTooltip.locations.map(loc => (
                <div key={loc.id} className="flex items-start gap-2.5 px-4 py-2.5">
                  <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center shrink-0 mt-0.5">
                    <LocationIcon icon={loc.icon} className="w-3.5 h-3.5 text-gray-500" />
                  </div>
                  <div className="min-w-0">
                    {loc.set_name && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900 truncate">{loc.set_name}</span>
                        <span className="text-[9px] font-bold text-gray-500 bg-gray-100 rounded px-1.5 py-0.5 uppercase tracking-wide shrink-0">Set Name</span>
                      </div>
                    )}
                    <p className="text-sm text-gray-700 truncate">{loc.name}</p>
                    {(loc.city || loc.state) && (
                      <p className="text-xs text-gray-400 truncate">
                        {[loc.city, loc.state].filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sync Project Modal */}
      <Dialog open={syncModalOpen} onOpenChange={setSyncModalOpen}>
        <DialogContent className="max-w-lg rounded-2xl overflow-hidden p-0">
          <VisuallyHidden><DialogTitle>Sync Project Script</DialogTitle></VisuallyHidden>
          <div className="px-6 pt-6 pb-4">
            <h2 className="text-xl font-bold flex items-center gap-2.5 text-gray-900">
              <Image src="/s1.svg" alt="" width={20} height={20} />
              {(() => {
                const sel = syncScreenplays?.find(sp => sp.id === syncSelectedId);
                return sel ? `Confirm "${sel.title}"` : 'Sync Project Script';
              })()}
            </h2>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">Select a screenplay version to sync with this breakdown. Existing scenes will be updated.</p>
          </div>
          <div className="px-6 pb-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Select Version</p>
            {syncScreenplays === null && <div className="text-sm text-gray-400 py-4 text-center">Loading…</div>}
            {syncScreenplays && syncScreenplays.length === 0 && <div className="text-sm text-gray-400 py-4 text-center">No screenplays found.</div>}
            {syncScreenplays && syncScreenplays.length > 0 && (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {syncScreenplays.map((sp) => {
                  const isSelected = syncSelectedId === sp.id;
                  const date = sp.updated_at || sp.created_at;
                  const formatted = (() => {
                    if (!date) return '';
                    const d = new Date(date);
                    const datePart = d.toLocaleString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                    const timePart = d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(' ', '');
                    return `Edited ${datePart} at ${timePart}`;
                  })();
                  const version = sp.version ?? 1;
                  const projectColor = resolveProjectColor(sp.color);
                  return (
                    <div
                      key={sp.id}
                      onClick={() => setSyncSelectedId(sp.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer border transition-all ${isSelected ? 'border-blue-100 bg-blue-50' : 'border-transparent hover:bg-gray-50'}`}
                    >
                      <div className="w-1 h-10 rounded-full shrink-0 -ml-1" style={{ backgroundColor: projectColor }} />
                      <div className={`text-[11px] font-bold px-2 py-1 rounded-lg shrink-0 ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>V{version}</div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm truncate ${isSelected ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{sp.title}</p>
                        <p className="text-[12px] font-medium text-gray-400 mt-0.5">{formatted}</p>
                      </div>
                      {isSelected && (
                        <svg className="w-5 h-5 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" strokeWidth="2" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4" />
                        </svg>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="px-6 py-4 flex justify-end gap-3 border-t border-gray-100 mt-2">
            <button onClick={() => setSyncModalOpen(false)} className="px-5 py-2 text-sm font-medium border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors">Cancel</button>
            <button
              onClick={handleSyncConfirm}
              disabled={syncing || !syncSelectedId}
              className="px-6 py-2 text-sm font-semibold bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {syncing ? 'Syncing…' : 'Confirm'}
            </button>
          </div>
        </DialogContent>
      </Dialog>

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

      {(showWriteScene || addSceneAfterId) && (() => {
        const parentRow = addSceneAfterId ? rows.find(r => r.id === addSceneAfterId) : null;
        const nextSuffix = parentRow
          ? (() => {
            const used = rows
              .filter(r => r.scene_number === parentRow.scene_number && r.scene_suffix)
              .map(r => r.scene_suffix!.toUpperCase());
            if (!used.length) return 'A';
            const max = used.sort().pop()!;
            return String.fromCharCode(max.charCodeAt(0) + 1);
          })()
          : '';
        const displayNumber = parentRow
          ? parentRow.scene_number
          : nextSceneNumber;

        return (
          <WriteSceneModal
            sceneNumber={displayNumber}
            screenplayId={screenplayId}
            afterSceneId={addSceneAfterId ?? undefined}
            onClose={() => { setShowWriteScene(false); setAddSceneAfterId(null); }}
            onSave={async (nodes) => {
              try {
                if (addSceneAfterId) {
                  await createSubscene(addSceneAfterId, nodes, nextSuffix);
                } else {
                  const lastRowId = rows[rows.length - 1]?.id ?? '';
                  await createBreakdownScene(lastRowId, nodes);
                }
                setShowWriteScene(false);
                setAddSceneAfterId(null);
                router.refresh();
              } catch {
                setToast({ visible: true, message: 'Failed to create scene. Please try again.', type: 'error' });
                setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
              }
            }}
          />
        );
      })()}

      {showSelectScenes && (
        <SelectScenesModal
          scenes={rows}
          generating={generatingPdf}
          onClose={() => setShowSelectScenes(false)}
          onGenerate={handleGeneratePDF}
        />
      )}

      {editDetailsRow && (
        <EditSceneModal
          breakdownId={editDetailsRow.id}
          screenplayId={editDetailsRow.screenplay_id ?? screenplayId}
          sceneNumber={editDetailsRow.scene_number}
          sceneLabel={editDetailsRow.scene_label ?? null}
          sceneHeading={editDetailsRow.scene_heading ?? null}
          timeOfDay={editDetailsRow.time_of_day ?? null}
          sceneDescription={editDetailsRow.scene_description ?? null}
          notes={editDetailsRow.notes ?? null}
          shootLocationIds={(editDetailsRow.shoot_locations ?? []).map(l => l.id)}
          initialCastIds={(editDetailsRow.cast_elements ?? []).map(el => el.id)}
          initialCrewIds={(editDetailsRow.crew_elements ?? []).map(el => el.id)}
          initialRentalIds={(editDetailsRow.rental_elements ?? []).map(el => el.id)}
          onClose={() => setEditDetailsRow(null)}
          onSave={async (data) => {
            try {
              const sameIds = (a: string[], b: string[]) => a.length === b.length && new Set(a).size === new Set([...a, ...b]).size;
              const initialLocationIds = (editDetailsRow.shoot_locations ?? []).map(l => l.id);
              const initialCastIds = (editDetailsRow.cast_elements ?? []).map(el => el.id);
              const initialCrewIds = (editDetailsRow.crew_elements ?? []).map(el => el.id);
              const initialRentalIds = (editDetailsRow.rental_elements ?? []).map(el => el.id);

              const tasks: Promise<unknown>[] = [
                updateBreakdownScene(editDetailsRow.id, {
                  scene_number: data.scene_number,
                  time_of_day: data.time_of_day,
                  scene_heading: data.scene_heading,
                  scene_description: data.scene_description,
                  add_to_screenplay: 'false',
                }),
                saveSceneNote(editDetailsRow.id, data.notes),
              ];
              // Always push when the selection changed (including changing to empty), so removals persist —
              // only skip when nothing changed, to avoid redundant no-op calls.
              if (!sameIds(data.shoot_locations, initialLocationIds)) tasks.push(assignLocations([editDetailsRow.id], data.shoot_locations));
              if (!sameIds(data.casts, initialCastIds)) tasks.push(connectElementsToBreakdowns(data.casts, [editDetailsRow.id]));
              if (!sameIds(data.crews, initialCrewIds)) tasks.push(connectElementsToBreakdowns(data.crews, [editDetailsRow.id]));
              if (!sameIds(data.rentals, initialRentalIds)) tasks.push(connectElementsToBreakdowns(data.rentals, [editDetailsRow.id]));
              await Promise.all(tasks);
              setEditDetailsRow(null);
              router.refresh();
            } catch {
              setToast({ visible: true, message: 'Failed to update scene. Please try again.', type: 'error' });
              setTimeout(() => setToast({ visible: false, message: '', type: 'success' }), 3000);
            }
          }}
        />
      )}
    </div>
  );
}
