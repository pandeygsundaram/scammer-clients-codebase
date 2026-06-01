"use client";

import { MediaType } from "@/lib/api/bookingDeadline";
import { useBookingDeadline } from "./useBookingDeadline";
import { SameDeadlineForm } from "./SameDeadlineForm";
import { DeadlineDaysTable } from "./DeadlineDaysTable";
import { BookingDeadlineSummary } from "./BookingDeadlineSummary";
import { SameDeadlineToggle } from "./SameDeadlineToggle";



export function BookingDeadline() {
  const mediaType: MediaType = "newsagency";

  const {
    deadline,
    deadlineMap,
    sameForAll,
    loading,
    saving,
    applySameForAll,
    updateDeadline,
    updateAllLeadTime,
    updateAllCutoffTime,
    saveDeadline,
  } = useBookingDeadline(mediaType);

  if (loading) {
    return (
      <div className="rounded-[16px] border border-[#DCE6F5] bg-white p-6">
        Loading booking deadline...
      </div>
    );
  }

  return (
    <div className="rounded-[16px] border border-[#D6E4FF] bg-white overflow-hidden shadow-sm">
      <div className="bg-[#F0F5FF] px-5 py-4 border-b border-[#D6E4FF]">
        <h2 className="text-[18px] font-[500] text-[#1D293D]">
          Ad Booking Deadline
        </h2>
        <p className="mt-1 text-[14px] font-[400] text-[#62748E]">
          Set cutoff time before each publication day
        </p>
      </div>

      <div className="p-[20px]">
        <div className="rounded-[10px] border border-[#FEE685] font-[400] bg-[#FFFBEBB2] px-4 py-3 text-[12px] text-[#973C00]">
          ⚠️ Agencies must submit ad materials <b>before the deadline</b> for
          layout, printing, and distribution. Late submissions will not be
          accepted.
        </div>

        <SameDeadlineToggle
          sameForAll={sameForAll}
          onChange={applySameForAll}
        />

        {sameForAll ? (
          <SameDeadlineForm
            deadline={deadline}
            onLeadTimeChange={updateAllLeadTime}
            onCutoffTimeChange={updateAllCutoffTime}
          />
        ) : (
          <DeadlineDaysTable
            deadlineMap={deadlineMap}
            sameForAll={sameForAll}
            onUpdateDeadline={updateDeadline}
          />
        )}

     { sameForAll &&  <BookingDeadlineSummary deadlineMap={deadlineMap} />}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={saveDeadline}
            className="rounded-[10px] bg-[#4880FF] px-5 py-2 text-[14px] font-[600] text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Deadline"}
          </button>
        </div>
      </div>
    </div>
  );
}