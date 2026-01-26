import React, { useState } from "react";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {

  return (
    <div className="min-h-screen bg-background">
      
      <div className="lg:ml-64">
        <SocialMediaTopbar />
        <main className="p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
