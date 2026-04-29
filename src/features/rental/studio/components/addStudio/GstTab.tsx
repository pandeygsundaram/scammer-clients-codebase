import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Check, Info, Percent, X } from "lucide-react";
import { useState } from "react";

interface GstSlabProps {
  gstSlab: string | null;
  setGstSlab: (gstSlab: string | null) => void;
}

export const GstTab = ({ gstSlab, setGstSlab }: GstSlabProps) => {
  return (
    <section
      id="section-gst"
      className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 border border-zinc-200 rounded-2xl p-6 shadow-sm bg-white"
    >
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h3 className="font-bold text-zinc-900 text-[15px]">
                Taxation & GST
              </h3>
              <p className="text-zinc-500 mt-0.5 font-medium text-[12px]">
                Configure your studio's tax compliance and invoice labels.
              </p>
            </div>
          </div>
          {gstSlab && (
            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl px-3 py-1.5 text-[12px] font-bold shadow-sm">
              {gstSlab === "0" ? "GST Exempt" : `${gstSlab}% GST Active`}
            </span>
          )}
        </div>
        <Separator className="h-px bg-zinc-100" />
      </div>

      {/* Slab Selection Grid */}
      <div className="space-y-3.5">
        <div className="flex items-center justify-between">
          <Label className="text-[12px] font-bold text-zinc-700 uppercase tracking-wider">
            Select GST Slab
          </Label>
          <Button
            // type="button"
            onClick={() => setGstSlab(null)}
            className="flex items-center bg-transparent hover:bg-transparent gap-1.5 hover:text-[#007FFF] transition-colors font-medium text-[12px] text-[#242426]"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {[
            { value: "0", label: "Exempt" },
            { value: "5", label: "Reduced" },
            { value: "18", label: "Standard" },
            { value: "40", label: "Special" },
          ].map((slab) => {
            const isSelected = gstSlab === slab.value;
            return (
              <Button
                key={slab.value}
                type="button"
                onClick={() => setGstSlab(isSelected ? null : slab.value)}
                className={cn(
                  "group relative flex flex-col items-center h-16 justify-center rounded-xl border-2 transition-all duration-300 py-3.5 px-3",
                  isSelected
                    ? "border-[#007FFF] bg-[#007FFF]/5 hover:bg-transparent shadow-sm"
                    : "border-zinc-100 bg-zinc-50/40 hover:border-zinc-300 hover:bg-white",
                )}
              >
                <div
                  className={cn(
                    "flex items-baseline gap-0.5 transition-transform duration-300",
                    isSelected ? "scale-105" : "group-hover:scale-102",
                  )}
                >
                  <span
                    className={cn(
                      "text-[22px] font-black tracking-tighter leading-none",
                      isSelected ? "text-[#007FFF]" : "text-zinc-800",
                    )}
                  >
                    {slab.value}
                  </span>
                  <span
                    className={cn(
                      "font-bold text-[12px]",
                      isSelected ? "text-[#007FFF]/70" : "text-zinc-400",
                    )}
                  >
                    %
                  </span>
                </div>

                {isSelected && (
                  <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-[#007FFF] flex items-center justify-center shadow-sm">
                    <Check className="text-white p-1 stroke-[4px]" />
                  </div>
                )}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Registration Details */}

      {/* Status Message */}
      <div
        className={cn(
          "rounded-xl border transition-all duration-300 px-4 py-3 flex items-center gap-3",
          gstSlab
            ? "bg-[#007FFF]/5 border-[#007FFF]/20"
            : "bg-amber-50/50 border-amber-200/50",
        )}
      >
        <div
          className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
            gstSlab
              ? "bg-white border-[#007FFF]/10 shadow-sm"
              : "bg-amber-100 border-amber-200",
          )}
        >
          {gstSlab ? (
            <Percent className="h-4 w-4 text-[#007FFF]" />
          ) : (
            <Info className="h-4 w-4 text-amber-600" />
          )}
        </div>
        <div className="flex-1">
          <p
            className={cn(
              "text-[13px] font-bold leading-none",
              gstSlab ? "text-zinc-900" : "text-amber-800",
            )}
          >
            {gstSlab
              ? gstSlab === "0"
                ? "GST Exempt Policy"
                : `${gstSlab}% GST Active`
              : "No Slab Selected"}
          </p>
          <p
            className={cn(
              "text-[11px] mt-1 font-medium opacity-70",
              gstSlab ? "text-zinc-500" : "text-amber-600",
            )}
          >
            Applied to all bookings and service charges.
          </p>
        </div>
      </div>
    </section>
  );
};
