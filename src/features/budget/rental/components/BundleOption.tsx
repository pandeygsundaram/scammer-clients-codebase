import { cn } from "@/lib/utils";

function parsePositivePrice(price: unknown): number {
  const parsed =
    typeof price === "number" ? price : parseFloat(String(price ?? "0"));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function BundleOption({
  label,
  sub,
  price,
  checked,
  onCheckedChange,
}: any) {
  const numericPrice = parsePositivePrice(price);
  if (numericPrice <= 0) return null;

  return (
    <div
      className={cn(
        "p-4 rounded-xl border-[1.5px] transition-all cursor-pointer",
        checked
          ? "border-zinc-700 bg-white"
          : "border-zinc-200 bg-white hover:border-zinc-300",
      )}
      onClick={() => onCheckedChange(!checked)}
    >
      <div className="flex justify-between items-center gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
              {label}
            </span>
            {checked && (
              <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                Selected
              </span>
            )}
          </div>
          <span className="text-[11px] text-zinc-500 font-medium leading-tight">
            {sub}
          </span>
        </div>
        <span className="text-lg font-bold text-zinc-900 whitespace-nowrap">
          ₹{numericPrice.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
