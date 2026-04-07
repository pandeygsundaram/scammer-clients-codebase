"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface OnboardingStepHeaderProps {
  title: React.ReactNode;
  subtitle?: string;
  className?: string;
  titleClassName?: string;
}

export const OnboardingStepHeader = ({
  title,
  subtitle,
  className,
  titleClassName,
}: OnboardingStepHeaderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={cn("mb-6 sm:mb-8 md:mb-10 w-full", className)}
    >
      <h2
        className={cn(
          "text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3 text-left",
          titleClassName
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p className="text-sm sm:text-base md:text-lg lg:text-xl text-zinc-400 font-light max-w-xl lg:max-w-2xl text-left">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
