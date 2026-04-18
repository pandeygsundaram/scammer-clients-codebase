import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "./StatusBadge";
import { cn } from "@/lib/utils";
import React from "react";

interface ProfileAccordionSectionProps {
  value: string;
  title: string;
  icon: React.ElementType;
  completed?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function ProfileAccordionSection({
  value,
  title,
  icon: Icon,
  completed = false,
  children,
  className,
}: ProfileAccordionSectionProps) {
  return (
    <AccordionItem
      value={value}
      className={cn(
        "bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden transition-all duration-200 data-[state=open]:shadow-md data-[state=open]:border-[#007FFF]/20",
        className
      )}
    >
      <AccordionTrigger className="px-5 py-6 hover:no-underline hover:bg-zinc-50/50 group transition-all">
        <div className="flex items-center text-left gap-3">
          <div className="p-2 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
            <Icon className="w-5 h-5 text-[#007FFF]" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
            <span className="text-lg font-bold text-zinc-900 tracking-tight">
              {title}
            </span>
            <StatusBadge completed={completed} />
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="p-0">
        <Separator className="bg-zinc-100" />
        <div className="p-5 sm:p-8 animate-in fade-in slide-in-from-top-2 duration-300">
          {children}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
