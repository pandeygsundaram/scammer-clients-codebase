import { Package, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export interface AwardMaterial { id: string; name: string; price: number; }
export interface AwardVariant {
  id: string; name: string; subtitle: string; basePrice: number;
  enabled: boolean; materials: AwardMaterial[];
}

interface AwardsProductVariantsProps {
  variants: AwardVariant[];
  onVariantsChange: (variants: AwardVariant[]) => void;
}

export function AwardsProductVariants({ variants, onVariantsChange }: AwardsProductVariantsProps) {
  const upd = (fn: (p: AwardVariant[]) => AwardVariant[]) => onVariantsChange(fn(variants));
  const set = (id: string, patch: Partial<AwardVariant>) =>
    upd((p) => p.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  const addVariant = () =>
    upd((p) => [...p, { id: `v-${Date.now()}`, name: "New Size", subtitle: "Description", basePrice: 0, enabled: true, materials: [{ id: `m-${Date.now()}`, name: "Default Material", price: 100 }] }]);

  const delVariant = (id: string) => upd((p) => p.filter((v) => v.id !== id));

  const addMat = (vid: string) => set(vid, { materials: [...variants.find((v) => v.id === vid)!.materials, { id: `m-${Date.now()}`, name: "New Material", price: 0 }] });
  const delMat = (vid: string, mid: string) => set(vid, { materials: variants.find((v) => v.id === vid)!.materials.filter((m) => m.id !== mid) });
  const updMat = (vid: string, mid: string, patch: Partial<AwardMaterial>) =>
    set(vid, { materials: variants.find((v) => v.id === vid)!.materials.map((m) => m.id === mid ? { ...m, ...patch } : m) });

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Package className="w-5 h-5" /></div>
          <div><h2 className="section-title">Product Variants</h2><p className="section-subtitle">Define award sizes and material options</p></div>
        </div>
        <Button variant="outline" size="sm" onClick={addVariant}><Plus className="w-4 h-4 mr-2" />Add New</Button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-[120px_1fr_100px] gap-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">
          <span>Award Size</span><span /><span>Base Price (₹)</span>
        </div>

        {variants.map((variant) => (
          <div key={variant.id} className="border border-border rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-[120px_1fr_100px_40px] gap-4 items-center">
              <div className="w-24 h-24 bg-secondary rounded-lg flex items-center justify-center border border-dashed border-border">
                <div className="text-center text-muted-foreground text-xs"><Plus className="w-4 h-4 mx-auto mb-1" />IMG 1</div>
              </div>
              <div className="flex items-center gap-4">
                <Input value={variant.name} onChange={(e) => set(variant.id, { name: e.target.value })} className="font-medium" />
                <Switch checked={variant.enabled} onCheckedChange={(v) => set(variant.id, { enabled: v })} />
              </div>
              <Input type="number" value={variant.basePrice} onChange={(e) => set(variant.id, { basePrice: Number(e.target.value) })} className="text-center" />
              <Button variant="ghost" size="icon" onClick={() => delVariant(variant.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Description / Subtitle</label>
              <Input value={variant.subtitle} onChange={(e) => set(variant.id, { subtitle: e.target.value })} className="mt-1" />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-teal uppercase tracking-wide">Award Materials</label>
                <Button variant="ghost" size="sm" onClick={() => addMat(variant.id)}><Plus className="w-3 h-3 mr-1" />Add</Button>
              </div>
              <div className="space-y-2">
                {variant.materials.map((m) => (
                  <div key={m.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input value={m.name} onChange={(e) => updMat(variant.id, m.id, { name: e.target.value })} />
                    <Input type="number" value={m.price} onChange={(e) => updMat(variant.id, m.id, { price: Number(e.target.value) })} />
                    <Button variant="ghost" size="icon" onClick={() => delMat(variant.id, m.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}