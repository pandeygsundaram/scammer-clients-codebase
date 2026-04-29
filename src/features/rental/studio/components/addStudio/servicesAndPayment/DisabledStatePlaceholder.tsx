"use client";

import { CreditCard } from "lucide-react";

export const DisabledStatePlaceholder = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 animate-in fade-in zoom-in-95 duration-200">
      <div className="h-14 w-14 rounded-full bg-zinc-50 flex items-center justify-center mb-3">
        <CreditCard className="h-6 w-6 text-zinc-300" />
      </div>
      <p className="text-[14px] font-medium text-zinc-400 text-center max-w-xs">
        Enable this service to configure pricing & options
      </p>
    </div>
  );
};
