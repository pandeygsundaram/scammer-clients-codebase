import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { STAGE_ACCENTS, STATUS_OPTIONS } from "../constants";

interface PipelineStatsProps {
  stats: any;
  toggleColumnCollapse: (stageValue: string) => void;
}

export function PipelineStats({ stats, toggleColumnCollapse }: PipelineStatsProps) {
  return (
    <div className="grid grid-flow-col overflow-x-auto gap-3 pb-4 pt-1 px-1">
      {STATUS_OPTIONS.map((opt: any) => {
        const value = opt.value as string;
        const count: any = stats[value] ?? 0;
        const total: any = Object.values(stats).reduce(
          (sum: any, v: any) => sum + v,
          0,
        );
        const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

        return (
          <Card
            key={opt.value}
            onClick={() => toggleColumnCollapse(opt.value)}
            className={cn(
              "min-w-[140px] border-t-[3px] shadow-sm hover:shadow-md transition-all cursor-pointer bg-white hover:-translate-y-1 duration-300 group font-['Poppins']",
              STAGE_ACCENTS[opt.label] || "border-slate-300",
            )}
          >
            <CardContent className="p-3 lg:p-4 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start lg:items-center mb-2">
                <span
                  className="text-[10px] lg:text-[11px] font-semibold uppercase tracking-wide text-slate-500 truncate w-full group-hover:text-slate-800 transition-colors pr-2"
                  title={opt.label}
                >
                  {opt.label}
                </span>
                <div
                  className={cn(
                    "w-2 h-2 rounded-full shadow-sm shrink-0",
                    STAGE_ACCENTS[opt.label]?.replace("border-t-", "bg-") ||
                      "bg-slate-500",
                  )}
                />
              </div>

              <div className="flex items-end gap-1.5 lg:gap-2 mt-auto">
                <span className="text-2xl lg:text-3xl font-bold leading-none text-slate-900 tracking-tight">
                  {count}
                </span>
                <span
                  className="text-[10px] lg:text-[11px] font-medium text-slate-400 mb-0.5 lg:mb-1 cursor-help border-b border-dotted border-slate-300"
                  title="% of total applications"
                >
                  {percentage}%
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
