//components/workspace/posters/product-builder/ProductBuilderHeader.tsx

import { Save } from "lucide-react";

interface ProductBuilderHeaderProps {
  productType: string;
  onCancel: () => void;
  onPublish: () => void;
}

export function ProductBuilderHeader({ productType, onCancel, onPublish }: ProductBuilderHeaderProps) {
  return (
    <header className="bg-card border-b border-border">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <div className="w-11 h-11 bg-foreground rounded-xl flex items-center justify-center">
            <span className="text-card text-sm font-bold">PM</span>
          </div>
          
          {/* Title */}
          <div>
            <h1 className="text-lg font-bold text-foreground">Product Builder</h1>
            <p className="text-sm text-muted-foreground">Configuration & Pricing</p>
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-border mx-2" />

          {/* Product Type Badge */}
          <div className="flex items-center gap-2 px-4 py-2 border border-border rounded-full">
            <div className="w-2 h-2 bg-teal rounded-full" />
            <span className="text-sm font-medium text-foreground">{productType}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={onPublish}
            className="flex items-center gap-2 px-5 py-2.5 bg-card border-2 border-primary text-primary rounded-lg text-sm font-semibold hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <Save className="w-4 h-4" />
            Publish Ad
          </button>
        </div>
      </div>
    </header>
  );
}
