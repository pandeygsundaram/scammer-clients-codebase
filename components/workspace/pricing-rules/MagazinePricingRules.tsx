// ─────────────────────────────────────────────────────────────────────────────
// src/components/workspace/pricing-rules/MagazinePricingRules.tsx
//
//
// ─────────────────────────────────────────────────────────────────────────────

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Plus, X, Info, CalendarDays, Clock,
  Loader2, CheckCircle2, AlertTriangle, CalendarIcon,
  Edit2, Trash2, RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  issuePricingAPI,
  bookingDeadlineAPI,
  type IssuePricingItem,
  type BookingDeadlineConfig,
} from '@/lib/api/issuePricing';

// ─── Constants ────────────────────────────────────────────────────────────────

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MEDIA_TYPE = 'magazine' as const;

// ─── Types ────────────────────────────────────────────────────────────────────

interface UIScheduleEntry {
  id: string;
  name: string;
  start_date: string;
  end_date: string | null;
  price_multiplier: number;
  deadline_date: string | null;
  is_expired: boolean;
  status: 'upcoming' | 'expired' | 'archived';
  isOptimistic?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDateDisplay(isoDate: string | null): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate + 'T00:00:00');
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function parseISO(isoDate: string): Date {
  return new Date(isoDate + 'T00:00:00');
}

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toUIEntry(item: IssuePricingItem): UIScheduleEntry {
  return {
    id: item.id,
    name: item.name,
    start_date: item.start_date,
    end_date: item.end_date,
    price_multiplier: parseFloat(item.price_multiplier) || 1.0,
    deadline_date: item.deadline_date,
    is_expired: item.is_expired,
    status: item.status,
  };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
      <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
      <p className="text-xs text-blue-700 leading-relaxed">{children}</p>
    </div>
  );
}

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
      <h3 className="text-lg font-medium text-slate-800">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="px-5 py-3.5 grid grid-cols-12 gap-3 items-center animate-pulse border-b border-slate-100">
      <div className="col-span-3 h-4 bg-slate-100 rounded" />
      <div className="col-span-2 h-4 bg-slate-100 rounded" />
      <div className="col-span-2 h-5 bg-slate-100 rounded mx-auto w-20" />
      <div className="col-span-2 h-8 bg-slate-100 rounded mx-auto w-20" />
      <div className="col-span-1 h-4 bg-slate-100 rounded ml-auto w-16" />
      <div className="col-span-1 h-5 bg-slate-100 rounded mx-auto w-8" />
      <div className="col-span-1 h-5 bg-slate-100 rounded mx-auto w-12" />
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function MagazinePricingRules() {

  // ── Remote data ────────────────────────────────────────────────────────────
  const [upcomingEntries, setUpcomingEntries] = useState<UIScheduleEntry[]>([]);
  const [expiredEntries,  setExpiredEntries]  = useState<UIScheduleEntry[]>([]);
  const [deadlineConfig,  setDeadlineConfig]  = useState<BookingDeadlineConfig | null>(null);

  // ── Loading ────────────────────────────────────────────────────────────────
  const [isLoading,        setIsLoading]        = useState(true);
  const [isLoadingExpired, setIsLoadingExpired] = useState(false);
  const [loadError,        setLoadError]        = useState<string | null>(null);

  // ── Edit state ─────────────────────────────────────────────────────────────
  const [editingId,    setEditingId]    = useState<string | null>(null);
  const [editingName,  setEditingName]  = useState('');
  const [editingDate,  setEditingDate]  = useState<Date | undefined>(undefined);
  const [editingMult,  setEditingMult]  = useState('');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // ── Delete state ───────────────────────────────────────────────────────────
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // ── Add form ───────────────────────────────────────────────────────────────
  const [newName,       setNewName]       = useState('');
  const [newDate,       setNewDate]       = useState<Date | undefined>(undefined);
  const [newMultiplier, setNewMultiplier] = useState('1.0');
  const [isAdding,      setIsAdding]      = useState(false);

  // ── Deadline ───────────────────────────────────────────────────────────────
  const [deadlineDays,     setDeadlineDays]     = useState(5);
  const [isSavingDeadline, setIsSavingDeadline] = useState(false);
  const deadlineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Data fetching ──────────────────────────────────────────────────────────
  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [upcoming, deadline] = await Promise.all([
        issuePricingAPI.getAll(MEDIA_TYPE),
        bookingDeadlineAPI.get(MEDIA_TYPE),
      ]);
      setUpcomingEntries(upcoming.map(toUIEntry));
      setDeadlineConfig(deadline);
      if (deadline) setDeadlineDays(deadline.booking_deadline);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to load pricing data';
      setLoadError(msg);
      toast.error('Could not load pricing data', { description: msg });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchExpired = useCallback(async () => {
    setIsLoadingExpired(true);
    try {
      const expired = await issuePricingAPI.getExpired(MEDIA_TYPE);
      setExpiredEntries(expired.map(toUIEntry));
    } catch {
      // Non-critical — silent
    } finally {
      setIsLoadingExpired(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    fetchExpired();
  }, [fetchAll, fetchExpired]);

  // ── Booking deadline — debounced save ──────────────────────────────────────
  const handleDeadlineDaysChange = (raw: string) => {
    const val = Math.max(0, Math.min(30, parseInt(raw) || 0));
    setDeadlineDays(val);

    if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
    deadlineTimer.current = setTimeout(async () => {
      if (!deadlineConfig?.id) return;
      setIsSavingDeadline(true);
      try {
        const updated = await bookingDeadlineAPI.update(deadlineConfig.id, {
          booking_deadline: val,
        });
        if (updated) setDeadlineConfig(updated);
        toast.success('Booking deadline saved');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Could not save deadline';
        toast.error('Failed to update deadline', { description: msg });
        setDeadlineDays(deadlineConfig.booking_deadline);
      } finally {
        setIsSavingDeadline(false);
      }
    }, 800);
  };

  // ── Add new edition ────────────────────────────────────────────────────────
  const handleAddEntry = async () => {
    if (!newName.trim()) { toast.error('Edition name is required'); return; }
    if (!newDate)         { toast.error('Publish date is required'); return; }

    const mult = Math.max(0.01, parseFloat(newMultiplier) || 1.0);
    setIsAdding(true);
    try {
      await issuePricingAPI.create({
        media_type: MEDIA_TYPE,
        name: newName.trim(),
        start_date: toISODate(newDate),
        price_multiplier: mult,
      });
      toast.success('Edition added', {
        description: `"${newName.trim()}" — ${formatDateDisplay(toISODate(newDate))}`,
      });
      setNewName('');
      setNewDate(undefined);
      setNewMultiplier('1.0');
      await fetchAll();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not add edition';
      toast.error('Failed to add edition', { description: msg });
    } finally {
      setIsAdding(false);
    }
  };

  // ── Edit ───────────────────────────────────────────────────────────────────
  const handleStartEdit = (entry: UIScheduleEntry) => {
    setEditingId(entry.id);
    setEditingName(entry.name);
    setEditingDate(parseISO(entry.start_date));
    setEditingMult(entry.price_multiplier.toString());
  };

  const handleCancelEdit = () => setEditingId(null);

  const handleSaveEdit = async (id: string) => {
    if (!editingName.trim()) { toast.error('Edition name is required'); return; }
    if (!editingDate)         { toast.error('Date is required'); return; }

    const mult = Math.max(0.01, parseFloat(editingMult) || 1.0);
    setIsSavingEdit(true);

    // Optimistic update
    setUpcomingEntries(prev =>
      prev.map(e => e.id === id
        ? { ...e, name: editingName.trim(), start_date: toISODate(editingDate), price_multiplier: mult, isOptimistic: true }
        : e
      )
    );

    try {
      await issuePricingAPI.update(id, {
        name: editingName.trim(),
        start_date: toISODate(editingDate),
        price_multiplier: mult,
      });
      toast.success('Edition updated');
      setEditingId(null);
      await fetchAll();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not update edition';
      toast.error('Failed to update', { description: msg });
      await fetchAll(); // Revert optimistic update
    } finally {
      setIsSavingEdit(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    // Optimistic removal
    setUpcomingEntries(prev => prev.filter(e => e.id !== id));
    try {
      await issuePricingAPI.delete(id);
      toast.success(`"${name}" deleted`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not delete edition';
      toast.error('Failed to delete', { description: msg });
      await fetchAll(); // Restore
    } finally {
      setDeletingId(null);
    }
  };

  // ── Compute booking deadline for an entry ──────────────────────────────────
  const getDeadlineInfo = (entry: UIScheduleEntry): { str: string; isPast: boolean } | null => {
    const today = new Date(); today.setHours(0,0,0,0);

    if (entry.deadline_date) {
      const dl = parseISO(entry.deadline_date);
      return { str: formatDateDisplay(entry.deadline_date), isPast: dl < today };
    }
    if (deadlineDays > 0 && entry.start_date) {
      const d = parseISO(entry.start_date);
      d.setDate(d.getDate() - deadlineDays);
      return { str: formatDateDisplay(toISODate(d)), isPast: d < today };
    }
    return null;
  };

  // ── Row renderer ───────────────────────────────────────────────────────────
  const renderRow = (entry: UIScheduleEntry, idx: number, bucket: 'expired' | 'upcoming') => {
    const isEditing  = editingId === entry.id;
    const isDeleting = deletingId === entry.id;
    const deadline   = bucket === 'upcoming' ? getDeadlineInfo(entry) : null;
    const displayMult = isEditing ? (parseFloat(editingMult) || 1.0) : entry.price_multiplier;

    return (
      <div
        key={entry.id}
        className={`px-5 py-3 grid grid-cols-12 gap-3 items-center text-sm transition-all duration-200 ${
          isDeleting           ? 'opacity-25 pointer-events-none' :
          entry.isOptimistic   ? 'opacity-60' :
          bucket === 'expired' ? 'bg-red-50/30 opacity-60' :
          idx % 2 === 0        ? 'bg-white' : 'bg-slate-50/30'
        }`}
      >
        {/* Edition name */}
        <div className="col-span-3 font-medium">
          {isEditing ? (
            <Input
              value={editingName}
              onChange={e => setEditingName(e.target.value)}
              className="h-7 text-xs bg-white border-[#4880FF] focus:ring-[#4880FF]"
              autoFocus
            />
          ) : (
            <span className={bucket === 'expired' ? 'line-through text-slate-400' : 'text-slate-800'}>
              {entry.name}
            </span>
          )}
        </div>

        {/* Date / deadline */}
        <div className="col-span-2">
          {isEditing ? (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="h-7 w-full justify-start text-xs bg-white border-[#4880FF]">
                  <CalendarIcon size={11} className="mr-1 text-slate-400" />
                  {editingDate
                    ? formatDateDisplay(toISODate(editingDate))
                    : <span className="text-slate-400">Pick date</span>
                  }
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={editingDate} onSelect={setEditingDate} initialFocus />
              </PopoverContent>
            </Popover>
          ) : (
            <>
              <div className={`flex items-center gap-1.5 text-xs ${bucket === 'expired' ? 'text-slate-400' : 'text-slate-500'}`}>
                <Clock size={12} className={bucket === 'expired' ? 'text-red-300' : 'text-slate-400'} />
                {formatDateDisplay(entry.start_date)}
              </div>
              {deadline && (
                <div className={`flex items-center gap-1 mt-1 ${deadline.isPast ? 'text-red-500' : 'text-amber-600'}`}>
                  <AlertTriangle size={10} className="shrink-0" />
                  <span className="text-[10px]">Book by: {deadline.str}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Status badge */}
        <div className="col-span-2 flex justify-center">
          {bucket === 'expired' ? (
            <Badge variant="outline" className="text-[10px] border-red-200 bg-red-50 text-red-500 px-2.5 py-0.5">
              Expired
            </Badge>
          ) : deadline?.isPast ? (
            <div className="flex flex-col items-center gap-0.5">
              <Badge variant="outline" className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-600 px-2.5 py-0.5">
                Upcoming
              </Badge>
              <Badge variant="outline" className="text-[9px] border-red-200 bg-red-50 text-red-500 px-1.5 py-0">
                Deadline Passed
              </Badge>
            </div>
          ) : (
            <Badge variant="outline" className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-600 px-2.5 py-0.5">
              Upcoming
            </Badge>
          )}
        </div>

        {/* Multiplier */}
        <div className="col-span-2 flex justify-center">
          <div className="flex flex-col items-center gap-0.5">
            {isEditing ? (
              <Input
                type="number" step="0.05" min="0.1" max="10"
                value={editingMult}
                onChange={e => setEditingMult(e.target.value)}
                className="h-8 w-20 text-center text-xs font-semibold bg-slate-50 border-slate-200 focus:border-[#4880FF]"
              />
            ) : (
              <span className="text-xs font-semibold text-slate-700">{entry.price_multiplier}×</span>
            )}
            <span className={`text-[10px] font-medium ${
              displayMult > 1 ? 'text-[#4880FF]' : displayMult < 1 ? 'text-emerald-600' : 'text-slate-400'
            }`}>
              {displayMult > 1
                ? `+${((displayMult - 1) * 100).toFixed(0)}% surge`
                : displayMult < 1
                ? `${((displayMult - 1) * 100).toFixed(0)}% discount`
                : '100% (base)'}
            </span>
          </div>
        </div>

        {/* Example price at ₹1L base */}
        <div className="col-span-1 text-right">
          <span className={`text-sm font-medium ${
            bucket === 'expired'           ? 'text-slate-400'
            : entry.price_multiplier > 1  ? 'text-[#4880FF]'
            : entry.price_multiplier < 1  ? 'text-emerald-600'
            : 'text-slate-700'
          }`}>
            ₹{(100000 * entry.price_multiplier).toLocaleString('en-IN')}
          </span>
        </div>

        {/* Active — reserved for future toggle endpoint */}
        <div className="col-span-1 flex justify-center">
          <span className="text-[10px] text-slate-400">—</span>
        </div>

        {/* Actions */}
        <div className="col-span-1 flex justify-center gap-1">
          {bucket === 'upcoming' ? (
            isEditing ? (
              <>
                <button
                  onClick={() => handleSaveEdit(entry.id)}
                  disabled={isSavingEdit}
                  className="p-1 rounded hover:bg-emerald-50 text-emerald-500 hover:text-emerald-600 transition-colors disabled:opacity-50"
                  title="Save changes"
                >
                  {isSavingEdit
                    ? <Loader2 size={14} className="animate-spin" />
                    : <CheckCircle2 size={14} />
                  }
                </button>
                <button
                  onClick={handleCancelEdit}
                  disabled={isSavingEdit}
                  className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
                  title="Cancel"
                >
                  <X size={14} />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => handleStartEdit(entry)}
                  disabled={!!deletingId || !!editingId}
                  className="p-1 rounded hover:bg-blue-50 text-slate-400 hover:text-[#4880FF] transition-colors disabled:opacity-40"
                  title="Edit edition"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  onClick={() => handleDelete(entry.id, entry.name)}
                  disabled={!!deletingId || !!editingId}
                  className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors disabled:opacity-40"
                  title="Delete edition"
                >
                  {isDeleting
                    ? <Loader2 size={13} className="animate-spin text-red-400" />
                    : <Trash2 size={13} />
                  }
                </button>
              </>
            )
          ) : (
            <span className="text-[10px] text-slate-400">—</span>
          )}
        </div>
      </div>
    );
  };

  // ── Error fallback ─────────────────────────────────────────────────────────
  if (loadError && !isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-sm">
        <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
        <p className="text-slate-700 font-medium mb-1">Failed to load pricing data</p>
        <p className="text-sm text-slate-400 mb-5">{loadError}</p>
        <Button
          onClick={() => { fetchAll(); fetchExpired(); }}
          variant="outline"
          className="h-9 border-slate-200 text-slate-600 hover:border-[#4880FF] hover:text-[#4880FF]"
        >
          <RefreshCw size={14} className="mr-1.5" /> Try Again
        </Button>
      </div>
    );
  }

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="space-y-8">

      {/* ══════════════════════════════════════════════════════════════
          SECTION 1 — EDITION SCHEDULE
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <SectionHeader
          title="Edition Schedule & Pricing"
          subtitle="Manage upcoming magazine issues and set price multipliers per edition"
        />

        <div className="p-6 space-y-6">
          <InfoBox>
            <span className="font-semibold">How it works:</span> Each edition you add is saved to the system
            and appears in the booking flow. Set a <span className="font-semibold">Price Multiplier</span> above
            1.0 for premium/festive issues, or below 1.0 for discounted rates.
            Final Cost = Base Price × Position Multiplier × Edition Multiplier.
          </InfoBox>

          {/* ── Booking Deadline ────────────────────────────────────────────── */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-slate-700">
              Booking Deadline (Days Before Issue Date)
            </Label>

            <div className="flex flex-col gap-3">
              <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5 flex items-center gap-3">
                <Clock size={16} className="text-[#4880FF] shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-slate-800 font-medium">Ad Booking Deadline</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Close bookings this many days before issue publication
                    {!deadlineConfig && !isLoading && (
                      <span className="ml-2 text-amber-500">— config not found, changes may not persist</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isSavingDeadline && (
                    <Loader2 size={13} className="text-[#4880FF] animate-spin" />
                  )}
                  <Input
                    type="number"
                    min={0}
                    max={30}
                    value={deadlineDays}
                    onChange={e => handleDeadlineDaysChange(e.target.value)}
                    disabled={isSavingDeadline}
                    className="h-8 w-16 bg-slate-50 border-slate-200 focus:border-[#4880FF] text-center text-sm font-semibold text-slate-900"
                  />
                  <span className="text-xs text-slate-500 whitespace-nowrap">days before</span>
                </div>
              </div>

              {/* Timeline visual */}
              <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl overflow-hidden">
                <div className="px-6 pt-4 pb-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-amber-600 uppercase tracking-wider font-semibold">Deadline</span>
                      <span className="bg-white border border-amber-300 rounded-lg px-3 py-1 text-sm font-semibold text-amber-800">
                        {(() => {
                          const d = new Date(2026, 3, 15);
                          d.setDate(d.getDate() - deadlineDays);
                          return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
                        })()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-red-500 uppercase tracking-wider font-semibold">Publish Date</span>
                      <span className="bg-white border border-red-200 rounded-lg px-3 py-1 text-sm font-semibold text-red-700">15 Apr</span>
                    </div>
                  </div>
                  <div className="flex items-center mt-2.5 mx-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
                    <div className="flex-1 relative">
                      <div className="h-0.5 bg-gradient-to-r from-amber-400 to-red-400 w-full" />
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-slate-500 whitespace-nowrap">
                        {deadlineDays} day{deadlineDays !== 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full bg-red-400 shrink-0" />
                  </div>
                </div>
                <div className="px-5 py-2.5 bg-amber-100/50 border-t border-amber-200/60 flex items-center gap-2">
                  <AlertTriangle size={13} className="text-amber-600 shrink-0" />
                  <p className="text-amber-700 text-[12px] leading-relaxed">
                    Ads cannot be accepted on the publish date. Ensure a{' '}
                    <span className="font-semibold">{deadlineDays}-day</span> buffer for processing placements.
                    Changes are auto-saved.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ── Schedule Table ─────────────────────────────────────────────── */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">

            {/* Table toolbar */}
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarDays size={16} className="text-[#4880FF]" />
                <span className="text-sm font-medium text-slate-700">Edition Schedule</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {isLoadingExpired ? (
                  <Badge variant="outline" className="text-[10px] border-slate-200 text-slate-400 animate-pulse">
                    Loading…
                  </Badge>
                ) : expiredEntries.length > 0 ? (
                  <Badge variant="outline" className="text-[10px] border-red-200 bg-red-50 text-red-600">
                    {expiredEntries.length} expired
                  </Badge>
                ) : null}
                <Badge variant="outline" className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-700">
                  {isLoading ? '…' : upcomingEntries.length} upcoming
                </Badge>
                <button
                  onClick={() => { fetchAll(); fetchExpired(); }}
                  disabled={isLoading}
                  title="Refresh"
                  className="p-1 rounded text-slate-400 hover:text-[#4880FF] hover:bg-blue-50 transition-colors disabled:opacity-40"
                >
                  <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
                </button>
              </div>
            </div>

            {/* Column headers */}
            <div className="bg-slate-50/50 px-5 py-2.5 grid grid-cols-12 gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
              <div className="col-span-3">Edition</div>
              <div className="col-span-2">Date / Deadline</div>
              <div className="col-span-2 text-center">Status</div>
              <div className="col-span-2 text-center">Multiplier</div>
              <div className="col-span-1 text-right">Price*</div>
              <div className="col-span-1 text-center">Active</div>
              <div className="col-span-1 text-center">Actions</div>
            </div>

            {/* Rows */}
            <div className="max-h-[440px] overflow-y-auto divide-y divide-slate-100">
              {isLoading ? (
                <>
                  <SkeletonRow /><SkeletonRow /><SkeletonRow /><SkeletonRow />
                </>
              ) : (
                <>
                  {/* Expired */}
                  {expiredEntries.length > 0 && (
                    <>
                      <div className="px-5 py-2 bg-red-50/50 border-b border-red-100">
                        <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider">
                          Expired Issues
                        </span>
                      </div>
                      {expiredEntries.map((entry, idx) => renderRow(entry, idx, 'expired'))}
                    </>
                  )}

                  {/* Divider */}
                  {expiredEntries.length > 0 && upcomingEntries.length > 0 && (
                    <div className="px-5 py-2 bg-emerald-50/50 border-y border-emerald-100">
                      <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">
                        Upcoming Issues
                      </span>
                    </div>
                  )}

                  {/* Upcoming */}
                  {upcomingEntries.map((entry, idx) => renderRow(entry, idx, 'upcoming'))}

                  {/* Empty state */}
                  {upcomingEntries.length === 0 && expiredEntries.length === 0 && (
                    <div className="px-5 py-14 text-center">
                      <CalendarDays size={30} className="text-slate-200 mx-auto mb-3" />
                      <p className="text-sm font-medium text-slate-500">No editions scheduled yet</p>
                      <p className="text-xs text-slate-400 mt-1">
                        Use the form below to add your first edition
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer note */}
            <div className="px-5 py-2.5 bg-slate-50/80 border-t border-slate-100">
              <p className="text-[10px] text-slate-400">
                * Example price based on ₹1,00,000 base ad
              </p>
            </div>
          </div>

          {/* ── Add Edition Form ────────────────────────────────────────────── */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#4880FF]/5 px-5 py-2.5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded bg-[#4880FF] flex items-center justify-center shrink-0">
                  <Plus size={12} className="text-white" />
                </div>
                <span className="text-xs font-semibold text-slate-700">Add New Edition</span>
              </div>
              <span className="text-[10px] text-slate-400 hidden sm:block">
                Fields marked <span className="text-red-400">*</span> are required
              </span>
            </div>

            <div className="bg-slate-50/50 px-5 py-3.5">
              <div className="grid grid-cols-12 gap-3 items-end">

                {/* Name */}
                <div className="col-span-3 space-y-1">
                  <label className="text-[10px] text-slate-500 font-medium">
                    Edition Name <span className="text-red-400">*</span>
                  </label>
                  <Input
                    placeholder="e.g., April 2027"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAddEntry()}
                    className="h-8 text-xs bg-white border-slate-200 focus:border-[#4880FF]"
                  />
                </div>

                {/* Publish date */}
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] text-slate-500 font-medium">
                    Publish Date <span className="text-red-400">*</span>
                  </label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="h-8 w-full justify-start text-xs bg-white border-slate-200 hover:bg-white focus:border-[#4880FF]"
                      >
                        <CalendarIcon size={12} className="mr-1.5 text-slate-400 shrink-0" />
                        {newDate
                          ? <span className="truncate">{formatDateDisplay(toISODate(newDate))}</span>
                          : <span className="text-slate-400">Pick a date</span>
                        }
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={newDate}
                        onSelect={setNewDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                {/* Spacer */}
                <div className="col-span-2" />

                {/* Multiplier */}
                <div className="col-span-2 space-y-1">
                  <label className="text-[10px] text-slate-500 font-medium text-center block">
                    Multiplier
                  </label>
                  <div className="flex justify-center">
                    <Input
                      type="number" step="0.05" min="0.1" max="10"
                      placeholder="1.0"
                      value={newMultiplier}
                      onChange={e => setNewMultiplier(e.target.value)}
                      className="h-8 w-20 text-center text-xs bg-white border-slate-200 focus:border-[#4880FF]"
                    />
                  </div>
                  {newMultiplier && (
                    <p className={`text-[10px] text-center font-medium ${
                      parseFloat(newMultiplier) > 1 ? 'text-[#4880FF]'
                      : parseFloat(newMultiplier) < 1 ? 'text-emerald-600'
                      : 'text-slate-400'
                    }`}>
                      {parseFloat(newMultiplier) > 1
                        ? `+${((parseFloat(newMultiplier) - 1) * 100).toFixed(0)}% surge`
                        : parseFloat(newMultiplier) < 1
                        ? `${((parseFloat(newMultiplier) - 1) * 100).toFixed(0)}% discount`
                        : 'Base rate'}
                    </p>
                  )}
                </div>

                {/* Add button */}
                <div className="col-span-3 flex justify-end">
                  <Button
                    onClick={handleAddEntry}
                    size="sm"
                    disabled={!newName.trim() || !newDate || isAdding}
                    className="h-8 bg-[#4880FF] hover:bg-[#3b6acc] text-white text-xs shadow-sm disabled:opacity-60"
                  >
                    {isAdding
                      ? <><Loader2 size={13} className="mr-1 animate-spin" /> Adding…</>
                      : <><Plus size={14} className="mr-1" /> Add Edition</>
                    }
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick guide */}
          <div className="bg-[#EEF3FF] border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
            <Info size={15} className="text-[#4880FF] mt-0.5 shrink-0" />
            <p className="text-[12px] text-[#4880FF] leading-relaxed">
              <span className="font-semibold">Quick guide:</span>{' '}
              Each row is saved to the backend. <span className="font-medium">Expired</span> editions are
              read-only. For <span className="font-medium">Upcoming</span> editions, click the{' '}
              <span className="font-medium">pencil icon</span> to edit inline, then the{' '}
              <span className="font-medium">checkmark</span> to save. The booking deadline auto-saves
              after you stop typing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}