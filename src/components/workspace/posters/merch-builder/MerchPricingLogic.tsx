import { Info, Layers, Percent } from "lucide-react";

export function MerchPricingLogic() {
  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Pricing Logic</h2>
            <p className="section-subtitle">Calculation breakdown</p>
          </div>
        </div>
        <span className="px-3 py-1 bg-secondary text-secondary-foreground rounded-lg text-sm font-medium">
          Merchandise
        </span>
      </div>

      <div className="space-y-4">
        <div className="bg-secondary/50 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-[hsl(var(--icon-blue))] flex items-center justify-center">
              <Layers className="w-4 h-4 text-[hsl(var(--icon-blue-foreground))]" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Unit-Based Pricing</h3>
              <p className="text-sm text-muted-foreground">
                Fixed per-unit calculation including base item, material, and add-ons.
              </p>
            </div>
          </div>
          <div className="mt-3">
            <span className="inline-block px-3 py-1.5 bg-card border border-border rounded-lg text-sm text-foreground">
              Base + Material + Print + Finish
            </span>
          </div>
        </div>

        <div className="bg-secondary/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[hsl(var(--icon-blue))] flex items-center justify-center">
                <Percent className="w-4 h-4 text-[hsl(var(--icon-blue-foreground))]" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">FINAL TOTAL</h3>
                <p className="text-sm text-muted-foreground">Calculated after discounts & GST</p>
              </div>
            </div>
            <span className="px-3 py-1.5 bg-card border border-border rounded-lg text-sm text-foreground">
              (Unit Cost × Qty) − Discount + GST
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
