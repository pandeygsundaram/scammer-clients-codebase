import { AlertTriangle, Clock, Loader2 } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import { getDeadlineExampleDate } from './pricing.helpers';

interface BookingDeadlineCardProps {
  deadlineDays: number;
  isSavingDeadline: boolean;
  hasDeadlineConfig: boolean;
  isLoading: boolean;
  onDeadlineDaysChange: (raw: string) => void;
}

export function BookingDeadlineCard({
  deadlineDays,
  isSavingDeadline,
  hasDeadlineConfig,
  isLoading,
  onDeadlineDaysChange,
}: BookingDeadlineCardProps) {
  return (
    <div className="space-y-2">
      <Label className="text-sm font-medium text-slate-700">
        Booking Deadline (Days Before Issue Date)
      </Label>

      <div className="flex flex-col gap-3">
        <div className="bg-white border border-slate-200 rounded-lg px-4 py-3.5 flex items-center gap-3">
          <Clock size={16} className="text-[#4880FF] shrink-0" />

          <div className="flex-1 min-w-0">
            <p className="text-sm text-slate-800 font-medium">
              Ad Booking Deadline
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Close bookings this many days before issue publication
              {!hasDeadlineConfig && !isLoading && (
                <span className="ml-2 text-amber-500">
                  — config not found on server, display-only
                </span>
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
              onChange={(e) => onDeadlineDaysChange(e.target.value)}
              disabled={isSavingDeadline}
              className="h-8 w-16 bg-slate-50 border-slate-200 focus:border-[#4880FF] text-center rounded-[8px] text-sm font-semibold text-slate-900"
            />
            <span className="text-xs text-slate-500 whitespace-nowrap">
              days before
            </span>
          </div>
        </div>

        <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl overflow-hidden">
          <div className="px-6 pt-4 pb-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-amber-600 uppercase tracking-wider font-semibold">
                  Deadline
                </span>
                <span className="bg-white border border-amber-300 rounded-lg px-3 py-1 text-sm font-semibold text-amber-800">
                  {getDeadlineExampleDate(deadlineDays)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-red-500 uppercase tracking-wider font-semibold">
                  Publish Date
                </span>
                <span className="bg-white border border-red-200 rounded-lg px-3 py-1 text-sm font-semibold text-red-700">
                  15 Apr
                </span>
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
              <span className="font-semibold">{deadlineDays}-day</span> buffer
              for processing placements. Changes are auto-saved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
