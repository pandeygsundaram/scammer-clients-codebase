//components/workspace/posters/product-builder/WorkflowConfiguration.tsx
import { Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePathname, useRouter } from "next/navigation";

// ─── Update these to match your actual Next.js routes ─────────────────────────
const productTypes = [
  { name: "Poster",  route: "/marketing/posters" },
  { name: "Standee", route: "/marketing/standee" },
  { name: "Flex",    route: "/marketing/flex"    },
  { name: "Merch",   route: "/marketing/merch"   },
];
// ──────────────────────────────────────────────────────────────────────────────

interface WorkflowConfigurationProps {
  selectedType: string;
  onTypeChange: (type: string) => void;
}

export function WorkflowConfiguration({ selectedType, onTypeChange }: WorkflowConfigurationProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleTypeChange = (type: { name: string; route: string }) => {
    onTypeChange(type.name);
    if (pathname !== type.route) router.push(type.route);
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon"><Layers className="w-5 h-5" /></div>
        <div>
          <h2 className="section-title">Workflow Configuration</h2>
          <p className="section-subtitle">Select product type and category</p>
        </div>
      </div>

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
    </div>
  );
}
