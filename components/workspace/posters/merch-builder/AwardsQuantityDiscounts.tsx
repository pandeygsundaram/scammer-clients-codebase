import { Percent, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AwardsDiscount { id: string; minQty: number; maxQty: number; discount: number; }

interface AwardsQuantityDiscountsProps {
  discounts: AwardsDiscount[];
  onDiscountsChange: (d: AwardsDiscount[]) => void;
}

export function AwardsQuantityDiscounts({ discounts, onDiscountsChange }: AwardsQuantityDiscountsProps) {
  const add = () => onDiscountsChange([...discounts, { id: `d-${Date.now()}`, minQty: 0, maxQty: 0, discount: 0 }]);
  const del = (id: string) => onDiscountsChange(discounts.filter((d) => d.id !== id));
  const upd = (id: string, f: keyof AwardsDiscount, v: number) =>
    onDiscountsChange(discounts.map((d) => (d.id === id ? { ...d, [f]: v } : d)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Percent className="w-5 h-5" /></div>
          <div><h2 className="section-title">Quantity Discounts</h2><p className="section-subtitle">Set volume-based pricing tiers</p></div>
        </div>
        <Button variant="outline" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" />Add New</Button>
      </div>
      <div className="space-y-4">
        {discounts.map((d) => (
          <div key={d.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-3 md:grid-cols-7 gap-4 items-end">
              <div className="md:col-span-2"><label className="form-label">Min Qty</label><input type="number" value={d.minQty} onChange={(e) => upd(d.id, "minQty", parseInt(e.target.value)||0)} className="form-input" /></div>
              <div className="flex items-center justify-center pb-3"><span className="text-muted-foreground">–</span></div>
              <div className="md:col-span-2"><label className="form-label">Max Qty</label><input type="number" value={d.maxQty} onChange={(e) => upd(d.id, "maxQty", parseInt(e.target.value)||0)} className="form-input" /></div>
              <div className="md:col-span-1"><label className="form-label">Discount (%)</label><div className="flex items-center gap-2"><span className="text-muted-foreground">%</span><input type="number" value={d.discount} onChange={(e) => upd(d.id, "discount", parseFloat(e.target.value)||0)} className="form-input" /></div></div>
              <div className="flex justify-end"><button onClick={() => del(d.id)} className="p-2.5 bg-secondary hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}