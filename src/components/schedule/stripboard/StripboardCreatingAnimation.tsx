"use client";

import { useEffect, useState } from "react";
import { Film, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LOADING_STEPS = [
  "Parsing breakdown scenes…",
  "Mapping locations & cast…",
  "Assembling strip board…",
];


export default function StripboardCreatingAnimation() {
  const [loadingStep, setLoadingStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => { setLoadingStep(1); setProgress(38); }, 3300);
    const t2 = setTimeout(() => { setLoadingStep(2); setProgress(72); }, 6600);
    const t3 = setTimeout(() => { setProgress(100); }, 8600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex flex-col items-center justify-center flex-1 px-10 py-5">
        {/* Spinning reel */}
        <div className="relative mb-5">
          <div className="w-20 h-20 rounded-full border-[3px] border-[#007FFF]/10 flex items-center justify-center">
            <motion.div
              className="absolute w-20 h-20 rounded-full border-[3px] border-transparent"
              style={{ borderTopColor: "#007FFF", borderRightColor: "rgba(0,127,255,0.35)" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
            <Film size={22} style={{ color: "#007FFF" }} />
          </div>
        </div>

        <p className="text-gray-900 text-sm mb-1" style={{ fontWeight: 700 }}>
          Building your Strip Board
        </p>

        <AnimatePresence mode="wait">
          <motion.p
            key={loadingStep}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="text-gray-400 text-xs mb-5"
          >
            {LOADING_STEPS[Math.min(loadingStep, LOADING_STEPS.length - 1)]}
          </motion.p>
        </AnimatePresence>

        {/* Progress bar */}
        <div className="w-full max-w-[260px] h-1.5 bg-gray-100 rounded-full overflow-hidden mb-5">
          <motion.div
            className="h-full w-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #007FFF, #38AAFF)",
              transformOrigin: "left",
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: progress / 100 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        </div>

        {/* Step checklist */}
        <div className="flex flex-col gap-2.5 w-full max-w-[260px]">
          {LOADING_STEPS.map((step, i) => {
            const done = loadingStep > i;
            const active = loadingStep === i;
            return (
              <div key={step} className="flex items-center gap-3">
                <div
                  className={[
                    "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-all duration-300",
                    done
                      ? "bg-[#007FFF]"
                      : active
                        ? "border-2 border-[#007FFF]"
                        : "border-2 border-gray-200",
                  ].join(" ")}
                >
                  {done && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 20 }}
                    >
                      <CheckCircle2 size={13} className="text-white" strokeWidth={3} />
                    </motion.div>
                  )}
                  {active && (
                    <motion.div
                      className="w-1.5 h-1.5 rounded-full bg-[#007FFF]"
                      animate={{ scale: [1, 1.6, 1] }}
                      transition={{ duration: 0.75, repeat: Infinity }}
                    />
                  )}
                </div>
                <span
                  className={[
                    "text-xs transition-colors",
                    done ? "text-[#007FFF]" : active ? "text-gray-800" : "text-gray-400",
                  ].join(" ")}
                  style={{ fontWeight: done || active ? 600 : 400 }}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
