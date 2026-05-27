"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingSelectionItemProps {
  name: string;
  description: string;
  isSelected: boolean;
  onClick: () => void;
  variants?: any;
  /**
   * "arrow" (default) — Step 1 categories: arrow on hover, blue circle with check when selected.
   * "circle" — Step 2 sub-options: empty round circle on hover, blue circle with check when selected.
   *   Used uniformly for both single- and multi-select Step 2 screens (parent owns the behavior).
   */
  variant?: "arrow" | "circle";
}

/**
 * A highly reusable list item for onboarding selections.
 * Used for both Step 1 (Categories) and Step 2 (Service/Type selection).
 */
export const OnboardingSelectionItem = ({
  name,
  description,
  isSelected,
  onClick,
  variants,
  variant = "arrow",
}: OnboardingSelectionItemProps) => {
  const isCircle = variant === "circle";
  return (
    <motion.div variants={variants} className="w-full">
      <button
        onClick={onClick}
        className={cn(
          "group w-full min-h-[44px] py-4 sm:py-5 flex items-center justify-between text-left transition-all duration-500",
          "sm:border-b sm:border-zinc-100 sm:hover:border-zinc-300",
          "rounded-xl sm:rounded-none bg-zinc-50/60 sm:bg-transparent px-4 sm:px-0",
          "shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:shadow-none"
        )}
      >
        <div className="flex-1 pr-4 sm:pr-8">
          <h3
            className={cn(
              "transition-colors duration-300 tracking-tight mb-0 text-[22px] sm:text-[28px] md:text-[32px] lg:text-[36px] xl:text-[40px] leading-[1.1] sm:leading-[1]",
              isSelected ? "text-zinc-900" : "text-zinc-300 group-hover:text-zinc-900"
            )}
            style={{ fontWeight: 600 }}
          >
            {name}
          </h3>
          <p 
            className={cn(
              "text-xs sm:text-sm md:text-base transition-colors duration-300 font-light mt-0.5 sm:mt-1",
              isSelected ? "text-zinc-600" : "text-zinc-400 group-hover:text-zinc-600"
            )}
          >
            {description}
          </p>
        </div>
        
        <div className={cn(
          "shrink-0 transition-all duration-500",
          isSelected 
            ? "opacity-100 translate-x-0" 
            : "opacity-0 -translate-x-4 sm:group-hover:opacity-100 sm:group-hover:translate-x-0"
        )}>
          {isSelected ? (
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-600 flex items-center justify-center">
              <Check className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={3} />
            </div>
          ) : isCircle ? (
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 border-zinc-300" />
          ) : (
            <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 text-zinc-400 sm:text-zinc-900" />
          )}
        </div>
      </button>
    </motion.div>
  );
};
