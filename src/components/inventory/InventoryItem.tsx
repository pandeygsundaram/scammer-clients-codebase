'use client';
// components/inventory/InventoryItem.tsx
// A single inventory row component.
// Responsible for: toggle active/inactive (PATCH) and delete (DELETE).
// Design is identical to the existing ProfileSettings inventory rows.

import React, { useState, useCallback } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { patchUserService, deleteUserService, type InventoryUIItem } from '@/lib/api/services/inventoryService';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

const inputCls =
  'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm ' +
  'transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 ' +
  'focus:ring-[#007FFF] focus:bg-white';

// ─── Props ────────────────────────────────────────────────────────────────────
interface InventoryItemProps {
  item: InventoryUIItem;
  /** Called after a successful PATCH so the parent can update its state */
  onUpdated: (userServiceId: string, patch: Partial<InventoryUIItem>) => void;
  /** Called after a successful DELETE so the parent can remove the item */
  onDeleted: (userServiceId: string) => void;
  /** Called when the user clicks "Configure" to toggle expand */
  onToggleExpand: (serviceId: string) => void;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function InventoryItem({
  item,
  onUpdated,
  onDeleted,
  onToggleExpand,
}: InventoryItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  // ── Toggle active ──────────────────────────────────────────────────────────
  const handleToggleActive = useCallback(async () => {
    if (!item.userServiceId || isToggling) return;
    setIsToggling(true);
    setToggleError(null);
    // Optimistic update
    onUpdated(item.userServiceId, { isActive: !item.isActive });
    try {
      const updated = await patchUserService(item.userServiceId, {
        is_active: !item.isActive,
      });
      onUpdated(item.userServiceId, { isActive: updated.is_active });
    } catch (err: unknown) {
      // Roll back
      onUpdated(item.userServiceId, { isActive: item.isActive });
      setToggleError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setIsToggling(false);
    }
  }, [item.userServiceId, item.isActive, isToggling, onUpdated]);

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = useCallback(async () => {
    if (!item.userServiceId || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteUserService(item.userServiceId);
      onDeleted(item.userServiceId);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete');
      setIsDeleting(false);
    }
  }, [item.userServiceId, isDeleting, onDeleted]);

  // ── Dismiss inline errors after 4 s ───────────────────────────────────────
  React.useEffect(() => {
    if (!toggleError) return;
    const t = setTimeout(() => setToggleError(null), 4000);
    return () => clearTimeout(t);
  }, [toggleError]);

  React.useEffect(() => {
    if (!deleteError) return;
    const t = setTimeout(() => setDeleteError(null), 4000);
    return () => clearTimeout(t);
  }, [deleteError]);

  return (
    <div
      className={cn(
        'group relative bg-white border rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden',
        item.expanded
          ? 'border-[#007FFF] ring-1 ring-[#007FFF]'
          : 'border-zinc-200 hover:border-[#007FFF]/30',
        isDeleting && 'opacity-50 pointer-events-none'
      )}
    >
      {/* Blue accent bar */}
      <div
        className={cn(
          'absolute left-0 top-0 bottom-0 w-1 transition-all duration-300',
          item.isActive ? 'bg-[#007FFF]' : 'bg-zinc-200',
          item.expanded ? 'w-1.5' : 'group-hover:w-1.5'
        )}
      />

      {/* Row header */}
      <div className="flex items-center justify-between px-5 py-4 pl-6">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-medium text-sm text-zinc-900 truncate">{item.name}</span>
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {item.tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="text-[10px] font-medium text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded"
                >
                  {tag}
                </span>
              ))}
              {item.tags.length > 3 && (
                <span className="text-[10px] font-medium text-zinc-400">
                  +{item.tags.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          {/* Active toggle */}
          <div className="flex items-center gap-3">
            {toggleError && (
              <span className="text-[10px] text-red-500 max-w-[120px] truncate">
                {toggleError}
              </span>
            )}
            <span
              className={cn(
                'text-[10px] font-bold tracking-wider uppercase transition-colors',
                item.isActive ? 'text-emerald-600' : 'text-zinc-400'
              )}
            >
              {item.isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              onClick={handleToggleActive}
              disabled={isToggling || !item.userServiceId}
              aria-label={item.isActive ? 'Deactivate service' : 'Activate service'}
              className={cn(
                'relative w-10 h-5 rounded-full transition-colors shrink-0 disabled:opacity-60',
                item.isActive ? 'bg-emerald-600' : 'bg-zinc-200'
              )}
            >
              {isToggling ? (
                <Loader2 className="absolute inset-0 m-auto h-3 w-3 animate-spin text-white" />
              ) : (
                <div
                  className={cn(
                    'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                    item.isActive ? 'translate-x-5' : 'translate-x-0.5'
                  )}
                />
              )}
            </button>
          </div>

          <div className="h-8 w-px bg-zinc-100 hidden md:block" />

          {/* Configure + Delete */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleExpand(item.serviceId)}
              className={cn(
                'hidden md:flex h-8 px-4 text-xs font-medium rounded-lg border transition-colors items-center',
                item.expanded
                  ? 'bg-[#007FFF] text-white border-[#007FFF]'
                  : 'border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50'
              )}
            >
              Configure
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              aria-label="Remove service"
              className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Delete error */}
      {deleteError && (
        <div className="px-6 pb-2">
          <p className="text-xs text-red-500">{deleteError}</p>
        </div>
      )}

      {/* Expanded configure panel */}
      {item.expanded && (
        <InventoryConfigPanel
          item={item}
          onClose={() => onToggleExpand(item.serviceId)}
        />
      )}
    </div>
  );
}

// ─── Configure panel (inside row, no backend for commission/gst/tds yet) ─────
function InventoryConfigPanel({
  item,
  onClose,
}: {
  item: InventoryUIItem;
  onClose: () => void;
}) {
  // Local-only fields (commission / gst / tds are not part of this API yet)
  const [commission, setCommission] = useState('15');
  const [gst, setGst] = useState('18');
  const [tds, setTds] = useState('2');

  return (
    <div className="px-6 pb-5 pt-0">
      <div className="border-t border-dashed border-zinc-200 mb-5" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            Agency Commission (%)
          </label>
          <input
            value={commission}
            onChange={e => setCommission(e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            GST Rate (%)
          </label>
          <input
            value={gst}
            onChange={e => setGst(e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
            TDS (%)
          </label>
          <input
            value={tds}
            onChange={e => setTds(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 items-center">
        <button
          onClick={() => { setCommission('15'); setGst('18'); setTds('2'); }}
          className="h-8 px-4 text-xs font-medium text-zinc-500 hover:text-zinc-900 rounded-lg hover:bg-zinc-50 transition-colors"
        >
          Reset Default
        </button>
        <button
          onClick={onClose}
          className="h-8 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white text-xs font-medium rounded-lg shadow-sm transition-colors"
        >
          Save Configuration
        </button>
      </div>
    </div>
  );
}
