import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatCurrencyINR = (value?: string | number | null) => {
  const num = Number(value);
  if (isNaN(num)) return "₹0";

  return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};
