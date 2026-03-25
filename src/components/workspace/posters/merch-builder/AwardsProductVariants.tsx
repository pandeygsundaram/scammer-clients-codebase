import { useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface AwardMaterial {
  id: string;
  name: string;
  price: number;
}

interface AwardVariant {
  id: string;
  name: string;
  subtitle: string;
  basePrice: number;
  enabled: boolean;
  materials: AwardMaterial[];
}

const defaultVariants: AwardVariant[] = [
  {
    id: "small",
    name: "Small (6 inch)",
    subtitle: "6 inch Award",
    basePrice: 200,
    enabled: true,
    materials: [
      { id: "metal", name: "Metal", price: 100 },
      { id: "glass", name: "Glass", price: 120 },
      { id: "wood", name: "Wood Only", price: 80 },
      { id: "metal-wood", name: "Metal & Wood Mix", price: 140 },
    ],
  },
  {
    id: "medium",
    name: "Medium (8 inch)",
    subtitle: "8 inch Award",
    basePrice: 300,
    enabled: true,
    materials: [
      { id: "metal", name: "Metal", price: 160 },
      { id: "glass", name: "Glass", price: 200 },
      { id: "wood", name: "Wood Only", price: 140 },
      { id: "metal-wood", name: "Metal & Wood Mix", price: 240 },
    ],
  },
  {
    id: "large",
    name: "Large (10 inch)",
    subtitle: "10 inch Award",
    basePrice: 400,
    enabled: true,
    materials: [
      { id: "metal", name: "Metal", price: 240 },
      { id: "glass", name: "Glass", price: 300 },
      { id: "wood", name: "Wood Only", price: 200 },
      { id: "metal-wood", name: "Metal & Wood Mix", price: 320 },
    ],
  },
];

export function AwardsProductVariants() {
  const [variants, setVariants] = useState<AwardVariant[]>(defaultVariants);

  const toggleVariant = (variantId: string) => {
    setVariants(prev =>
      prev.map(v => (v.id === variantId ? { ...v, enabled: !v.enabled } : v))
    );
  };

  const updateVariantPrice = (variantId: string, price: number) => {
    setVariants(prev =>
      prev.map(v => (v.id === variantId ? { ...v, basePrice: price } : v))
    );
  };

  const updateMaterialPrice = (variantId: string, materialId: string, price: number) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              materials: v.materials.map(m =>
                m.id === materialId ? { ...m, price } : m
              ),
            }
          : v
      )
    );
  };

  const addMaterial = (variantId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              materials: [
                ...v.materials,
                { id: `material-${Date.now()}`, name: "New Material", price: 0 },
              ],
            }
          : v
      )
    );
  };

  const deleteMaterial = (variantId: string, materialId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? { ...v, materials: v.materials.filter(m => m.id !== materialId) }
          : v
      )
    );
  };

  const addVariant = () => {
    const newVariant: AwardVariant = {
      id: `variant-${Date.now()}`,
      name: "New Size",
      subtitle: "Description",
      basePrice: 0,
      enabled: true,
      materials: [{ id: `material-${Date.now()}`, name: "Default Material", price: 100 }],
    };
    setVariants(prev => [...prev, newVariant]);
  };

  const deleteVariant = (variantId: string) => {
    setVariants(prev => prev.filter(v => v.id !== variantId));
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Product Variants</h2>
            <p className="section-subtitle">Define variants like styles or material types</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={addVariant}>
          <Plus className="w-4 h-4 mr-2" />
          Add New
        </Button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-[120px_1fr_100px] gap-4 text-xs font-medium text-muted-foreground uppercase tracking-wide">
          <span>Garment Style</span>
          <span></span>
          <span>Price (₹)</span>
        </div>

        {variants.map(variant => (
          <div key={variant.id} className="border border-border rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-[120px_1fr_100px_40px] gap-4 items-center">
              <div className="w-24 h-24 bg-secondary rounded-lg flex items-center justify-center border border-dashed border-border">
                <div className="text-center text-muted-foreground text-xs">
                  <Plus className="w-4 h-4 mx-auto mb-1" />
                  IMG 1
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Input
                  value={variant.name}
                  onChange={e =>
                    setVariants(prev =>
                      prev.map(v => (v.id === variant.id ? { ...v, name: e.target.value } : v))
                    )
                  }
                  className="font-medium"
                />
                <Switch checked={variant.enabled} onCheckedChange={() => toggleVariant(variant.id)} />
              </div>
              <Input
                type="number"
                value={variant.basePrice}
                onChange={e => updateVariantPrice(variant.id, Number(e.target.value))}
                className="text-center"
              />
              <Button variant="ghost" size="icon" onClick={() => deleteVariant(variant.id)}>
                <Trash2 className="w-4 h-4 text-muted-foreground" />
              </Button>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Description / Subtitle
              </label>
              <Input
                value={variant.subtitle}
                onChange={e =>
                  setVariants(prev =>
                    prev.map(v => (v.id === variant.id ? { ...v, subtitle: e.target.value } : v))
                  )
                }
                className="mt-1"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-teal uppercase tracking-wide">
                  Award Materials
                </label>
                <Button variant="ghost" size="sm" onClick={() => addMaterial(variant.id)}>
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {variant.materials.map(material => (
                  <div key={material.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input
                      value={material.name}
                      onChange={e =>
                        setVariants(prev =>
                          prev.map(v =>
                            v.id === variant.id
                              ? {
                                  ...v,
                                  materials: v.materials.map(m =>
                                    m.id === material.id ? { ...m, name: e.target.value } : m
                                  ),
                                }
                              : v
                          )
                        )
                      }
                    />
                    <Input
                      type="number"
                      value={material.price}
                      onChange={e => updateMaterialPrice(variant.id, material.id, Number(e.target.value))}
                    />
                    <Button variant="ghost" size="icon" onClick={() => deleteMaterial(variant.id, material.id)}>
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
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
