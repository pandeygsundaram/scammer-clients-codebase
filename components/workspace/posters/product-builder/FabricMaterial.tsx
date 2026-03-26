// components/workspace/posters/product-builder/FabricMaterial.tsx
import { Layers, Plus, Trash2 } from "lucide-react";

interface MaterialItem {
  id: string;
  name: string;
  price: number;
}

interface FabricMaterialProps {
  materials: MaterialItem[];
  onMaterialsChange: (materials: MaterialItem[]) => void;
}

export function FabricMaterial({ materials, onMaterialsChange }: FabricMaterialProps) {
  const addMaterial = () => {
    const newMaterial: MaterialItem = {
      id: Date.now().toString(),
      name: "",
      price: 0,
    };
    onMaterialsChange([...materials, newMaterial]);
  };

  const updateMaterial = (id: string, field: keyof MaterialItem, value: string | number) => {
    onMaterialsChange(
      materials.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const removeMaterial = (id: string) => {
    onMaterialsChange(materials.filter((m) => m.id !== id));
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Fabric / Material</h2>
            <p className="section-subtitle">Configure material options and pricing</p>
          </div>
        </div>
        <button
          onClick={addMaterial}
          className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add New</span>
        </button>
      </div>

      <div className="space-y-4">
        {materials.map((material) => (
          <div key={material.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-7">
                <label className="form-label">Material Name</label>
                <input
                  type="text"
                  value={material.name}
                  onChange={(e) => updateMaterial(material.id, "name", e.target.value)}
                  placeholder="e.g. Standard Art (130 GSM)"
                  className="form-input"
                />
              </div>
              <div className="md:col-span-4">
                <label className="form-label">Price</label>
                <input
                  type="number"
                  value={material.price}
                  onChange={(e) => updateMaterial(material.id, "price", parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="form-input"
                />
              </div>
              <div className="md:col-span-1 flex justify-end">
                <button
                  onClick={() => removeMaterial(material.id)}
                  className="p-2.5 bg-secondary hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
