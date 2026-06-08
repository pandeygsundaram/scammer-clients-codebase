import { MagazineIssuePricing } from "../../useDetailsDrawer";
import { SectionLabel } from "./DrawerConfigPanel";

export function MagazinePublicationSection() {
  const magazineIssues = [
    {
      id: 'issue-1',
      label: 'June 2026 Issue',
      dateLabel: 'Published on 01 Jun 2026',
      priceLabel: 'Base rate',
    },
    {
      id: 'issue-2',
      label: 'July 2026 Issue',
      dateLabel: 'Published on 01 Jul 2026',
      priceLabel: 'Base rate',
    },
    {
      id: 'issue-3',
      label: 'August 2026 Issue',
      dateLabel: 'Published on 01 Aug 2026',
      priceLabel: 'Base rate',
    },
  ];

  return (
    <div>
      <SectionLabel>
        Publication Issues{' '}
        <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold">
          ({magazineIssues.length})
        </span>
      </SectionLabel>

      <div className="space-y-1">
        {magazineIssues.map((issue) => (
          <button
            key={issue.id}
            type="button"
            className="w-full text-left px-3 py-2 rounded-none text-xs transition-all border flex items-center justify-between gap-2 shadow-sm bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50"
          >
            <div>
              <span className="font-medium text-[12px] text-slate-900 block">
                {issue.label}
              </span>
              <span className="text-[12px] text-slate-500">
                {issue.dateLabel}
              </span>
            </div>

            <span className="text-[12px] font-semibold text-slate-800">
              {issue.priceLabel}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function MagazineIssuesSection({
  issues,
  selectedIssueIds,
  getIssuePrice,
  onToggleIssue,
}: {
  issues: MagazineIssuePricing[];
  selectedIssueIds: string[];
  getIssuePrice?: (issueId: string) => { price: number; multiplier: number };
  onToggleIssue?: (issueId: string) => void;
}) {

  console.log("Rendering MagazineIssuesSection with issues:", issues);
  
  return (
    <div>
      <SectionLabel>
        Publication Datesm{" "}
        <span className="text-[#4880FF] bg-[#4880FF]/10 px-1.5 py-0 rounded text-[9px] font-bold">
          ({selectedIssueIds.length})
        </span>
      </SectionLabel>

      <div className="space-y-1">
        {issues.map((issue) => {
          const isSelected = selectedIssueIds.includes(issue.id);
          const { price, multiplier } = getIssuePrice?.(issue.id) ?? {
            price: 0,
            multiplier: 1,
          };

          const multiplierPercent = Math.round((multiplier - 1) * 100);

          return (
            <button
              key={issue.id}
              type="button"
              onClick={() => onToggleIssue?.(issue.id)}
              className={`w-full text-left px-3 py-2 border flex items-center justify-between gap-2 shadow-sm transition-all ${
                isSelected
                  ? "bg-[#4880FF]/10 border-[#4880FF]/50"
                  : "bg-white border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-3.5 h-3.5 rounded-[3px] border shrink-0 flex items-center justify-center transition-all ${
                    isSelected
                      ? "bg-[#4880FF] border-[#4880FF]"
                      : "bg-white border-slate-300"
                  }`}
                >
                  {isSelected && (
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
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

                <span className="font-semibold text-[12px] text-slate-900 truncate">
                  {issue.name}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* {multiplierPercent !== 0 && (
                  <span className="text-[10px] font-semibold text-[#ef7d00] bg-yellow-50 border border-yellow-200 px-1.5 py-0.5 rounded">
                    {multiplierPercent > 0
                      ? `+${multiplierPercent}%`
                      : `${multiplierPercent}%`}
                  </span>
                )} */}

                <span
                  className={`text-[12px] font-bold ${
                    isSelected ? "text-[#4880FF]" : "text-slate-600"
                  }`}
                >
                  ₹{Math.round(price).toLocaleString("en-IN")}
                </span>
              </div>
            </button>
          );
        })}

        {issues.length === 0 && (
          <div className="bg-white border border-slate-200 px-3 py-3 text-[12px] text-slate-500">
            No publication issues available.
          </div>
        )}
      </div>
    </div>
  );
}