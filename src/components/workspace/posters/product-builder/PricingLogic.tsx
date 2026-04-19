// components/workspace/posters/product-builder/PricingLogic.tsx
import { Info, Layers, Percent } from "lucide-react";

interface PricingLogicProps {
  productType: string;
}

export function PricingLogic({ productType }: PricingLogicProps) {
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
        <div className="px-4 py-2 bg-card border border-border rounded-lg">
          <span className="text-sm font-medium text-foreground">{productType}</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Area-Based Pricing */}
        <div className="p-5 bg-secondary/50 border border-border rounded-xl">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Layers className="w-4 h-4 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">Area-Based Pricing</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Calculated by summing component rates and multiplying by total area.
              </p>
              <div className="inline-block px-4 py-2 bg-card border border-border rounded-lg">
                <code className="text-sm font-mono text-foreground">
                  (Material + Print + Finish) × SqFt
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Final Total */}
        <div className="p-5 bg-secondary/50 border border-border rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Percent className="w-4 h-4 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">FINAL TOTAL</h3>
                <p className="text-sm text-muted-foreground">Calculated after discounts & GST</p>
              </div>
            </div>
            <div className="px-4 py-2 bg-card border border-border rounded-lg">
              <code className="text-sm font-mono text-foreground">
                (Unit Cost × Qty) − Discount + GST
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
