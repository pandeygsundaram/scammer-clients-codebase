import { Info, Printer, Percent } from "lucide-react";

interface FlexPricingLogicProps {
  productType: string;
}

export function FlexPricingLogic({ productType }: FlexPricingLogicProps) {
  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon">
          <Info className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h2 className="section-title">Pricing Logic</h2>
          <p className="section-subtitle">Calculation breakdown</p>
        </div>
        <span className="px-3 py-1 bg-muted rounded-md text-sm font-medium text-foreground">
          {productType}
        </span>
      </div>

      <div className="space-y-4">
        {/* Complete Area Pricing */}
        <div className="p-4 bg-muted/30 rounded-xl border border-border">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Printer className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">Complete Area Pricing</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Includes material, printing, and finishing costs calculated by area.
              </p>
              <div className="mt-3 inline-flex items-center px-4 py-2 bg-card rounded-lg border border-border">
                <code className="text-sm font-medium text-foreground">
                  (Material + Ink + Finish) × SqFt
                </code>
              </div>
            </div>
          </div>
        </div>

        {/* Final Total */}
        <div className="p-4 bg-muted/30 rounded-xl border border-border">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
              <Percent className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground">FINAL TOTAL</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Calculated after discounts & GST
              </p>
              <div className="mt-3 inline-flex items-center px-4 py-2 bg-card rounded-lg border border-border">
                <code className="text-sm font-medium text-foreground">
                  (Unit Cost × Qty) − Discount + GST
                </code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
