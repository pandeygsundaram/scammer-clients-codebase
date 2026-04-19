import { Layers, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface IDCardMaterial { id: string; name: string; price: number; }

interface IDCardSubstrateMaterialProps {
  materials: IDCardMaterial[];
  onMaterialsChange: (m: IDCardMaterial[]) => void;
}

export function IDCardSubstrateMaterial({ materials, onMaterialsChange }: IDCardSubstrateMaterialProps) {
  const add = () => onMaterialsChange([...materials, { id: `m-${Date.now()}`, name: "New Material", price: 0 }]);
  const del = (id: string) => onMaterialsChange(materials.filter((m) => m.id !== id));
  const upd = (id: string, f: "name" | "price", v: string | number) =>
    onMaterialsChange(materials.map((m) => (m.id === id ? { ...m, [f]: v } : m)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Layers className="w-5 h-5" /></div>
          <div><h2 className="section-title">Substrate / Material</h2><p className="section-subtitle">Configure material options and pricing</p></div>
        </div>
        <Button variant="outline" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" />Add New</Button>
      </div>
      <div className="space-y-4">
        {materials.map((m) => (
          <div key={m.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="form-label">Material Name</label><input type="text" value={m.name} onChange={(e) => upd(m.id, "name", e.target.value)} className="form-input" /></div>
              <div className="flex items-end gap-2">
                <div className="flex-1"><label className="form-label">Price</label><input type="number" value={m.price} onChange={(e) => upd(m.id, "price", parseFloat(e.target.value)||0)} className="form-input" /></div>
                <button onClick={() => del(m.id)} className="p-3 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}