"use client";

import { cn } from "@/lib/utils";
import { formTabs } from "../../config/addStudio";
import { RefObject } from "react";
import { BasicInfo } from "./BasicInfo";

interface TabBarProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  setActiveSection: (section: string) => void;
  currentTab: string;
}

export const TabBar = ({
  scrollRef,
  setActiveSection,
  currentTab,
}: TabBarProps) => {
  const scrollToSection = (id: string) => {
    if (id === "type") {
      // Type & Category is always visible — just scroll to top
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveSection(id);
    // Scroll tab content into view after tab switch
    setTimeout(() => {
      if (!scrollRef.current) return;
      const container = scrollRef.current;
      const el = container.querySelector(
        `[id="section-${id}"]`,
      ) as HTMLElement | null;
      if (el) {
        const elTop = el.offsetTop - container.offsetTop;
        container.scrollTo({ top: elTop - 8, behavior: "smooth" });
      }
    }, 50);
  };
  return (
    <>
      <div className="sticky top-0 z-10 bg-white border-b border-zinc-200 px-5 shrink-0">
        <div className="flex gap-4">
          {formTabs?.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => scrollToSection(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2.5 font-medium border-b-2 transition-all whitespace-nowrap text-[13px] text-[14px]",
                  isActive
                    ? "border-[#007FFF] text-[#007FFF]"
                    : "border-transparent text-zinc-400 hover:text-zinc-600 hover:border-zinc-300",
                )}
              >
                <TabIcon
                  className={cn(
                    "h-3.5 w-3.5",
                    isActive ? "text-[#007FFF]" : "text-zinc-400",
                  )}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
