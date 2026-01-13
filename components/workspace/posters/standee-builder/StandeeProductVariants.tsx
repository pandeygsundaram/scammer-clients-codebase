import { Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface ProductVariant {
  id: string;
  name: string;
  subtitle: string;
  baseCost: number;
  enabled: boolean;
}

interface StandeeProductVariantsProps {
  variants: ProductVariant[];
  onVariantsChange: (variants: ProductVariant[]) => void;
}

export function StandeeProductVariants({
  variants,
  onVariantsChange,
}: StandeeProductVariantsProps) {
  const handleAddVariant = () => {
    const newVariant: ProductVariant = {
      id: Date.now().toString(),
      name: "",
      subtitle: "",
      baseCost: 0,
      enabled: true,
    };
    onVariantsChange([...variants, newVariant]);
  };

  const handleRemoveVariant = (id: string) => {
    onVariantsChange(variants.filter((v) => v.id !== id));
  };

  const handleVariantChange = (
    id: string,
    field: keyof ProductVariant,
    value: string | number | boolean
  ) => {
    onVariantsChange(
      variants.map((v) => (v.id === id ? { ...v, [field]: value } : v))
    );
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <div className="w-5 h-5 text-primary">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              </svg>
            </div>
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">
              Product Variants
            </h3>
            <p className="text-sm text-muted-foreground">
              Define variants like styles or material types
            </p>
          </div>
        </div>
        <button
          onClick={handleAddVariant}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      {/* Variants Header */}
      <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 mb-4 px-2">
        <div className="w-[100px]" />
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          VARIANT NAME
        </div>
        <div className="w-16" />
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right w-24">
          BASE COST (₹)
        </div>
        <div className="w-10" />
      </div>

      {/* Variants List */}
      <div className="space-y-4">
        {variants.map((variant) => (
          <div
            key={variant.id}
            className="bg-secondary/30 border border-border rounded-xl p-4"
          >
            <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-4 items-center">
              {/* Image Placeholder */}
              <div className="w-[100px] h-[80px] bg-secondary border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground">
                <ImageIcon className="w-6 h-6 mb-1" />
                <span className="text-[10px]">IMG 1</span>
              </div>

              {/* Variant Name */}
              <input
                type="text"
                value={variant.name}
                onChange={(e) =>
                  handleVariantChange(variant.id, "name", e.target.value)
                }
                placeholder="Variant name"
                className="h-11 px-4 bg-input border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />

              {/* Toggle */}
              <Switch
                checked={variant.enabled}
                onCheckedChange={(checked) =>
                  handleVariantChange(variant.id, "enabled", checked)
                }
              />

              {/* Base Cost */}
              <input
                type="number"
                value={variant.baseCost}
                onChange={(e) =>
                  handleVariantChange(
                    variant.id,
                    "baseCost",
                    parseInt(e.target.value) || 0
                  )
                }
                className="w-24 h-11 px-4 bg-input border border-border rounded-lg text-sm text-foreground text-right focus:outline-none focus:ring-2 focus:ring-ring"
              />

              {/* Delete */}
              <button
                onClick={() => handleRemoveVariant(variant.id)}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Description/Subtitle */}
            <div className="mt-4 ml-[116px]">
              <label className="text-xs font-semibold text-primary uppercase tracking-wider mb-2 block">
                DESCRIPTION / SUBTITLE
              </label>
              <input
                type="text"
                value={variant.subtitle}
                onChange={(e) =>
                  handleVariantChange(variant.id, "subtitle", e.target.value)
                }
                placeholder="Enter subtitle or description"
                className="w-full h-11 px-4 bg-input border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Second Image Placeholder */}
            <div className="mt-4 ml-[116px]">
              <div className="w-[100px] h-[80px] bg-secondary border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground">
                <Plus className="w-5 h-5 mb-1" />
                <span className="text-[10px]">IMG 2</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
