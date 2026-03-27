import React, { useState } from "react";
import { AgencyTopbar} from "@/components/workspace/social-media/AgencyTopbar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {

  return (
    <div className="min-h-screen bg-background">
      
      <div className="lg:ml-64">
        <AgencyTopbar/>
        <main className="p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
