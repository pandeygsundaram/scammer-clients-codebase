import { ReactNode } from "react";
import ScriptSidebar from "@/components/layout/sidebars/ProducerSidebar";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";
import { Toaster } from "react-hot-toast";

interface ProducerLayoutProps {
  children: ReactNode;
}

export default function ProducerLayout({ children }: ProducerLayoutProps) {
  return (
    <SidebarLayoutWrapper>
      <ScriptSidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden transition-all duration-300">
        {children}
      </div>
      <Toaster position="top-right" />
    </SidebarLayoutWrapper>
  );
}
