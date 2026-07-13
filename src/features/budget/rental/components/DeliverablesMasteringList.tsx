"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { getDeliverableBundlePricing } from "@/features/rental/studio/utils/deliverablePricing";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export type DeliverableMasteringItem = {
  key: string;
  name: string;
  description?: string;
  price: number;
};

type DeliverablesMasteringListProps = {
  deliverables: DeliverableMasteringItem[];
  selectedKeys: string[];
  onToggle: (key: string) => void;
  applyDiscount: boolean;
  discountPercent: number;
};

function formatInr(amount: number): string {
  return amount.toLocaleString("en-IN");
}

export function DeliverablesMasteringList({
  deliverables,
  selectedKeys,
  onToggle,
  applyDiscount,
  discountPercent,
}: DeliverablesMasteringListProps) {
  if (deliverables.length === 0) return null;

  const hasActiveDiscount = applyDiscount && discountPercent > 0;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <Label className="text-[11px] font-black uppercase tracking-widest text-zinc-900">
          Deliverables &amp; Mastering
        </Label>
        {hasActiveDiscount && (
          <Badge
            variant="secondary"
            className="h-5 border-none bg-emerald-100 px-2 text-[10px] font-bold tracking-tight text-emerald-700 hover:bg-emerald-100"
          >
            {discountPercent}% BUNDLE SAVE
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {deliverables.map((item) => {
          const isSelected = selectedKeys.includes(item.key);
          const hasDescription = Boolean(item.description?.trim());
          const { original, discounted } = getDeliverableBundlePricing(
            item.price,
            hasActiveDiscount ? discountPercent : 0,
          );
          const showDiscount = hasActiveDiscount && discounted < original;

          return (
            <TooltipProvider key={item.key}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => onToggle(item.key)}
                    className={cn(
                      "group flex w-full cursor-pointer select-none items-center justify-between rounded-xl border-[1.5px] p-3.5 text-left transition-all duration-200",
                      isSelected
                        ? "border-zinc-600 bg-white shadow-sm"
                        : "border-zinc-100 bg-zinc-50 hover:border-zinc-200",
                    )}
                  >
                    <div
                      className={cn(
                        "flex min-w-0 flex-1 gap-3.5",
                        hasDescription ? "items-start" : "items-center",
                      )}
                    >
                      <div
                        className={cn(
                          "box-border flex size-[18px] shrink-0 items-center justify-center rounded-[7px] border p-0 transition-all",
                          hasDescription && "mt-0.5",
                          isSelected
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-300 bg-white group-hover:border-zinc-400",
                        )}
                      >
                        {isSelected && (
                          <Check className="size-2.5" strokeWidth={3} />
                        )}
                      </div>
                      <div
                        className={cn(
                          "min-w-0 flex flex-col",
                          hasDescription ? "gap-0.5" : "justify-center",
                        )}
                      >
                        <span
                          className={cn(
                            "text-xs font-bold uppercase leading-none tracking-wide truncate max-w-[200px] block",
                            isSelected ? "text-zinc-900" : "text-zinc-700",
                          )}
                        >
                          {item.name}
                        </span>
                        {hasDescription ? (
                          <span className="max-w-[200px] truncate text-[12px] font-medium leading-tight text-zinc-500 block">
                            {item.description}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    {original > 0 && (
                      <div className="shrink-0 pl-4 text-right">
                        {showDiscount ? (
                          <div className="flex flex-col items-end leading-none">
                            <span className="mb-0.5 text-[10px] font-medium text-zinc-400 line-through">
                              ₹{formatInr(original)}
                            </span>
                            <span className="text-sm font-black text-emerald-600">
                              +₹{formatInr(discounted)}
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm font-bold text-zinc-900">
                            +₹{formatInr(original)}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="center"
                  sideOffset={6}
                  className="max-w-[280px] bg-white/80 backdrop-blur-md text-zinc-900 p-3 rounded-lg border border-zinc-200/50 shadow-xl fill-white z-50 animate-in fade-in-0 zoom-in-95"
                >
                  <div className="font-bold text-xs text-zinc-800 mb-1 uppercase tracking-wide">
                    {item.name}
                  </div>
                  {item.description && (
                    <div className="text-[11px] text-zinc-600 leading-normal font-medium">
                      {item.description}
                    </div>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </div>
  );
}
