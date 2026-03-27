'use client';
// components/inventory/InventoryTab.tsx

import React, {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import { Plus, Search, X, Loader2, AlertTriangle, Trash2, CheckCircle2, ShieldAlert } from 'lucide-react';

import {
  fetchAllServices,
  fetchUserServices,
  addUserService,
  patchUserService,
  deleteUserService,
  mergeServicesForUI,
  type AccountService,
  type InventoryUIItem,
} from '@/lib/api/services/inventoryService';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(' ');
}

const inputCls =
  'w-full h-9 px-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50/50 shadow-sm ' +
  'transition-colors placeholder:text-zinc-400 focus:outline-none focus:ring-1 ' +
  'focus:ring-[#007FFF] focus:bg-white';

function notifySidebarChanged(activeItems: InventoryUIItem[]) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('inventory:changed', {
        detail: {
          activeServiceNames: activeItems.filter(i => i.isActive).map(i => i.name),
        },
      })
    );
  }
}

// ─── Shared micro-components ──────────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('bg-white border border-zinc-200 shadow-sm rounded-xl', className)}>
      {children}
    </div>
  );
}
function CardContent({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('px-6 pb-6', className)}>{children}</div>;
}

// ─── GitHub-style Delete Confirmation Modal ───────────────────────────────────
type DeleteStep = 'warn' | 'confirm';

