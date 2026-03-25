import { useState } from "react";
import { Layers, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface SubstrateMaterial {
  id: string;
  name: string;
  price: number;
}

const defaultMaterials: SubstrateMaterial[] = [];

export function AwardsSubstrateMaterial() {
  const [materials, setMaterials] = useState<SubstrateMaterial[]>(defaultMaterials);

  const addMaterial = () => {
    setMaterials(prev => [
      ...prev,
      { id: `material-${Date.now()}`, name: "New Material", price: 0 },
    ]);
  };

  const deleteMaterial = (materialId: string) => {
    setMaterials(prev => prev.filter(m => m.id !== materialId));
  };

  const updateMaterial = (materialId: string, field: "name" | "price", value: string | number) => {
    setMaterials(prev =>
      prev.map(m => (m.id === materialId ? { ...m, [field]: value } : m))
    );
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Substrate / Material</h2>
            <p className="section-subtitle">Configure material options and pricing</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={addMaterial}>
          <Plus className="w-4 h-4 mr-2" />
          Add New
        </Button>
      </div>

      {materials.length > 0 && (
        <div className="space-y-3">
          {materials.map(material => (
            <div
              key={material.id}
              className="grid grid-cols-[1fr_120px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3"
            >
              <Input
                value={material.name}
                onChange={e => updateMaterial(material.id, "name", e.target.value)}
                placeholder="Material name"
              />
              <Input
                type="number"
                value={material.price}
                onChange={e => updateMaterial(material.id, "price", Number(e.target.value))}
                placeholder="Price"
              />
              <Button variant="ghost" size="icon" onClick={() => deleteMaterial(material.id)}>
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
