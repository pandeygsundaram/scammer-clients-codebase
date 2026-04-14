import { useState, useEffect } from "react";

// Breakpoints: XS 320-479, SM 480-767, MD 768-1023, LG 1024-1279, XL 1280-1439, 2XL 1440+
export type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export function useBreakpoint(): Breakpoint {
  const [bp, setBp] = useState<Breakpoint>("lg");

  useEffect(() => {
    const calc = () => {
      const w = window.innerWidth;
      if (w < 480) return "xs";
      if (w < 768) return "sm";
      if (w < 1024) return "md";
      if (w < 1280) return "lg";
      if (w < 1440) return "xl";
      return "2xl";
    };
    const update = () => setBp(calc());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return bp;
}

export function useIsMobileOrTablet() {
  const bp = useBreakpoint();
  return bp === "xs" || bp === "sm";
}

export function useIsTablet() {
  const bp = useBreakpoint();
  return bp === "md";
}
