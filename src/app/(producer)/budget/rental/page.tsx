"use client";

import React, { useState } from "react";
import { ShoppingBag, Search, Film, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketplaceView } from "@/features/budget/rental/inventory/components/MarketplaceView";
import { ProductDetail } from "@/features/budget/rental/inventory/components/ProductDetail";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { BudgetTopbarSlot } from "../BudgetTopbarSlot";

export default function RentalProducer() {
  const [mode, setMode] = useState<"producer" | "agency">("producer");
  const [currentView, setCurrentView] = useState<
    "marketplace" | "detail" | "cart"
  >("marketplace");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  console.log(selectedProduct, "p");

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
    setCurrentView("detail");
  };

  // Producer Mode
  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <div className="min-h-screen bg-zinc-50 text-zinc-950 font-sans selection:bg-zinc-900 selection:text-white">
        {/* Main Content */}
        <main className="flex-1">
          {/* {currentView === "marketplace" && ( */}
          <MarketplaceView onProductSelect={handleProductSelect} />
          {/* // )} */}
          {currentView === "detail" && selectedProduct && (
            <ProductDetail
              product={selectedProduct}
              onBack={() => setCurrentView("marketplace")}
            />
          )}
        </main>
      </div>
    </>
  );
}
