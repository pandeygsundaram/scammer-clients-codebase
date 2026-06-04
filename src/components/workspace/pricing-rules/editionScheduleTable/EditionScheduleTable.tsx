import { CalendarDays, RefreshCw } from 'lucide-react';

import { Badge } from '@/components/ui/badge';

import type {
  DeadlineInfo,
  DurationType,
  EditionEditState,
  UIScheduleEntry,
} from '../pricing.types';
import { EditionScheduleRow } from './EditionScheduleRow';
import { SkeletonRow } from '../MagazineSharedComponents';

interface EditionScheduleTableProps {
  durationType: string | null;
  isLoading: boolean;
  isLoadingExpired: boolean;
  expiredEntries: UIScheduleEntry[];
  upcomingEntries: UIScheduleEntry[];
  editState: EditionEditState;
  deletingId: string | null;
  togglingId: string | null;
  isSavingEdit: boolean;
  getDeadlineInfo: (entry: UIScheduleEntry) => DeadlineInfo | null;
  onEditStateChange: (state: EditionEditState) => void;
  onStartEdit: (entry: UIScheduleEntry) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onToggleActive: (entry: UIScheduleEntry) => void;
  onRefresh: () => void;
}

export function EditionScheduleTable({
  durationType,
  isLoading,
  isLoadingExpired,
  expiredEntries,
  upcomingEntries,
  editState,
  deletingId,
  togglingId,
  isSavingEdit,
  getDeadlineInfo,
  onEditStateChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onToggleActive,
  onRefresh,
}: EditionScheduleTableProps) {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays size={16} className="text-[#4880FF]" />
          <span className="text-sm font-medium text-slate-700">
            Edition Schedule — <span className="text-[#4880FF]">{durationType}</span>
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {isLoadingExpired ? (
            <Badge
              variant="outline"
              className="text-[10px] border-slate-200 text-slate-400 animate-pulse"
            >
              Loading…
            </Badge>
          ) : expiredEntries.length > 0 ? (
            <Badge
              variant="outline"
              className="text-[10px] border-red-200 bg-red-50 text-red-600"
            >
              {expiredEntries.length} expired
            </Badge>
          ) : null}

          <Badge
            variant="outline"
            className="text-[10px] border-emerald-200 bg-emerald-50 text-emerald-700"
          >
            {isLoading ? '…' : upcomingEntries.length} upcoming
          </Badge>

          <button
            onClick={onRefresh}
            disabled={isLoading}
            title="Refresh"
            className="p-1 rounded text-slate-400 hover:text-[#4880FF] hover:bg-blue-50 transition-colors disabled:opacity-40"
          >
            <RefreshCw size={13} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="bg-slate-50/50 px-5 py-2.5 grid grid-cols-12 gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
        <div className="col-span-3">Edition</div>
        <div className="col-span-2">Date / Deadline</div>
        <div className="col-span-2 text-center">Status</div>
        <div className="col-span-2 text-center">Multiplier</div>
        <div className="col-span-1 text-right">Price*</div>
        <div className="col-span-1 text-center">Active</div>
        <div className="col-span-1 text-center">Actions</div>
      </div>

      <div className="max-h-[440px] overflow-y-auto divide-y divide-slate-100">
        {isLoading ? (
          <>
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </>
        ) : (
          <>
            {expiredEntries.length > 0 && (
              <>
                <div className="px-5 py-2 bg-red-50/50 border-b border-red-100">
                  <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider">
                    Expired Issues
                  </span>
                </div>
                {expiredEntries.map((entry, index) => (
                  <EditionScheduleRow
                    key={entry.id}
                    entry={entry}
                    index={index}
                    bucket="expired"
                    editState={editState}
                    deletingId={deletingId}
                    togglingId={togglingId}
                    isSavingEdit={isSavingEdit}
                    deadline={null}
                    onEditStateChange={onEditStateChange}
                    onStartEdit={onStartEdit}
                    onCancelEdit={onCancelEdit}
                    onSaveEdit={onSaveEdit}
                    onDelete={onDelete}
                    onToggleActive={onToggleActive}
                  />
                ))}
              </>
            )}

            {expiredEntries.length > 0 && upcomingEntries.length > 0 && (
              <div className="px-5 py-2 bg-emerald-50/50 border-y border-emerald-100">
                <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">
                  Upcoming Issues
                </span>
              </div>
            )}

            {upcomingEntries.map((entry, index) => (
              <EditionScheduleRow
                key={entry.id}
                entry={entry}
                index={index}
                bucket="upcoming"
                editState={editState}
                deletingId={deletingId}
                togglingId={togglingId}
                isSavingEdit={isSavingEdit}
                deadline={getDeadlineInfo(entry)}
                onEditStateChange={onEditStateChange}
                onStartEdit={onStartEdit}
                onCancelEdit={onCancelEdit}
                onSaveEdit={onSaveEdit}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
              />
            ))}

            {upcomingEntries.length === 0 && expiredEntries.length === 0 && (
              <div className="px-5 py-14 text-center">
                <CalendarDays size={30} className="text-slate-200 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-500">
                  No editions scheduled yet
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Use the form below to add your first edition
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <div className="px-5 py-2.5 bg-slate-50/80 border-t border-slate-100">
        <p className="text-[10px] text-slate-400">
          * Example price based on ₹1,00,000 base ad
        </p>
      </div>
    </div>
  );
}
