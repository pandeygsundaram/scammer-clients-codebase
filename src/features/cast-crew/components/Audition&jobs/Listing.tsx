"use client";

import React from "react";
import { RoleCard } from "./RoleCard";
import toast from "react-hot-toast";

type ProductionJobsProps = {
  viewMode?: "productions" | "roles";
  filteredProductions?: any[];
};

export default function Listing({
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
    <div className="flex flex-col gap-3">
      {filteredProductions?.map((role: any) => (
        <RoleCard 
          key={role.id} 
          role={role} 
          handleShare={handleShare} 
        />
      ))}
    </div>
  );
}
