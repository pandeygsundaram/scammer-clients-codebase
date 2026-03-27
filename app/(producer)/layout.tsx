// app/(producer)/layout.tsx
export const dynamic = 'force-dynamic';
import { ReactNode } from "react";
import ScriptSidebar from "@/shared/components/sidebars/ProducerSidebar";
import { BudgetAccessGrant } from "./budget/_components/BudgetAccessGrant";


interface ProducerLayoutProps {
  children: ReactNode;
}

export default function ProducerLayout({ children }: ProducerLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      {/* Grant budget access for all routes under /budget */}
      <BudgetAccessGrant />
      <ScriptSidebar />
      <div className="flex-1 flex flex-col md:ml-[216px] min-w-0 overflow-x-hidden">
        {children}
      </div>
    </div>
  );
}