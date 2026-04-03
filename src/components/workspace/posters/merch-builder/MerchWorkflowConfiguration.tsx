import { Layers } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const productTypes = [
  { name: "Poster", route: "/marketing/posters" },
  { name: "Standee", route: "/marketing/standee" },
  { name: "Flex", route: "/marketing/flex" },
  { name: "Merch", route: "/marketing/merch" },
];

const merchandiseCategories = [
  { name: "Clothing", value: "clothing" },
  { name: "Awards", value: "awards" },
  { name: "ID Card", value: "id-card" },
];

interface MerchWorkflowConfigurationProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function MerchWorkflowConfiguration({
  selectedCategory,
  onCategoryChange,
}: MerchWorkflowConfigurationProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleTypeChange = (type: { name: string; route: string }) => {
    if (pathname !== type.route) {
      router.push(type.route);
    }
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <h2 className="section-title">Workflow Configuration</h2>
          <p className="section-subtitle">Select product type and category</p>
        </div>
      </div>

      <div className="space-y-6">
        <div>
          <label className="form-label">Product Type</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {productTypes.map((type) => (
              <button
                key={type.name}
                onClick={() => handleTypeChange(type)}
                className={cn(
                  "px-6 py-3 rounded-lg border text-sm font-medium transition-all",
                  pathname === type.route
                    ? "bg-card border-foreground text-foreground shadow-sm"
                    : "bg-card border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
                )}
              >
                {type.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="form-label">Merchandise Category</label>
          <div className="grid grid-cols-3 gap-3">
            {merchandiseCategories.map((category) => (
              <button
                key={category.value}
                onClick={() => onCategoryChange(category.value)}
                className={cn(
                  "px-6 py-3 rounded-lg border text-sm font-medium transition-all",
                  selectedCategory === category.value
                    ? "bg-teal text-white border-teal shadow-sm"
                    : "bg-card border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
