"use client";

import React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

interface OnboardingStep3Props {
  categoryName: string;
  moduleCount: number;
  moduleNames: string[];
  otherValue?: string;
  isPending?: boolean;
  onBack: () => void;
  onComplete: () => void;
  variants: any;
}

export const OnboardingStep3 = ({
  categoryName,
  moduleCount,
  moduleNames,
  otherValue,
  isPending,
  onBack,
  onComplete,
  variants,
}: OnboardingStep3Props) => {
  return (
    <motion.div
      key="step3"
      custom={1}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      className="flex-1 flex items-center justify-center bg-white px-4 sm:px-6 md:px-12 py-8 sm:py-10 md:py-6"
    >
      <div className="max-w-3xl w-full text-left">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex items-center gap-3 sm:gap-4 mb-2 sm:mb-3"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 48 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="h-[2px] bg-zinc-950 overflow-hidden"
          />
          <span
            className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] text-zinc-950"
            style={{ fontWeight: 900 }}
          >
            Setup Complete
          </span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="font-black text-zinc-900 tracking-[-0.06em] leading-[0.82] uppercase mb-4 sm:mb-6 mt-0 text-[36px] sm:text-[48px] md:text-[56px] lg:text-[64px]"
          style={{ fontWeight: 900 }}
        >
          You&apos;re <span className="text-zinc-300">All Set.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="text-zinc-400 text-sm sm:text-base md:text-lg font-light mb-8 sm:mb-10 md:mb-12 max-w-xl leading-relaxed"
        >
          Your workspace for{" "}
          <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
            {categoryName}
          </span>{" "}
          has been configured with{" "}
          <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>
            {moduleCount}
          </span>{" "}
          active module{moduleCount > 1 ? "s" : ""}. Everything is ready to go.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="mb-8 sm:mb-10 md:mb-12"
        >
          <div className="grid grid-cols-2 gap-4 sm:gap-6 py-3 sm:py-4 border-b border-zinc-200 -mt-4 sm:-mt-8">
            <div className="flex flex-col gap-1">
              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                Category
              </span>
              <span
                className="text-[20px] sm:text-[24px] md:text-[28px] font-black text-zinc-900 tracking-tight leading-none uppercase"
                style={{ fontWeight: 900 }}
              >
                {categoryName}
              </span>
            </div>
            <div className="flex flex-col gap-1 sm:border-l sm:border-zinc-100 sm:ml-8 sm:pl-6">
              <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                Status
              </span>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="relative flex items-center justify-center w-2 h-2">
                  <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <span
                  className="text-[14px] sm:text-[16px] md:text-[18px] font-black uppercase tracking-tight text-emerald-600"
                  style={{ fontWeight: 900 }}
                >
                  Active
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:gap-3 py-4 sm:py-6 border-b border-zinc-200">
            <span className="text-[8px] sm:text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
              Modules — {moduleNames.length + (otherValue ? 1 : 0)}
            </span>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {moduleNames.map((name, i) => (
                <motion.span
                  key={name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.6 + i * 0.06 }}
                  className="px-2 sm:px-3 py-1 sm:py-1.5 border border-zinc-200 font-black text-zinc-800 uppercase tracking-[0.05em] text-[11px] sm:text-[12px] md:text-[14px]"
                  style={{ fontWeight: 900 }}
                >
                  {name}
                </motion.span>
              ))}
              {otherValue && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.3,
                    delay: 0.6 + moduleNames.length * 0.06,
                  }}
                  className="px-2 sm:px-3 py-1 sm:py-1.5 border border-blue-200 bg-blue-50 font-black text-blue-700 uppercase tracking-[0.05em] text-[11px] sm:text-[12px] md:text-[14px]"
                  style={{ fontWeight: 900 }}
                >
                  {otherValue}
                </motion.span>
              )}
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6"
        >
          <button
            onClick={onBack}
            className="group flex items-center gap-2 min-h-[44px] order-2 sm:order-1"
          >
            <span
              className="font-black uppercase tracking-[0.3em] text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 text-[12px] sm:text-[14px]"
              style={{ fontWeight: 900 }}
            >
              ← Modify
            </span>
          </button>

          <button
            onClick={onComplete}
            disabled={isPending}
            className="group flex items-center justify-center gap-3 sm:gap-5 w-full sm:w-auto bg-zinc-900 sm:bg-transparent rounded-xl sm:rounded-none py-4 sm:py-0 min-h-[56px] sm:min-h-0 order-1 sm:order-2 disabled:opacity-50 disabled:cursor-not-allowed hover:sm:gap-8 transition-all duration-500"
          >
            {isPending ? (
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white sm:border-zinc-900" />
                <span className="text-xl sm:text-2xl font-black text-white sm:text-zinc-400 uppercase">
                  Saving...
                </span>
              </div>
            ) : (
              <span
                className="text-2xl sm:text-4xl md:text-5xl font-black text-white sm:text-zinc-900 tracking-tight uppercase leading-none group-hover:text-zinc-200 sm:group-hover:text-zinc-600 transition-colors duration-300"
                style={{ fontWeight: 900 }}
              >
                Enter →
              </span>
            )}
          </button>
        </motion.div>

        {/* Footer Effects */}
        <div className="mt-10 sm:mt-12 md:mt-16 pt-4 sm:pt-5 border-t border-zinc-200">
          <div className="flex items-baseline justify-center gap-2 sm:gap-3 md:gap-5 mb-3 sm:mb-4 flex-wrap">
            {[
              { word: "Lights", color: "#d4d4d8", delay: 0.15 },
              { word: "Camera", color: "#71717a", delay: 0.4 },
              { word: "Action!", color: "#18181b", delay: 0.65 },
            ].map(({ word, color, delay }) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, x: -60, filter: "blur(8px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
                className="text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px] font-black uppercase tracking-[-0.03em] leading-none italic cursor-default"
                style={{ fontWeight: 900, color }}
              >
                {word}
              </motion.span>
            ))}
          </div>

          {/* Brand Signature */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.0 }}
            className="mt-3 sm:mt-4 flex items-center justify-center gap-2 sm:gap-3"
          >
            <div className="h-px w-6 sm:w-8 bg-zinc-300" />
            <span
              className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] text-zinc-700"
              style={{ fontWeight: 900 }}
            >
              CineArtery
            </span>
            <span
              className="flex items-center gap-1 sm:gap-1.5"
              aria-hidden="true"
            >
              <span className="w-1 h-1 rounded-full bg-zinc-400" />
              <span className="w-1 h-1 rounded-full bg-zinc-300" />
              <span className="w-1 h-1 rounded-full bg-zinc-200" />
              <span className="w-1 h-1 rounded-full bg-zinc-100" />
            </span>
            <span className="text-[9px] sm:text-[10px] font-medium uppercase tracking-[0.25em] text-zinc-500">
              V1.0 - 2026
            </span>
            <div className="h-px w-6 sm:w-8 bg-zinc-300" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
