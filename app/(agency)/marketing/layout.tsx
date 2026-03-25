import { ReactNode } from "react";
import { SocialMediaSidebar } from "@/components/workspace/social-media/SocialMediaSidebar";
import { SidebarInsetLayout } from "@/components/ui/sidebar-inset-layout";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarInsetLayout sidebar={<SocialMediaSidebar />}>
      {children}
    </SidebarInsetLayout>
  );
}