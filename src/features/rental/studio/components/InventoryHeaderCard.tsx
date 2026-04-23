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
  children?: React.ReactNode;
  title: string;
  description: string;
}

export const InventoryHeaderCard = ({
  children,
  title,
  description,
}: InventoryHeaderCardProps) => {
  return (
    <Card className="rounded-xl border border-zinc-200/80">
      <CardContent className="p-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4">
          <div className="flex items-center gap-3">
            <div>
              <CardTitle className="text-[20px] tracking-tight">
                {title}
              </CardTitle>
              <CardDescription className="text-[13px] mt-0.5">
                {description}
              </CardDescription>
            </div>
          </div>
          {children}
        </div>
      </CardContent>
    </Card>
  );
};
