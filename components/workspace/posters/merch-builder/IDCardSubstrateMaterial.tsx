import { useState } from "react";
import { Plus, Trash2, Layers } from "lucide-react";

interface Material {
  id: string;
  name: string;
  price: number;
}

export function IDCardSubstrateMaterial() {
  const [materials, setMaterials] = useState<Material[]>([
    { id: "1", name: "Standard PVC", price: 10 },
    { id: "2", name: "Premium PVC (Thicker)", price: 20 },
    { id: "3", name: "Smart ID Card", price: 100 },
  ]);

  const addMaterial = () => {
    const newMaterial: Material = {
      id: Date.now().toString(),
      name: "New Material",
      price: 0,
    };
    setMaterials([...materials, newMaterial]);
  };

  const updateMaterial = (id: string, field: keyof Material, value: string | number) => {
    setMaterials(materials.map(m => 
      m.id === id ? { ...m, [field]: value } : m
    ));
  };

  const removeMaterial = (id: string) => {
    if (materials.length > 1) {
      setMaterials(materials.filter(m => m.id !== id));
    }
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Substrate / Material</h2>
            <p className="section-subtitle">Configure material options and pricing</p>
          </div>
        </div>
        <button
          onClick={addMaterial}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      <div className="space-y-4">
        {materials.map((material) => (
          <div key={material.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Material Name</label>
                <input
                  type="text"
                  value={material.name}
                  onChange={(e) => updateMaterial(material.id, "name", e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="form-label">Price</label>
                  <input
                    type="number"
                    value={material.price}
                    onChange={(e) => updateMaterial(material.id, "price", parseFloat(e.target.value) || 0)}
                    className="form-input"
                  />
                </div>
                <button
                  onClick={() => removeMaterial(material.id)}
                  className="p-3 text-muted-foreground hover:text-red-500 transition-colors"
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
