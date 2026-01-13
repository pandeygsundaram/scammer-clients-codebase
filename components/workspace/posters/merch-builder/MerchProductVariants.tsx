import { useState } from "react";
import { Package, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface FabricMaterial {
  id: string;
  name: string;
  price: number;
}

interface SizeDistribution {
  id: string;
  size: string;
  priceAddition: number;
}

interface GarmentVariant {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  enabled: boolean;
  fabrics: FabricMaterial[];
  sizes: SizeDistribution[];
}

const defaultSizes: SizeDistribution[] = [
  { id: "s", size: "S", priceAddition: 0 },
  { id: "m", size: "M", priceAddition: 0 },
  { id: "l", size: "L", priceAddition: 10 },
  { id: "xl", size: "XL", priceAddition: 20 },
  { id: "2xl", size: "2XL", priceAddition: 40 },
];

const defaultVariants: GarmentVariant[] = [
  {
    id: "round-neck",
    name: "Round Neck T-Shirt",
    subtitle: "Standard Fit",
    price: 0,
    enabled: true,
    fabrics: [
      { id: "cotton180", name: "Cotton 180 GSM", price: 100 },
      { id: "polyester", name: "Polyester Blend", price: 80 },
      { id: "cotton240", name: "Cotton 240 GSM", price: 150 },
    ],
    sizes: [...defaultSizes],
  },
  {
    id: "v-neck",
    name: "V-Neck T-Shirt",
    subtitle: "Slim Fit",
    price: 20,
    enabled: true,
    fabrics: [
      { id: "cotton180", name: "Cotton 180 GSM", price: 110 },
      { id: "cotton240", name: "Cotton 240 GSM", price: 160 },
    ],
    sizes: [...defaultSizes],
  },
  {
    id: "polo",
    name: "Polo Collar",
    subtitle: "Regular Fit",
    price: 50,
    enabled: true,
    fabrics: [
      { id: "matty", name: "Matty Fabric", price: 200 },
      { id: "polyester", name: "Polyester Blend", price: 160 },
    ],
    sizes: [...defaultSizes],
  },
  {
    id: "hoodie",
    name: "Hoodie",
    subtitle: "Unisex",
    price: 0,
    enabled: true,
    fabrics: [
      { id: "heavy-cotton", name: "Heavy Cotton", price: 500 },
      { id: "premium-fleece", name: "Premium Fleece", price: 600 },
    ],
    sizes: [...defaultSizes],
  },
];

export function MerchProductVariants() {
  const [variants, setVariants] = useState<GarmentVariant[]>(defaultVariants);

  const toggleVariant = (variantId: string) => {
    setVariants(prev =>
      prev.map(v => (v.id === variantId ? { ...v, enabled: !v.enabled } : v))
    );
  };

  const updateVariantPrice = (variantId: string, price: number) => {
    setVariants(prev =>
      prev.map(v => (v.id === variantId ? { ...v, price } : v))
    );
  };

  const updateFabricPrice = (variantId: string, fabricId: string, price: number) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              fabrics: v.fabrics.map(f =>
                f.id === fabricId ? { ...f, price } : f
              ),
            }
          : v
      )
    );
  };

  const updateSizePrice = (variantId: string, sizeId: string, price: number) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              sizes: v.sizes.map(s =>
                s.id === sizeId ? { ...s, priceAddition: price } : s
              ),
            }
          : v
      )
    );
  };

  const addFabric = (variantId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              fabrics: [
                ...v.fabrics,
                { id: `fabric-${Date.now()}`, name: "New Fabric", price: 0 },
              ],
            }
          : v
      )
    );
  };

  const deleteFabric = (variantId: string, fabricId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? { ...v, fabrics: v.fabrics.filter(f => f.id !== fabricId) }
          : v
      )
    );
  };

  const addSize = (variantId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? {
              ...v,
              sizes: [
                ...v.sizes,
                { id: `size-${Date.now()}`, size: "NEW", priceAddition: 0 },
              ],
            }
          : v
      )
    );
  };

  const deleteSize = (variantId: string, sizeId: string) => {
    setVariants(prev =>
      prev.map(v =>
        v.id === variantId
          ? { ...v, sizes: v.sizes.filter(s => s.id !== sizeId) }
          : v
      )
    );
  };

  const addVariant = () => {
    const newVariant: GarmentVariant = {
      id: `variant-${Date.now()}`,
      name: "New Garment",
      subtitle: "Description",
      price: 0,
      enabled: true,
      fabrics: [{ id: `fabric-${Date.now()}`, name: "Default Fabric", price: 100 }],
      sizes: [...defaultSizes],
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
                value={variant.price}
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
                  Fabrics / Materials
                </label>
                <Button variant="ghost" size="sm" onClick={() => addFabric(variant.id)}>
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {variant.fabrics.map(fabric => (
                  <div key={fabric.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input
                      value={fabric.name}
                      onChange={e =>
                        setVariants(prev =>
                          prev.map(v =>
                            v.id === variant.id
                              ? {
                                  ...v,
                                  fabrics: v.fabrics.map(f =>
                                    f.id === fabric.id ? { ...f, name: e.target.value } : f
                                  ),
                                }
                              : v
                          )
                        )
                      }
                    />
                    <Input
                      type="number"
                      value={fabric.price}
                      onChange={e => updateFabricPrice(variant.id, fabric.id, Number(e.target.value))}
                    />
                    <Button variant="ghost" size="icon" onClick={() => deleteFabric(variant.id, fabric.id)}>
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-teal uppercase tracking-wide">
                  Size Distribution
                </label>
                <Button variant="ghost" size="sm" onClick={() => addSize(variant.id)}>
                  <Plus className="w-3 h-3 mr-1" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {variant.sizes.map(size => (
                  <div key={size.id} className="grid grid-cols-[1fr_100px_40px] gap-2 items-center">
                    <Input
                      value={size.size}
                      onChange={e =>
                        setVariants(prev =>
                          prev.map(v =>
                            v.id === variant.id
                              ? {
                                  ...v,
                                  sizes: v.sizes.map(s =>
                                    s.id === size.id ? { ...s, size: e.target.value } : s
                                  ),
                                }
                              : v
                          )
                        )
                      }
                    />
                    <div className="flex items-center">
                      <span className="text-muted-foreground mr-1">₹</span>
                      <Input
                        type="number"
                        value={size.priceAddition}
                        onChange={e => updateSizePrice(variant.id, size.id, Number(e.target.value))}
                      />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => deleteSize(variant.id, size.id)}>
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