interface DeleteConfirmModalProps {
  item: InventoryUIItem;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirmModal({ item, isDeleting, onConfirm, onCancel }: DeleteConfirmModalProps) {
  const [step, setStep]           = useState<DeleteStep>('warn');
  const [inputValue, setInputValue] = useState('');

  const isMatch = inputValue.trim() === item.name.trim();

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
      onClick={!isDeleting ? onCancel : undefined}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h3 className="text-base font-semibold text-zinc-900">
            Remove &ldquo;{item.name}&rdquo; from Inventory
          </h3>
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Service identity block */}
        <div className="px-6 py-5 flex flex-col items-center text-center border-b border-zinc-100 bg-zinc-50/50">
          <div className="w-12 h-12 rounded-xl bg-[#007FFF]/10 flex items-center justify-center mb-3">
            <ShieldAlert className="w-6 h-6 text-[#007FFF]" />
          </div>
          <p className="text-lg font-bold text-zinc-900">{item.name}</p>
          {item.tags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-1.5 mt-2">
              {item.tags.slice(0, 4).map(tag => (
                <span key={tag} className="text-[10px] font-medium text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
          <div className="flex items-center gap-4 mt-3 text-xs text-zinc-400">
            <span className={cn(
              'font-semibold',
              item.isActive ? 'text-emerald-600' : 'text-zinc-400'
            )}>
              ● {item.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* Step 1 — Warning */}
        {step === 'warn' && (
          <div className="px-6 py-5 space-y-4">
            {/* Warning banner */}
            <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <p className="text-xs font-semibold text-amber-700">
                Unexpected things may happen if you don&apos;t read this!
              </p>
            </div>

            {/* Consequences list */}
            <div className="space-y-2.5">
              {[
                `This will permanently remove "${item.name}" from your inventory.`,
                'Any linked campaigns or ads referencing this service will lose their inventory association.',
                'The sidebar navigation entry for this service will be removed immediately.',
                'This action cannot be undone — you can re-add it later from Add Format.',
              ].map((line, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-400 shrink-0 mt-1.5" />
                  <p className="text-xs text-zinc-600 leading-relaxed">{line}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => setStep('confirm')}
              className="w-full h-10 mt-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold rounded-xl transition-colors"
            >
              I have read and understand these effects
            </button>
          </div>
        )}

        {/* Step 2 — Type to confirm */}
        {step === 'confirm' && (
          <div className="px-6 py-5 space-y-4">
            <p className="text-sm text-zinc-600 leading-relaxed">
              To confirm, type{' '}
              <span className="font-bold text-zinc-900 bg-zinc-100 px-1.5 py-0.5 rounded font-mono text-xs">
                {item.name}
              </span>{' '}
              in the box below.
            </p>

            <input
              autoFocus
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && isMatch && !isDeleting) onConfirm(); }}
              placeholder={item.name}
              className={cn(
                'w-full h-10 px-3 text-sm rounded-xl border-2 bg-white transition-colors',
                'placeholder:text-zinc-300 focus:outline-none',
                isMatch
                  ? 'border-[#007FFF] ring-1 ring-[#007FFF]/30 text-zinc-900'
                  : 'border-zinc-200 focus:border-zinc-400 text-zinc-900'
              )}
            />

            <button
              onClick={onConfirm}
              disabled={!isMatch || isDeleting}
              className={cn(
                'w-full h-10 text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2',
                isMatch && !isDeleting
                  ? 'bg-red-600 hover:bg-red-700 text-white shadow-sm'
                  : 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              )}
            >
              {isDeleting
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Removing…</>
                : <><Trash2 className="w-4 h-4" /> Remove this service</>}
            </button>

            <button
              onClick={() => { setStep('warn'); setInputValue(''); }}
              disabled={isDeleting}
              className="w-full text-center text-xs text-zinc-400 hover:text-zinc-600 transition-colors disabled:opacity-50"
            >
              ← Go back
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── InventoryConfigPanel ─────────────────────────────────────────────────────
function InventoryConfigPanel({ item, onClose }: { item: InventoryUIItem; onClose: () => void }) {
  const [commission, setCommission] = useState('15');
  const [gst, setGst] = useState('18');
  const [tds, setTds] = useState('2');

  return (
    <div className="px-6 pb-5 pt-0">
      <div className="border-t border-dashed border-zinc-200 mb-5" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Agency Commission (%)</label>
          <input value={commission} onChange={e => setCommission(e.target.value)} className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">GST Rate (%)</label>
          <input value={gst} onChange={e => setGst(e.target.value)} className={inputCls} />
        </div>
        <div className="space-y-1.5">
          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider">TDS (%)</label>
          <input value={tds} onChange={e => setTds(e.target.value)} className={inputCls} />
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

// ─── InventoryItemRow ─────────────────────────────────────────────────────────
interface InventoryItemRowProps {
  item: InventoryUIItem;
  onUpdated: (userServiceId: string, patch: Partial<InventoryUIItem>) => void;
  onDeleted: (userServiceId: string) => void;
  onToggleExpand: (serviceId: string) => void;
  onToggled: () => void;
  onDeleteRequest: (item: InventoryUIItem) => void;
}

function InventoryItemRow({
  item,
  onUpdated,
  onDeleted,
  onToggleExpand,
  onToggled,
  onDeleteRequest,
}: InventoryItemRowProps) {
  const [isToggling, setIsToggling] = useState(false);
  const [toggleError, setToggleError] = useState<string | null>(null);

  useEffect(() => {
    if (!toggleError) return;
    const t = setTimeout(() => setToggleError(null), 4000);
    return () => clearTimeout(t);
  }, [toggleError]);

  const handleToggleActive = useCallback(async () => {
    if (!item.userServiceId || isToggling) return;
    setIsToggling(true);
    onUpdated(item.userServiceId, { isActive: !item.isActive });
    try {
      const updated = await patchUserService(item.userServiceId, { is_active: !item.isActive });
      onUpdated(item.userServiceId, { isActive: updated.is_active });
      onToggled();
    } catch (err: unknown) {
      onUpdated(item.userServiceId, { isActive: item.isActive });
      setToggleError(err instanceof Error ? err.message : 'Failed to update');
    } finally {
      setIsToggling(false);
    }
  }, [item.userServiceId, item.isActive, isToggling, onUpdated, onToggled]);

  return (
    <div className={cn(
      'group relative bg-white border rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden',
      item.expanded ? 'border-[#007FFF] ring-1 ring-[#007FFF]' : 'border-zinc-200 hover:border-[#007FFF]/30',
    )}>
      <div className={cn(
        'absolute left-0 top-0 bottom-0 w-1 transition-all duration-300',
        item.isActive ? 'bg-[#007FFF]' : 'bg-zinc-200',
        item.expanded ? 'w-1.5' : 'group-hover:w-1.5'
      )} />

      <div className="flex items-center justify-between px-5 py-4 pl-6">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-medium text-sm text-zinc-900 truncate">{item.name}</span>
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {item.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-[10px] font-medium text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">
                  {tag}
                </span>
              ))}
              {item.tags.length > 3 && (
                <span className="text-[10px] font-medium text-zinc-400">+{item.tags.length - 3}</span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          <div className="flex items-center gap-3">
            {toggleError && (
              <span className="text-[10px] text-red-500 max-w-[120px] truncate">{toggleError}</span>
            )}
            <span className={cn(
              'text-[10px] font-bold tracking-wider uppercase transition-colors',
              item.isActive ? 'text-emerald-600' : 'text-zinc-400'
            )}>
              {item.isActive ? 'Active' : 'Inactive'}
            </span>
            <button
              onClick={handleToggleActive}
              disabled={isToggling || !item.userServiceId}
              className={cn(
                'relative w-10 h-5 rounded-full transition-colors shrink-0 disabled:opacity-60',
                item.isActive ? 'bg-emerald-600' : 'bg-zinc-200'
              )}
            >
              {isToggling
                ? <Loader2 className="absolute inset-0 m-auto h-3 w-3 animate-spin text-white" />
                : <div className={cn(
                    'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                    item.isActive ? 'translate-x-5' : 'translate-x-0.5'
                  )} />
              }
            </button>
          </div>

          <div className="h-8 w-px bg-zinc-100 hidden md:block" />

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

            {/* Trash button now opens modal instead of deleting directly */}
            <button
              onClick={() => onDeleteRequest(item)}
              className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {item.expanded && (
        <InventoryConfigPanel item={item} onClose={() => onToggleExpand(item.serviceId)} />
      )}
    </div>
  );
}

// ─── InventoryTab ─────────────────────────────────────────────────────────────
export default function InventoryTab() {
  const [isLoading, setIsLoading]     = useState(true);
  const [loadError, setLoadError]     = useState<string | null>(null);
  const [items, setItems]             = useState<InventoryUIItem[]>([]);
  const [allServices, setAllServices] = useState<AccountService[]>([]);

  const [isAddFormatOpen, setIsAddFormatOpen] = useState(false);
  const [formatSearch, setFormatSearch]       = useState('');
  const [addingServiceId, setAddingServiceId] = useState<string | null>(null);
  const [addError, setAddError]               = useState<string | null>(null);

  // ── Delete modal state ────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState<InventoryUIItem | null>(null);
  const [isDeleting,   setIsDeleting]   = useState(false);
  const [deleteError,  setDeleteError]  = useState<string | null>(null);

  const searchInputRef     = useRef<HTMLInputElement>(null);
  const pendingSidebarSync = useRef(false);

  // ── Load ──────────────────────────────────────────────────────────────────
  const loadInventory = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [all, user] = await Promise.all([fetchAllServices(), fetchUserServices()]);
      setAllServices(all);
      const { added } = mergeServicesForUI(all, user);
      setItems(added);
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load inventory services');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { void loadInventory(); }, [loadInventory]);

  useEffect(() => {
    if (isAddFormatOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isAddFormatOpen]);

  useEffect(() => {
    if (pendingSidebarSync.current) {
      pendingSidebarSync.current = false;
      notifySidebarChanged(items);
    }
  }, [items]);

  const addedServiceIds = useMemo(() => new Set(items.map(i => i.serviceId)), [items]);

  const filteredServices = useMemo(
    () => allServices.filter(s => s.name.toLowerCase().includes(formatSearch.toLowerCase())),
    [allServices, formatSearch]
  );

  // ── Add service ───────────────────────────────────────────────────────────
  const handleAddService = useCallback(async (service: AccountService) => {
    if (addedServiceIds.has(service.id)) return;
    if (addingServiceId) return;
    setAddingServiceId(service.id);
    setAddError(null);
    try {
      const created = await addUserService(service.id);
      const newItem: InventoryUIItem = {
        userServiceId: created.id,
        serviceId:     service.id,
        name:          service.name,
        tags:          service.tags ?? [],
        isActive:      created.is_active,
        expanded:      false,
        isSaving:      false,
      };
      setItems(prev => [...prev, newItem]);
      setFormatSearch('');
      pendingSidebarSync.current = true;
    } catch (err: unknown) {
      setAddError(err instanceof Error ? err.message : 'Failed to add service');
    } finally {
      setAddingServiceId(null);
    }
  }, [addedServiceIds, addingServiceId]);

  // ── Delete flow ───────────────────────────────────────────────────────────
  const handleDeleteRequest = useCallback((item: InventoryUIItem) => {
    setDeleteTarget(item);
    setDeleteError(null);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget?.userServiceId) return;
    setIsDeleting(true);
    try {
      await deleteUserService(deleteTarget.userServiceId);
      setItems(prev => prev.filter(it => it.userServiceId !== deleteTarget.userServiceId));
      pendingSidebarSync.current = true;
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget]);

  const handleDeleteCancel = useCallback(() => {
    if (isDeleting) return;
    setDeleteTarget(null);
    setDeleteError(null);
  }, [isDeleting]);

  // ── Item callbacks ─────────────────────────────────────────────────────────
  const handleItemUpdated = useCallback(
    (userServiceId: string, patch: Partial<InventoryUIItem>) =>
      setItems(prev => prev.map(it => it.userServiceId === userServiceId ? { ...it, ...patch } : it)),
    []
  );

  const handleItemDeleted = useCallback((userServiceId: string) => {
    setItems(prev => prev.filter(it => it.userServiceId !== userServiceId));
    pendingSidebarSync.current = true;
  }, []);

  const handleSidebarSync  = useCallback(() => { pendingSidebarSync.current = true; }, []);
  const handleToggleExpand = useCallback((serviceId: string) => {
    setItems(prev => prev.map(it =>
      it.serviceId === serviceId ? { ...it, expanded: !it.expanded } : it
    ));
  }, []);

  useEffect(() => {
    if (!addError) return;
    const t = setTimeout(() => setAddError(null), 4000);
    return () => clearTimeout(t);
  }, [addError]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      {/* GitHub-style delete confirmation modal */}
      {deleteTarget && (
        <DeleteConfirmModal
          item={deleteTarget}
          isDeleting={isDeleting}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      )}
      {deleteError && (
        <div className="fixed bottom-4 right-4 z-[80] flex items-center gap-2 bg-red-600 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-lg">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {deleteError}
        </div>
      )}

      <Card className="min-h-[600px]">
        {/* Header */}
        <div className="flex flex-row items-center justify-between px-6 py-5 border-b border-zinc-100">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-zinc-900">Inventory Definitions</h3>
            <p className="text-sm text-zinc-500 mt-0.5">
              Configure standard terms and manage available inventory types.
            </p>
          </div>
          <button
            onClick={() => { setIsAddFormatOpen(true); setFormatSearch(''); }}
            disabled={isLoading}
            className="h-9 px-4 bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-full text-xs font-medium flex items-center gap-2 shadow-sm transition-colors disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" /> Add Format
          </button>
        </div>

        {/* Add Format Modal */}
        {isAddFormatOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => { setIsAddFormatOpen(false); setFormatSearch(''); }}
          >
            <div
              className="bg-white rounded-2xl shadow-xl w-full max-w-[480px] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-start justify-between px-6 pt-6 pb-4">
                <div>
                  <h3 className="text-lg font-semibold text-zinc-900">Add Media Format</h3>
                  <p className="text-sm text-zinc-500 mt-0.5">
                    Select formats to add individually. Already-added ones are shown with a badge.
                  </p>
                </div>
                <button
                  onClick={() => { setIsAddFormatOpen(false); setFormatSearch(''); }}
                  className="h-8 w-8 flex items-center justify-center text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors shrink-0 ml-4"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-6 pb-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                  <input
                    ref={searchInputRef}
                    value={formatSearch}
                    onChange={e => setFormatSearch(e.target.value)}
                    placeholder="Search formats..."
                    className="w-full h-9 pl-9 pr-3 text-sm rounded-lg border border-zinc-200 bg-zinc-50 focus:outline-none focus:ring-1 focus:ring-[#007FFF] focus:bg-white"
                  />
                </div>
              </div>

              {addError && (
                <div className="mx-6 mb-3 flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  {addError}
                </div>
              )}

              <div className="px-3 pb-3 max-h-72 overflow-y-auto">
                {filteredServices.length === 0 && (
                  <p className="text-sm text-zinc-400 px-3 py-6 text-center">No formats match your search.</p>
                )}
                {filteredServices.map(service => {
                  const isAdded  = addedServiceIds.has(service.id);
                  const isAdding = addingServiceId === service.id;
                  return (
                    <button
                      key={service.id}
                      onClick={() => void handleAddService(service)}
                      disabled={isAdded || !!addingServiceId}
                      className={cn(
                        'w-full text-left px-3 py-2.5 text-sm rounded-lg flex items-center justify-between mb-0.5 transition-colors group',
                        isAdded
                          ? 'cursor-default'
                          : addingServiceId
                            ? 'opacity-40 cursor-not-allowed'
                            : 'hover:bg-zinc-50 cursor-pointer'
                      )}
                    >
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <span className={cn('font-medium truncate', isAdded ? 'text-zinc-400' : 'text-zinc-700')}>
                          {service.name}
                        </span>
                        {service.tags?.length > 0 && (
                          <span className="text-[10px] text-zinc-400 truncate">
                            {service.tags.slice(0, 3).join(', ')}
                            {service.tags.length > 3 && ` +${service.tags.length - 3}`}
                          </span>
                        )}
                      </div>
                      {isAdded ? (
                        <div className="flex items-center gap-1.5 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0 ml-2">
                          <CheckCircle2 className="h-3 w-3" />
                          <span className="text-[10px] font-medium">Added</span>
                        </div>
                      ) : isAdding ? (
                        <Loader2 className="h-4 w-4 animate-spin text-[#007FFF] shrink-0 ml-2" />
                      ) : (
                        <span className="text-[11px] font-medium text-[#007FFF] shrink-0 ml-2 opacity-0 group-hover:opacity-100">
                          + Add
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="px-6 py-3 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  {items.length} added · {allServices.length - items.length} available
                </span>
                <button
                  onClick={() => { setIsAddFormatOpen(false); setFormatSearch(''); }}
                  className="h-9 px-5 border border-zinc-200 text-zinc-700 text-sm font-medium rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Body */}
        <CardContent className="pt-5">
          {isLoading && (
            <div className="flex items-center gap-2 text-zinc-400 text-sm py-8 justify-center">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading inventory…
            </div>
          )}

          {!isLoading && loadError && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <AlertTriangle className="h-8 w-8 text-red-400" />
              <p className="text-sm text-zinc-600 font-medium">Failed to load inventory</p>
              <p className="text-xs text-zinc-400">{loadError}</p>
              <button
                onClick={() => void loadInventory()}
                className="h-9 px-5 bg-[#007FFF] text-white rounded-lg text-sm font-medium hover:bg-[#0066CC] transition-colors mt-1"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !loadError && items.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center">
                <Plus className="h-6 w-6 text-zinc-400" />
              </div>
              <p className="text-sm font-medium text-zinc-600">No inventory formats added yet</p>
              <p className="text-xs text-zinc-400 max-w-xs">
                Click &ldquo;Add Format&rdquo; to add services. Each one (e.g. Newspaper, Magazine, Radio) is added and managed separately.
              </p>
            </div>
          )}

          {!isLoading && !loadError && items.length > 0 && (
            <>
              <div className="space-y-3">
                {items.map(item => (
                  <InventoryItemRow
                    key={item.userServiceId ?? item.serviceId}
                    item={item}
                    onUpdated={handleItemUpdated}
                    onDeleted={handleItemDeleted}
                    onToggleExpand={handleToggleExpand}
                    onToggled={handleSidebarSync}
                    onDeleteRequest={handleDeleteRequest}
                  />
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-100 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  {items.length} format{items.length !== 1 ? 's' : ''} configured
                </span>
                <div className="flex items-center gap-1.5 text-xs text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{items.filter(i => i.isActive).length} active</span>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}