"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BackdropLoaderProps {
  show: boolean;
  message?: string;
}

export default function BackdropLoader({
  show,
  message = "Loading details, please wait...",
}: BackdropLoaderProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-slate-950/15 dark:bg-black/40 backdrop-blur-[3px]"
        >
          {/* Decorative Background Glows */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[25%] left-[25%] w-[30%] h-[30%] rounded-full bg-blue-500/8 blur-[120px]" />
            <div className="absolute bottom-[25%] right-[25%] w-[30%] h-[30%] rounded-full bg-purple-500/8 blur-[120px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -10 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="flex flex-col items-center gap-6 max-w-sm w-full mx-4 text-center z-10 px-8 py-8 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/80 dark:border-slate-800/80 shadow-2xl shadow-slate-200/50 dark:shadow-black/50"
          >
            {/* Glowing Ring Spinner */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              {/* Outer pulsing soft ring */}
              <motion.div
                animate={{ scale: [1, 1.18, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute inset-0 rounded-full bg-blue-500/15 dark:bg-blue-500/20 blur-md"
              />

              {/* Spinning gradient ring */}
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                className="w-16 h-16"
                viewBox="0 0 50 50"
              >
                <defs>
                  <linearGradient id="spinner-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <circle
                  className="opacity-10 stroke-slate-400 dark:stroke-zinc-700"
                  cx="25"
                  cy="25"
                  r="20"
                  fill="none"
                  strokeWidth="3.5"
                />
                <path
                  fill="none"
                  stroke="url(#spinner-grad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  d="M25 5 a 20 20 0 0 1 20 20"
                />
              </motion.svg>
            </div>

            {/* Text description */}
            <div className="space-y-2">
              <motion.h4
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="text-lg font-semibold text-slate-800 dark:text-slate-100 tracking-wide"
              >
                {message}
              </motion.h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                Please do not refresh the page
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
