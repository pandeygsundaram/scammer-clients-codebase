"use client";

/**
 * LEFT content of the producer Topbar when viewing the Budget flow: the Budget
 * label with icon. The V2 badge + project name are rendered persistently by the
 * Topbar itself, so they stay consistent across every movie menu.
 */
export function BudgetTopbarTabs() {
  return (
    <div className="flex items-center gap-2">
      <div className="bg-blue-50 rounded-full p-1.5">
        <img src="/icons/budget-circle.svg" alt="budget" className="w-4 h-4" />
      </div>
      <span className="text-blue-500 font-semibold text-sm">Budget</span>
    </div>
  );
}
