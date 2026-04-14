import React from "react";
import { Badge } from "@/components/ui/badge";
import { ChevronDown } from "lucide-react";

export interface FormAccordionSectionProps {
  title: string;
  description?: string;
  isExpanded: boolean;
  isComplete: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function FormAccordionSection({
  title,
  description,
  isExpanded,
  isComplete,
  onToggle,
  children,
}: FormAccordionSectionProps) {
  return (
    <div
      className={`group border rounded-xl bg-white overflow-hidden transition-all duration-200 ${
        isExpanded
          ? "shadow-lg shadow-blue-100/50 border-blue-300"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-4 p-5 hover:bg-slate-50/70 transition-colors text-left"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="text-[16px] font-semibold text-slate-900 leading-snug">
              {title}
            </span>

            {isComplete && !isExpanded && (
              <Badge
                variant="outline"
                className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[11px] font-medium px-2 py-0.5"
              >
                Complete
              </Badge>
            )}

            {isExpanded && (
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-700 border-blue-300 text-[11px] font-medium px-2 py-0.5"
              >
                Active
              </Badge>
            )}

            {!isComplete && !isExpanded && (
              <Badge
                variant="outline"
                className="bg-red-50 text-red-700 border-red-300 text-[11px] font-medium px-2 py-0.5"
              >
                Incomplete
              </Badge>
            )}
          </div>

          {description && !isExpanded && (
            <div className="text-[14px] text-slate-600 mt-1.5 font-medium truncate leading-relaxed">
              {description}
            </div>
          )}
        </div>

        <div
          className={`transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
        >
          <ChevronDown className="w-5 h-5 text-slate-400" />
        </div>
      </button>

      {isExpanded && (
        <div className="px-5 pb-5 border-t border-slate-100 bg-slate-50/30">
          <div className="pt-3">{children}</div>
        </div>
      )}
    </div>
  );
}
