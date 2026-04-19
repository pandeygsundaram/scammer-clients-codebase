// components/workspace/posters/product-builder/GstSettings.tsx

import { Percent } from "lucide-react";
import { cn } from "@/lib/utils";

const standardRates = ["0%", "5%", "12%", "18%", "28%"];

interface GstSettingsProps {
  selectedRate: string;
  customRate: number;
  onRateChange: (rate: string) => void;
  onCustomRateChange: (rate: number) => void;
}

export function GstSettings({ 
  selectedRate, 
  customRate, 
  onRateChange, 
  onCustomRateChange 
}: GstSettingsProps) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="section-icon">
          <Percent className="w-5 h-5" />
        </div>
        <div>
          <h2 className="section-title">GST Settings</h2>
          <p className="section-subtitle">Configure applicable tax rates</p>
        </div>
      </div>

      <div className="p-4 bg-secondary/30 border border-border rounded-xl">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-sm font-medium text-foreground">Standard Rates</span>
          
          <div className="flex flex-wrap gap-2">
            {standardRates.map((rate) => (
              <button
                key={rate}
                onClick={() => onRateChange(rate)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                  selectedRate === rate
                    ? "bg-foreground text-card"
                    : "bg-card border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
                )}
              >
                {rate}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm font-medium text-foreground">Custom</span>
            <div className="flex items-center">
              <input
                type="number"
                value={customRate}
                onChange={(e) => onCustomRateChange(parseFloat(e.target.value) || 0)}
                className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">
                %
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
