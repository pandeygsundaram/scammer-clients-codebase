"use client";

import React from "react";
import { motion } from "motion/react";

interface OnboardingProgressProps {
  currentStep: number;
  totalSteps: number;
  show?: boolean;
}

export const OnboardingProgress = ({
  currentStep,
  totalSteps,
  show = true,
}: OnboardingProgressProps) => {
  if (!show) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-1 bg-zinc-100 z-[100]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div
        className="h-full bg-zinc-950 transition-all duration-700 ease-in-out"
        style={{ width: `${(currentStep / totalSteps) * 100}%` }}
      />
    </motion.div>
  );
};
