"use client";

import React, { useState } from "react";
import { ShoppingBag, Search, Film, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketplaceView } from "@/features/budget/rental/components/MarketplaceView";
import { ProductDetail } from "@/features/budget/rental/components/ProductDetail";
import { StudioPortfolio } from "@/features/budget/rental/components/StudioPortfolio";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { BudgetTopbarSlot } from "../BudgetTopbarSlot";

export default function RentalProducer() {
  const [mode, setMode] = useState<"producer" | "agency">("producer");
  const [currentView, setCurrentView] = useState<
    "marketplace" | "portfolio" | "cart"
  >("marketplace");
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  console.log(selectedProduct, "p");

  const handleProductSelect = (product: any) => {
    setSelectedProduct(product);
  };

  // Producer Mode
  return (
    <>
      <BudgetTopbarSlot projectName="Project Name" version="V2" />
      <div className="min-h-screen bg-zinc-50 text-zinc-950 font-sans selection:bg-zinc-900 selection:text-white">
        {/* Main Content */}
        <main className="flex-1">
          {currentView === "marketplace" && (
            <MarketplaceView onProductSelect={handleProductSelect} />
          )}
          {currentView === "portfolio" && selectedProduct && (
            <StudioPortfolio
              product={selectedProduct}
              // Deliberately keep selectedProduct set so that the ProductDetail booking
              // sheet re-opens when coming back from the portfolio view ("Back to Booking")
              onBack={() => setCurrentView("marketplace")}
            />
          )}
          {currentView === "marketplace" && selectedProduct && (
            <ProductDetail
              product={selectedProduct}
              onBack={() => setSelectedProduct(null)}
              onViewPortfolio={() => setCurrentView("portfolio")}
            />
          )}
        </main>
      </div>
    </>
  );
}
