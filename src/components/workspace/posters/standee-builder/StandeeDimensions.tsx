import { Plus, Trash2 } from "lucide-react";

interface Dimension {
  id: string;
  displayName: string;
  width: number;
  height: number;
}

interface StandeeDimensionsProps {
  dimensions: Dimension[];
  onDimensionsChange: (dimensions: Dimension[]) => void;
}

export function StandeeDimensions({
  dimensions,
  onDimensionsChange,
}: StandeeDimensionsProps) {
  const handleAddDimension = () => {
    const newDimension: Dimension = {
      id: Date.now().toString(),
      displayName: "",
      width: 0,
      height: 0,
    };
    onDimensionsChange([...dimensions, newDimension]);
  };

  const handleRemoveDimension = (id: string) => {
    onDimensionsChange(dimensions.filter((d) => d.id !== id));
  };

  const handleDimensionChange = (
    id: string,
    field: keyof Dimension,
    value: string | number
  ) => {
    onDimensionsChange(
      dimensions.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const calculateArea = (width: number, height: number) => {
    return (width * height).toFixed(2);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          AVAILABLE DIMENSIONS
        </div>
        <button
          onClick={handleAddDimension}
          className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Size
        </button>
      </div>

      {/* Column Headers */}
      <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 mb-4 px-2">
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          SIZE DISPLAY NAME
        </div>
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center">
          DIMENSIONS (WIDTH X HEIGHT)
        </div>
        <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider w-20 text-center">
          AREA
        </div>
        <div className="w-10" />
      </div>

      {/* Dimensions List */}
      <div className="space-y-3">
        {dimensions.map((dimension) => (
          <div
            key={dimension.id}
            className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 items-center"
          >
            {/* Size Display Name */}
            <input
              type="text"
              value={dimension.displayName}
              onChange={(e) =>
                handleDimensionChange(dimension.id, "displayName", e.target.value)
              }
              placeholder="e.g., 2 x 3 ft"
              className="h-12 px-4 bg-input border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />

            {/* Width x Height */}
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={dimension.width || ""}
                onChange={(e) =>
                  handleDimensionChange(
                    dimension.id,
                    "width",
                    parseFloat(e.target.value) || 0
                  )
                }
                placeholder="0"
                className="flex-1 h-12 px-4 bg-input border border-border rounded-lg text-sm text-foreground text-center placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span className="text-xs text-muted-foreground">ft</span>
              <span className="text-muted-foreground">×</span>
              <input
                type="number"
                value={dimension.height || ""}
                onChange={(e) =>
                  handleDimensionChange(
                    dimension.id,
                    "height",
                    parseFloat(e.target.value) || 0
                  )
                }
                placeholder="0"
                className="flex-1 h-12 px-4 bg-input border border-border rounded-lg text-sm text-foreground text-center placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <span className="text-xs text-muted-foreground">ft</span>
            </div>

            {/* Area Display */}
            <div className="w-20 text-center">
              <div className="text-sm text-muted-foreground">
                {calculateArea(dimension.width, dimension.height)}
              </div>
              <div className="text-xs text-muted-foreground">sqft</div>
            </div>

            {/* Delete Button */}
            <button
              onClick={() => handleRemoveDimension(dimension.id)}
              className="p-2 text-muted-foreground hover:text-destructive transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
