"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import React from "react";

interface EmptyTabStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  buttonText: string;
  onButtonClick?: () => void;
  showPlusIcon?: boolean;
  variant?: "standard" | "compact";
}

export const EmptyTabState: React.FC<EmptyTabStateProps> = ({
  icon: Icon,
  title,
  description,
  buttonText,
  onButtonClick,
  showPlusIcon = false,
  variant = "standard",
}) => {
  if (variant === "compact") {
    return (
      <Card className="p-12 flex flex-col items-center justify-center border border-zinc-200 border-dashed rounded-3xl bg-zinc-50/30">
        <div className="w-12 h-12 rounded-full bg-white border border-zinc-100 flex items-center justify-center mb-3 shadow-sm">
          <Icon className="w-5 h-5 text-zinc-400" />
        </div>
        <h3
          className="text-[16px] font-bold text-zinc-900 mb-1"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {title}
        </h3>
        <p
          className="text-zinc-500 text-[13px] mb-5 text-center max-w-xs leading-relaxed"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {description}
        </p>
        <Button
          onClick={onButtonClick}
          className="bg-zinc-900 text-white hover:bg-zinc-800 rounded-md px-5 h-9 text-[12px] font-semibold"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {buttonText}
        </Button>
      </Card>
    );
  }

  return (
    <Card className="py-20 px-6 flex flex-col items-center justify-center border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/30 hover:bg-zinc-50/50 transition-colors group">
      <div className="relative mb-6">
        <div className="w-16 h-16 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center shadow-sm relative z-10">
          <Icon className="w-8 h-8 text-zinc-400 group-hover:text-zinc-600 transition-colors" />
        </div>
        <div className="absolute inset-0 bg-zinc-200/50 rounded-2xl rotate-6 scale-95 z-0 transform transition-transform group-hover:rotate-12"></div>
      </div>
      <h3
        className="text-[18px] font-bold text-zinc-900 mb-2"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        {title}
      </h3>
      <p
        className="text-zinc-500 text-[14px] mb-8 text-center max-w-sm leading-snug"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        {description}
      </p>
      <Button
        onClick={onButtonClick}
        className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-md px-6 h-11 shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
        style={{ fontFamily: "Poppins, sans-serif" }}
      >
        {showPlusIcon && (
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="12 4v16m8-8H4"
            />
          </svg>
        )}
        <span className="font-semibold text-[14px]">{buttonText}</span>
      </Button>
    </Card>
  );
};
