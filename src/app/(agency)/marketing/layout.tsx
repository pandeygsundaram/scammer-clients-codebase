import { ReactNode } from "react";
import { SocialMediaSidebar } from "@/components/workspace/social-media/SocialMediaSidebar";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Shared across all workspace pages */}
      <SocialMediaSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden ml-64">
        {children}
      </div>
    </div>
  );
}
