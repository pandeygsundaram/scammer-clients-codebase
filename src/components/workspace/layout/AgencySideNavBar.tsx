import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { navGroups } from "@/features/newspaper/config/market";

import { cn } from "@/lib/utils";
// import cineArteryLogo from "@/assets/cineartery-logo.svg";
import Image from "next/image";
import { useRouter } from "next/navigation";

type SidebarContentProps = {
  activePage: string;
  setActivePage: (page: string) => void;
  setIsMobileMenuOpen?: (open: boolean) => void;
  collapsed?: boolean;
};

export const AgencySideNavBar = ({
  activePage,
  setActivePage,
  setIsMobileMenuOpen,
  collapsed = false,
}: SidebarContentProps) => {
  const router = useRouter();
  return (
    <div
      className="flex h-full flex-col "
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div
        className={cn(
          "flex h-14 items-center border-b border-zinc-100",
          collapsed ? "justify-center px-2" : "px-5",
        )}
      >
        {collapsed ? (
          <div className="h-8 w-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center">
            <span className="text-[#007FFF] text-[11px] font-bold">CA</span>
          </div>
        ) : (
          <Image
            src="/cineartery-logo.svg"
            alt="image"
            className="h-10 w-auto"
            width={32}
            height={32}
          />
        )}
      </div>

      <div
        className={cn(
          "flex-1 overflow-y-auto py-3 space-y-1.5",
          collapsed ? "px-1.5" : "px-3",
        )}
      >
        {navGroups.map((group, index) => (
          <div key={index}>
            {index > 0 && <div className="border-t border-zinc-100 my-1.5" />}
            {group.label && !collapsed && (
              <div className="px-2.5 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                {group.label}
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activePage === item.id;
                const btn = (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActivePage(item.id);
                      router.push(item?.href);
                      if (setIsMobileMenuOpen) setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 rounded-lg text-[14px] font-medium transition-all duration-200 whitespace-nowrap leading-normal",
                      collapsed ? "justify-center px-2 py-2.5" : "px-2.5 py-2",
                      isActive
                        ? "bg-[#007FFF]/10 text-[#007FFF] shadow-sm ring-1 ring-[#007FFF]/20"
                        : "text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900",
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-[#007FFF]" : "text-zinc-400",
                      )}
                    />
                    {!collapsed && item.label}
                    {item.id === "messages" && !collapsed && (
                      <span className="hidden 2xl:inline-flex h-2 w-2 rounded-full bg-[#007FFF] ml-auto" />
                    )}
                  </button>
                );

                if (collapsed) {
                  return (
                    <Tooltip key={item.id} delayDuration={0}>
                      <TooltipTrigger asChild>{btn}</TooltipTrigger>
                      <TooltipContent side="right" className="text-[12px]">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }
                return btn;
              })}
            </div>
          </div>
        ))}
      </div>

      {!collapsed && (
        <div className="p-3 border-t border-zinc-100">
          <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-zinc-50 border border-zinc-100">
            <div className="h-8 w-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center overflow-hidden">
              <span className="text-[#007FFF] text-xs font-medium">JD</span>
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-[13px] font-semibold truncate leading-tight">
                John Doe
              </p>
              <p className="text-[11px] text-zinc-500 truncate leading-tight">
                john@overview.com
              </p>
            </div>
          </div>
        </div>
      )}
      {collapsed && (
        <div className="p-2 border-t border-zinc-100 flex justify-center">
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <div className="h-8 w-8 rounded-full bg-[#007FFF]/10 flex items-center justify-center cursor-pointer">
                <span className="text-[#007FFF] text-[11px] font-medium">
                  JD
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-[12px]">
              John Doe - john@overview.com
            </TooltipContent>
          </Tooltip>
        </div>
      )}
    </div>
  );
};
