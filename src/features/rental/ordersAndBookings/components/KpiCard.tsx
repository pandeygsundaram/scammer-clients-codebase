import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export function KpiCard({
  title,
  value,
  change,
  changeLabel,
  trend,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  change: string;
  changeLabel: string;
  trend: "up" | "down";
  icon: React.ElementType;
  accent: string;
}) {
  return (
    <Card className="rounded-xl border-zinc-200/80 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] text-zinc-500 tracking-wide uppercase">
              {title}
            </p>
            <p
              className="text-[22px] text-zinc-900 mt-1"
              style={{ fontWeight: 700 }}
            >
              {value}
            </p>
          </div>
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${accent}12` }}
          >
            <Icon className="h-4.5 w-4.5" style={{ color: accent }} />
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          <div
            className={cn(
              "flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded-md",
              trend === "up"
                ? "text-emerald-700 bg-emerald-50"
                : "text-red-600 bg-red-50",
            )}
            style={{ fontWeight: 500 }}
          >
            {trend === "up" ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {change}
          </div>
          <span className="text-[11px] text-zinc-400">{changeLabel}</span>
        </div>
      </CardContent>
    </Card>
  );
}
