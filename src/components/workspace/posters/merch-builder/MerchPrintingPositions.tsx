import { useState } from "react";
import { Layers, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface PrintingPosition {
  id: string;
  name: string;
  price: number;
}

const defaultPositions: PrintingPosition[] = [
  { id: "chest-left", name: "Chest Left Side", price: 0 },
  { id: "middle-center", name: "Middle (Center)", price: 15 },
  { id: "backside", name: "Backside", price: 15 },
];

export function MerchPrintingPositions() {
  const [positions, setPositions] = useState<PrintingPosition[]>(defaultPositions);

  const addPosition = () => {
    setPositions(prev => [
      ...prev,
      { id: `position-${Date.now()}`, name: "New Position", price: 0 },
    ]);
  };

  const deletePosition = (positionId: string) => {
    setPositions(prev => prev.filter(p => p.id !== positionId));
  };

  const updatePosition = (positionId: string, field: "name" | "price", value: string | number) => {
    setPositions(prev =>
      prev.map(p => (p.id === positionId ? { ...p, [field]: value } : p))
    );
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Layers className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Printing Positions
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={addPosition}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>

      <div className="grid grid-cols-[1fr_120px_40px] gap-4 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
        <span>Position Name</span>
        <span>Price (Sell)</span>
        <span></span>
      </div>

      <div className="space-y-3">
        {positions.map(position => (
          <div
            key={position.id}
            className="grid grid-cols-[1fr_120px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3"
          >
            <Input
              value={position.name}
              onChange={e => updatePosition(position.id, "name", e.target.value)}
              className="border-0 bg-transparent p-0 h-auto"
            />
            <Input
              type="number"
              value={position.price}
              onChange={e => updatePosition(position.id, "price", Number(e.target.value))}
            />
            <Button variant="ghost" size="icon" onClick={() => deletePosition(position.id)}>
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
