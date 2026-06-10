import { useState } from "react";
import { MagazineIssuePricing } from "../../useDetailsDrawer";
import { SectionLabel } from "./DrawerConfigPanel";

const parseDeadlineDate = (value?: string | null): Date | null => {
  if (!value) return null;

  const datePart = value.split("T")[0];
  const [year, month, day] = datePart.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const isDeadlinePassed = (value?: string | null): boolean => {
  const deadline = parseDeadlineDate(value);

  if (!deadline) return false;

  deadline.setHours(23, 59, 59, 999);

  return deadline.getTime() < Date.now();
};

const formatShortDate = (value?: string | null): string => {
  const date = parseDeadlineDate(value);

  if (!date) return "Not available";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const formatDeadlineDateTime = (
  value?: string | null,
  time?: string | null,
): string => {
  const date = parseDeadlineDate(value);

  if (!date) return "Not available";

  const formattedDate = date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

  return time ? `${formattedDate} • ${time}` : formattedDate;
};

export function MagazineIssuesSection({
  issues,
  selectedIssueIds,
  getIssuePrice,
  onToggleIssue,
}: {
  issues: MagazineIssuePricing[];
  selectedIssueIds: string[];
  getIssuePrice?: (
    issueId: string,
  ) => {
    price: number;
    multiplier: number;
  };
  onToggleIssue?: (issueId: string) => void;
}) {
  const [expandedIssueId, setExpandedIssueId] = useState<string | null>(null);

  const handleIssueClick = (issue: MagazineIssuePricing) => {
    const deadlinePassed = isDeadlinePassed(issue.deadline_date);

    // Always allow opening/closing the deadline details.
    setExpandedIssueId((currentId) =>
      currentId === issue.id ? null : issue.id,
    );

    // Do not allow expired issues to be selected.
    if (deadlinePassed) return;

    onToggleIssue?.(issue.id);
  };

  return (
    <div>
      <SectionLabel>
        Publication Dates{" "}
        <span className="rounded bg-[#4880FF]/10 px-1.5 py-0 text-[9px] font-bold text-[#4880FF]">
          ({selectedIssueIds.length})
        </span>
      </SectionLabel>

      <div className="space-y-1">
        {issues.map((issue) => {
          const isSelected = selectedIssueIds.includes(issue.id);
        
          const deadlinePassed = isDeadlinePassed(issue.deadline_date);

          const { price, multiplier } = getIssuePrice?.(issue.id) ?? {
            price: 0,
            multiplier: 1,
          };

          // const multiplierPercent = Math.round((multiplier - 1) * 100);

          return (
            <div
              key={issue.id}
              className={`w-full overflow-hidden border shadow-sm transition-all ${
                deadlinePassed
                  ? "border-[#FF6467]"
                  : isSelected
                    ? "border-[#86A7FF]"
                    : "border-slate-200"
              }`}
            >
              {/* Original row */}
              <button
                type="button"
                onClick={() => handleIssueClick(issue)}
                className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-all ${
                  isSelected && !deadlinePassed
                    ? "bg-[#4880FF]/10"
                    : "bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border transition-all ${
                      isSelected && !deadlinePassed
                        ? "border-[#4880FF] bg-[#4880FF]"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {isSelected && !deadlinePassed && (
                      <svg
                        width="8"
                        height="6"
                        viewBox="0 0 8 6"
                        fill="none"
                      >
                        <path
                          d="M1 3L3 5L7 1"
                          stroke="white"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>

                  <span
                    className={`truncate text-[12px] font-[500] ${
                      deadlinePassed
                        ? "text-slate-500"
                        : "text-slate-900"
                    }`}
                  >
                    {issue.name}
                  </span>

                 
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {/* {multiplierPercent === 0 ? (
                    <span className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[9px] text-[#D97706]">
                      Std
                    </span>
                  ) : (
                    <span className="rounded border border-[#FDE68A] bg-[#FFFBEB] px-1.5 py-0.5 text-[9px] text-[#D97706]">
                      {multiplierPercent > 0
                        ? `+${multiplierPercent}%`
                        : `${multiplierPercent}%`}
                    </span>
                  )} */}

                  <span
                    className={`text-[12px] font-bold ${
                      isSelected && !deadlinePassed
                        ? "text-[#4880FF]"
                        : "text-slate-600"
                    }`}
                  >
                    ₹{Math.round(price).toLocaleString("en-IN")}
                  </span>
                </div>
              </button>

              {/* Show only after clicking the row */}
              {isSelected && (
                <div
                  className={`border-t px-3 pb-2 pt-1.5 ${
                    deadlinePassed
                      ? "border-[#FECACA] bg-white"
                      : isSelected
                        ? "border-[#D9E2FF] bg-[#F7F9FF]"
                        : "border-slate-200 bg-white"
                  }`}
                >
                  {deadlinePassed ? (
                    <>
                      <div className="text-[9px] font-medium text-[#FB2C36]">
                        Deadline passed
                      </div>

                      <div className="mt-1 text-[8px] text-[#8A9AB0]">
                        Booking window for this publication issue has closed
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-1 text-[8px]">
                        <span className="text-[#62748E]">Order by:</span>

                        <span className="font-semibold text-[#009966]">
                          {formatDeadlineDateTime(
                            issue.deadline_date,
                            (issue as any).deadline_time,
                          )}
                        </span>

                        {(issue as any).publication_date && (
                          <>
                            <span className="text-[#CBD5E1]">|</span>

                            <span className="text-[#62748E]">
                              Publishes{" "}
                              {formatShortDate(
                                (issue as any).publication_date,
                              )}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="mt-1 text-[8px] italic leading-[12px] text-[#62748E]">
                        Booking must be confirmed before publication date
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {issues.length === 0 && (
          <div className="border border-slate-200 bg-white px-3 py-3 text-[12px] text-slate-500">
            No publication issues available.
          </div>
        )}
      </div>
    </div>
  );
}