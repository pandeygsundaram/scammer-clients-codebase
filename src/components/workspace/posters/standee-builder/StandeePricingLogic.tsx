import { Info } from "lucide-react";

interface StandeePricingLogicProps {
  productType: string;
}

export function StandeePricingLogic({ productType }: StandeePricingLogicProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Info className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Pricing Logic
            </h3>
            <p className="text-sm text-muted-foreground">Calculation breakdown</p>
          </div>
        </div>
        <span className="px-4 py-2 bg-foreground text-card rounded-lg text-sm font-semibold">
          {productType}
        </span>
      </div>

      {/* Hybrid Pricing Model */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 mb-6">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <div className="w-5 h-5 text-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
            </div>
          </div>
          <div>
            <h4 className="text-base font-semibold text-foreground mb-1">
              Hybrid Pricing Model
            </h4>
            <p className="text-sm text-muted-foreground">
              Combines area-based material costs with fixed unit costs for hardware.
            </p>
          </div>
        </div>

        {/* Material and Hardware boxes */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-xs font-semibold text-warning uppercase tracking-wider mb-2">
              MATERIAL
            </div>
            <div className="font-mono text-sm text-foreground">Area × Rate</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="text-xs font-semibold text-warning uppercase tracking-wider mb-2">
              HARDWARE
            </div>
            <div className="font-mono text-sm text-foreground">Fixed Cost</div>
          </div>
        </div>

        <p className="text-xs text-primary italic">
          Note: Printing costs are excluded.
        </p>
      </div>

      {/* Final Total */}
      <div className="bg-secondary/50 border border-border rounded-xl p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-secondary rounded-lg flex items-center justify-center">
            <span className="text-lg font-bold text-muted-foreground">%</span>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground uppercase">
              FINAL TOTAL
            </h4>
            <p className="text-xs text-muted-foreground">
              Calculated after discounts & GST
            </p>
          </div>
        </div>
        <div className="px-4 py-2 bg-card border border-border rounded-lg">
          <code className="text-sm text-muted-foreground font-mono">
            (Unit Cost × Qty) − Discount + GST
          </code>
        </div>
      </div>
    </div>
  );
}
