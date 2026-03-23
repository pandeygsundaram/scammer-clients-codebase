import { ReactNode } from "react";
import ScriptSidebar from "@/components/home/script_sidebar";

interface ProducerLayoutProps {
  children: ReactNode;
}

export default function ProducerLayout({ children }: ProducerLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <ScriptSidebar />
      <div className="flex-1 flex flex-col md:ml-[216px] min-w-0 overflow-x-hidden">{children}</div>
    </div>
  );
}
