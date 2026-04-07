"use client";

import React from "react";
import { motion } from "motion/react";
import { OnboardingStepHeader } from "./OnboardingStepHeader";
import { OnboardingSelectionItem } from "./OnboardingSelectionItem";

interface Category {
  id: string;
  name: string;
  description: string;
}

interface OnboardingStep1Props {
  categories: Category[];
  onSelect: (category: Category) => void;
  selectedCategoryId?: string | null;
  variants: any;
  containerStagger: any;
  itemFadeUp: any;
}

export const OnboardingStep1 = ({
  categories,
  onSelect,
  selectedCategoryId,
  variants,
  containerStagger,
  itemFadeUp,
}: OnboardingStep1Props) => {
  return (
    <motion.div
      key="step1"
      custom={1}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.4, ease: "easeInOut" }}
      className="flex-1 flex flex-col overflow-auto py-10 sm:py-12 md:py-16 px-4 sm:px-6 md:px-12 bg-white items-center justify-center"
    >
      <div className="w-full max-w-3xl xl:max-w-4xl mx-auto flex flex-col items-center justify-start pt-8 sm:pt-12 md:pt-16 lg:pt-20 flex-1">
        <OnboardingStepHeader
          title={
            <>
              Define Your <span className="text-zinc-300">Workspace</span>
            </>
          }
          subtitle="Select your operational domain. Your workspace and Cinema industry network will be configured accordingly."
        />

        <motion.div
          variants={containerStagger}
          initial="hidden"
          animate="show"
          className="flex flex-col w-full gap-3 sm:gap-0"
        >
          {categories.map((cat) => (
            <OnboardingSelectionItem
              key={cat.id}
              name={cat.name}
              description={cat.description}
              isSelected={selectedCategoryId === cat.id}
              onClick={() => onSelect(cat)}
              variants={itemFadeUp}
            />
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};
