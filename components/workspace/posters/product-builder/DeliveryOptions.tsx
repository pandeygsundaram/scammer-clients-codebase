// components/workspace/posters/product-builder/DeliveryOptions.tsx

import { Truck } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface DeliveryOption {
  id: string;
  name: string;
  surcharge: number;
  enabled: boolean;
}

interface DeliveryOptionsProps {
  options: DeliveryOption[];
  onOptionsChange: (options: DeliveryOption[]) => void;
}

export function DeliveryOptions({ options, onOptionsChange }: DeliveryOptionsProps) {
  const updateOption = (id: string, field: keyof DeliveryOption, value: string | number | boolean) => {
    onOptionsChange(
      options.map((o) => (o.id === id ? { ...o, [field]: value } : o))
    );
  };

  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-6">
        <div className="section-icon">
          <Truck className="w-5 h-5" />
        </div>
        <div>
          <h2 className="section-title">Delivery Options</h2>
          <p className="section-subtitle">Configure shipping speeds and surcharges</p>
        </div>
      </div>

      <div className="space-y-3">
        {options.map((option) => (
          <div
            key={option.id}
            className={`p-4 border border-border rounded-xl transition-all ${
              option.enabled ? "bg-card" : "bg-secondary/30 opacity-60"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                  <Truck className="w-4 h-4 text-muted-foreground" />
                </div>
                <span className={`text-sm font-medium ${option.enabled ? "text-foreground" : "text-muted-foreground"}`}>
                  {option.name}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Surcharge</span>
                  <div className="flex items-center">
                    <input
                      type="number"
                      value={option.surcharge}
                      onChange={(e) => updateOption(option.id, "surcharge", parseFloat(e.target.value) || 0)}
                      disabled={!option.enabled}
                      className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                    />
                    <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Enable</span>
                  <Switch
                    checked={option.enabled}
                    onCheckedChange={(checked) => updateOption(option.id, "enabled", checked)}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
