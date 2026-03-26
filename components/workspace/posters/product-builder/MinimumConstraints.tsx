// components/workspace/posters/product-builder/MinimumConstraints.tsx

import { Info } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface MinimumConstraintsProps {
  enabled: boolean;
  minQuantity: number;
  onEnabledChange: (enabled: boolean) => void;
  onMinQuantityChange: (qty: number) => void;
}

export function MinimumConstraints({ 
  enabled, 
  minQuantity, 
  onEnabledChange, 
  onMinQuantityChange 
}: MinimumConstraintsProps) {
  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Minimum Constraints</h2>
            <p className="section-subtitle">Set minimum order quantity limits</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Enable Limit</span>
          <Switch checked={enabled} onCheckedChange={onEnabledChange} />
        </div>
      </div>

      <div className="p-4 bg-secondary/30 border border-border rounded-xl">
        <label className="form-label">Minimum Quantity</label>
        <input
          type="number"
          value={minQuantity}
          onChange={(e) => onMinQuantityChange(parseInt(e.target.value) || 1)}
          disabled={!enabled}
          className="form-input max-w-xs disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <p className="text-sm text-muted-foreground mt-2">
          Customers cannot order fewer than this amount.
        </p>
      </div>
    </div>
  );
}
