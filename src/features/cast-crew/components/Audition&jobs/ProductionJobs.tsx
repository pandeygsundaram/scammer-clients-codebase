"use client";

import React from "react";
import { ProductionCard } from "./ProductionCard";
import toast from "react-hot-toast";

type ProductionJobsProps = {
  viewMode?: "productions" | "roles";
  filteredProductions?: any[];
};

export default function ProductionJobs({
  viewMode,
  filteredProductions,
}: ProductionJobsProps) {
  const handleShare = async (url: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
        return;
      }
    } catch (err) {
      console.error("Copy failed", err);
      toast.success("Copy failed");
    }
  };

  return (
    <div className="space-y-4 font-['Inter']">
      {filteredProductions &&
        filteredProductions.map((production) => (
          <React.Fragment key={production.id}>
            {production.no_of_roles > 0 && (
              <ProductionCard 
                production={production} 
                handleShare={handleShare} 
              />
            )}
          </React.Fragment>
        ))}
    </div>
  );
}
