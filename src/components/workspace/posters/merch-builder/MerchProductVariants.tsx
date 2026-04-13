import { Package, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export interface FabricMaterial { id: string; name: string; price: number; }
export interface SizeDistribution { id: string; size: string; priceAddition: number; }
export interface GarmentVariant {
  id: string; name: string; subtitle: string; price: number;
  enabled: boolean; fabrics: FabricMaterial[]; sizes: SizeDistribution[];
}

interface MerchProductVariantsProps {
  variants: GarmentVariant[];
  onVariantsChange: (variants: GarmentVariant[]) => void;
}

const defaultSizes: SizeDistribution[] = [
  { id: "s", size: "S", priceAddition: 0 },
  { id: "m", size: "M", priceAddition: 0 },
  { id: "l", size: "L", priceAddition: 10 },
  { id: "xl", size: "XL", priceAddition: 20 },
  { id: "2xl", size: "2XL", priceAddition: 40 },
];

export function MerchProductVariants({ variants, onVariantsChange }: MerchProductVariantsProps) {
  const upd = (fn: (prev: GarmentVariant[]) => GarmentVariant[]) =>
    onVariantsChange(fn(variants));

  const set = (id: string, patch: Partial<GarmentVariant>) =>
    upd((p) => p.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  const addVariant = () =>
    upd((p) => [...p, { id: `v-${Date.now()}`, name: "New Garment", subtitle: "Description", price: 0, enabled: true, fabrics: [{ id: `f-${Date.now()}`, name: "Default Fabric", price: 100 }], sizes: [...defaultSizes] }]);

  const delVariant = (id: string) => upd((p) => p.filter((v) => v.id !== id));

  const addFabric = (vid: string) =>
    set(vid, { fabrics: [...variants.find((v) => v.id === vid)!.fabrics, { id: `f-${Date.now()}`, name: "New Fabric", price: 0 }] });

  const delFabric = (vid: string, fid: string) =>
    set(vid, { fabrics: variants.find((v) => v.id === vid)!.fabrics.filter((f) => f.id !== fid) });

  const updFabric = (vid: string, fid: string, patch: Partial<FabricMaterial>) =>
    set(vid, { fabrics: variants.find((v) => v.id === vid)!.fabrics.map((f) => f.id === fid ? { ...f, ...patch } : f) });

  const addSize = (vid: string) =>
    set(vid, { sizes: [...variants.find((v) => v.id === vid)!.sizes, { id: `s-${Date.now()}`, size: "NEW", priceAddition: 0 }] });

  const delSize = (vid: string, sid: string) =>
    set(vid, { sizes: variants.find((v) => v.id === vid)!.sizes.filter((s) => s.id !== sid) });

  const updSize = (vid: string, sid: string, patch: Partial<SizeDistribution>) =>
    set(vid, { sizes: variants.find((v) => v.id === vid)!.sizes.map((s) => s.id === sid ? { ...s, ...patch } : s) });

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Package className="w-5 h-5" /></div>
          <div><h2 className="section-title">Product Variants</h2><p className="section-subtitle">Define variants like styles or material types</p></div>
        </div>
        <Button variant="outline" size="sm" onClick={addVariant}><Plus className="w-4 h-4 mr-2" />Add New</Button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-[120px_1fr_100px] gap-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">
          <span>Garment Style</span><span /><span>Price (₹)</span>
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
              <Input type="number" value={variant.price} onChange={(e) => set(variant.id, { price: Number(e.target.value) })} className="text-center" />
              <Button variant="ghost" size="icon" onClick={() => delVariant(variant.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Description / Subtitle</label>
              <Input value={variant.subtitle} onChange={(e) => set(variant.id, { subtitle: e.target.value })} className="mt-1" />
            </div>

            {/* Fabrics */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-teal uppercase tracking-wide">Fabrics / Materials</label>
                <Button variant="ghost" size="sm" onClick={() => addFabric(variant.id)}><Plus className="w-3 h-3 mr-1" />Add</Button>
              </div>
              <div className="space-y-2">
                {variant.fabrics.map((f) => (
                  <div key={f.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input value={f.name} onChange={(e) => updFabric(variant.id, f.id, { name: e.target.value })} />
                    <Input type="number" value={f.price} onChange={(e) => updFabric(variant.id, f.id, { price: Number(e.target.value) })} />
                    <Button variant="ghost" size="icon" onClick={() => delFabric(variant.id, f.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-teal uppercase tracking-wide">Size Distribution</label>
                <Button variant="ghost" size="sm" onClick={() => addSize(variant.id)}><Plus className="w-3 h-3 mr-1" />Add</Button>
              </div>
              <div className="space-y-2">
                {variant.sizes.map((s) => (
                  <div key={s.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input value={s.size} onChange={(e) => updSize(variant.id, s.id, { size: e.target.value })} />
                    <div className="flex items-center"><span className="text-muted-foreground mr-1">₹</span><Input type="number" value={s.priceAddition} onChange={(e) => updSize(variant.id, s.id, { priceAddition: Number(e.target.value) })} /></div>
                    <Button variant="ghost" size="icon" onClick={() => delSize(variant.id, s.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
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