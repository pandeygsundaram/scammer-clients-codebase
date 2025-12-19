// components/SidebarLayout.tsx
"use client";

import { useState } from "react";
import Header from "./Header";
import Sidebar from "./Sidebar";

export default function SidebarLayout({ children }: { children: React.ReactNode }) {

    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
         <main className="flex h-screen">
                <Sidebar
                 isCollapsed={isCollapsed}
                    setIsCollapsed={setIsCollapsed}
                />
                <div className="flex-1 gap-2 overflow-auto">
                  <Header 
                  isCollapsed={isCollapsed}
                    setIsCollapsed={setIsCollapsed}
                  />
                  <div className="">{children}</div>
                </div>
                </main>
        // <div className="app min-h-screen bg-white">
        //     <CustomCursor />
        //     <main className="flex h-screen">
        //         <Sidebar
        //             isCollapsed={isCollapsed}
        //             setIsCollapsed={setIsCollapsed}
        //         />
        //         <div className="flex-1 gap-2 overflow-auto">
        //             <Header 
        //               isCollapsed={isCollapsed}
        //             setIsCollapsed={setIsCollapsed}/>
        //             <div className="p-4 bg-gray-50">{children}</div>
        //         </div>
        //     </main>
        //     {/* <Footer /> */}
        // </div>
    );
}
