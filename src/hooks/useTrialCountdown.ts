"use client";

import { useEffect, useState } from "react";

export interface TrialCountdown {
  d: number;
  h: number;
  m: number;
  s: number;
  timeLeft: number; // ms remaining
}

/** Milliseconds until the end of the last trial day (23:59:59.999). */
function computeTimeLeft(daysLeft: number): number {
  const target = new Date();
  target.setHours(23, 59, 59, 999);
  target.setDate(target.getDate() + Math.max(0, daysLeft - 1));
  return Math.max(0, target.getTime() - Date.now());
}

/**
 * Live trial countdown, ticking once per second. Same computation used by the
 * topbar trial modal and the sidebar trial card so they stay in sync.
 */
export function useTrialCountdown(daysLeft: number): TrialCountdown {
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(daysLeft));

  // Re-seed when daysLeft resolves/changes (e.g. after the profile fetch).
  useEffect(() => {
    setTimeLeft(computeTimeLeft(daysLeft));
  }, [daysLeft]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1000 ? 0 : prev - 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return {
    d: Math.floor(timeLeft / (1000 * 60 * 60 * 24)),
    h: Math.floor((timeLeft / (1000 * 60 * 60)) % 24),
    m: Math.floor((timeLeft / 1000 / 60) % 60),
    s: Math.floor((timeLeft / 1000) % 60),
    timeLeft,
  };
}
