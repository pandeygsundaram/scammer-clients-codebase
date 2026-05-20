import { Info } from 'lucide-react';

import type {
  DeadlineInfo,
  DurationType,
  EditionEditState,
  EditionFormState,
  UIScheduleEntry,
} from '../pricing.types';
import { AddEditionForm } from '../AddEditionForm';
import { BookingDeadlineCard } from '../BookingDeadlineCard';
import { EditionScheduleTable } from './EditionScheduleTable';
import { SectionHeader,InfoBox } from '../MagazineSharedComponents';

interface EditionSchedulePricingSectionProps {
  durationType: DurationType;
  isLoading: boolean;
  isLoadingExpired: boolean;
  upcomingEntries: UIScheduleEntry[];
  expiredEntries: UIScheduleEntry[];
  deadlineDays: number;
  isSavingDeadline: boolean;
  hasDeadlineConfig: boolean;
  addForm: EditionFormState;
  isAdding: boolean;
  editState: EditionEditState;
  deletingId: string | null;
  togglingId: string | null;
  isSavingEdit: boolean;
  getDeadlineInfo: (entry: UIScheduleEntry) => DeadlineInfo | null;
  onDeadlineDaysChange: (raw: string) => void;
  onAddFormChange: (form: EditionFormState) => void;
  onAddEntry: () => void;
  onEditStateChange: (state: EditionEditState) => void;
  onStartEdit: (entry: UIScheduleEntry) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onToggleActive: (entry: UIScheduleEntry) => void;
  onRefresh: () => void;
}

export function EditionSchedulePricingSection({
  durationType,
  isLoading,
  isLoadingExpired,
  upcomingEntries,
  expiredEntries,
  deadlineDays,
  isSavingDeadline,
  hasDeadlineConfig,
  addForm,
  isAdding,
  editState,
  deletingId,
  togglingId,
  isSavingEdit,
  getDeadlineInfo,
  onDeadlineDaysChange,
  onAddFormChange,
  onAddEntry,
  onEditStateChange,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
  onDelete,
  onToggleActive,
  onRefresh,
}: EditionSchedulePricingSectionProps) {
  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
      <SectionHeader
        title="Edition Schedule & Pricing"
        subtitle="Manage upcoming magazine issues and set price multipliers per edition"
      />

      <div className="p-6 space-y-6">
        <InfoBox>
          <span className="font-semibold">How it works:</span> Each edition is
          saved to the system and appears in the booking flow. Set a{' '}
          <span className="font-semibold">Price Multiplier</span> above 1.0 for
          premium/festive issues, or below 1.0 for discounted rates. Final Cost =
          Base Price × Position Multiplier × Edition Multiplier.
        </InfoBox>

        <BookingDeadlineCard
          deadlineDays={deadlineDays}
          isSavingDeadline={isSavingDeadline}
          hasDeadlineConfig={hasDeadlineConfig}
          isLoading={isLoading}
          onDeadlineDaysChange={onDeadlineDaysChange}
        />

        <EditionScheduleTable
          durationType={durationType}
          isLoading={isLoading}
          isLoadingExpired={isLoadingExpired}
          expiredEntries={expiredEntries}
          upcomingEntries={upcomingEntries}
          editState={editState}
          deletingId={deletingId}
          togglingId={togglingId}
          isSavingEdit={isSavingEdit}
          getDeadlineInfo={getDeadlineInfo}
          onEditStateChange={onEditStateChange}
          onStartEdit={onStartEdit}
          onCancelEdit={onCancelEdit}
          onSaveEdit={onSaveEdit}
          onDelete={onDelete}
          onToggleActive={onToggleActive}
          onRefresh={onRefresh}
        />

        <AddEditionForm
          form={addForm}
          isAdding={isAdding}
          onFormChange={onAddFormChange}
          onAddEntry={onAddEntry}
        />

        <div className="bg-[#EEF3FF] border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info size={15} className="text-[#4880FF] mt-0.5 shrink-0" />
          <p className="text-[12px] text-[#4880FF] leading-relaxed">
            <span className="font-semibold">Quick guide:</span> Each row is saved
            to the backend. <span className="font-medium">Expired</span> editions
            are read-only. For <span className="font-medium">Upcoming</span>{' '}
            editions, click the <span className="font-medium">pencil icon</span>{' '}
            to edit inline, then the{' '}
            <span className="font-medium">checkmark</span> to save. The booking
            deadline auto-saves after you stop typing.
          </p>
        </div>
      </div>
    </div>
  );
}
