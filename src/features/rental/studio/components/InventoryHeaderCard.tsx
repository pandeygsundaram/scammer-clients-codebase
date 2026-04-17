"use client";

import { Plus, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";

interface InventoryHeaderCardProps {
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  researchOpen: boolean;
  setResearchOpen: (open: boolean) => void;
}

export const InventoryHeaderCard = ({
  panelOpen,
  setPanelOpen,
  researchOpen,
  setResearchOpen,
}: InventoryHeaderCardProps) => {
  return (
    <Card className="rounded-xl border border-zinc-200/80">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <div>
              <CardTitle className="text-[20px] tracking-tight">
                Studio & Suites
              </CardTitle>
              <CardDescription className="text-[13px] mt-0.5">
                Manage your audio, video, and VFX studio inventory
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-8 text-[12px] border border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg"
              onClick={() => setResearchOpen(true)}
            >
              <TrendingUp className="h-3.5 w-3.5 text-[#007FFF]" />
              Studio Guide
            </Button>
            <Button
              size="sm"
              className="gap-1.5 h-8 bg-[#007FFF] hover:bg-[#0066CC]"
              onClick={() => setPanelOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Studio
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
