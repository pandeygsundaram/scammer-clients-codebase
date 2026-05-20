export const BASE_AMOUNT = 100000;

export function getMultiplierLabel(value: number) {
  if (value === 1) return "Std";
  if (value > 1) return `+${Math.round((value - 1) * 100)}%`;
  return `-${Math.round((1 - value) * 100)}%`;
}

export function getAmount(multiplier: number) {
  return BASE_AMOUNT * multiplier;
}

export function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}