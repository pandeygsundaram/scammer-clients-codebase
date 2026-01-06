// app/workspace/layout.tsx - ADD ml-64 BACK

import { ReactNode } from 'react';
import { SocialMediaSidebar } from '@/components/workspace/social-media/SocialMediaSidebar';

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Fixed Sidebar - Shared across all workspace pages */}
      <SocialMediaSidebar />
      
      {/* Main Content Area - ✅ ADD ml-64 to offset sidebar */}
      <div className="flex-1 flex flex-col overflow-hidden ml-64">
        {children}
      </div>
    </div>
  );
}