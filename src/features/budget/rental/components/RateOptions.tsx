import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function RateOption({
  id,
  label,
  price,
  unit,
  selected,
  onSelect,
  showInput,
  quantity,
  setQuantity,
  inputLabel,
}: any) {
  const isSelected = selected === id;
  const displayPrice =
    price !== undefined && price !== null ? price.toLocaleString() : "0";

  // Discount Logic
  const isReel = id.includes("reel");
  const isBulk = isReel && quantity >= 3;
  const rawTotal = (price || 0) * (quantity || 0);
  const finalTotal = isBulk ? rawTotal * 0.9 : rawTotal;

  return (
    <div
      onClick={() => onSelect(id)}
      className={cn(
        "p-2.5 rounded-xl border-[1.5px] transition-all cursor-pointer relative overflow-hidden",
        isSelected
          ? "border-zinc-600 bg-white shadow-sm"
          : "border-zinc-100 bg-zinc-50 hover:border-zinc-200",
      )}
    >
      {/* Upfront Discount Badge */}
      {isReel && (
        <div
          className={cn(
            "absolute top-0 right-0 text-[8px] font-bold px-2 py-0.5 rounded-bl-lg z-10 uppercase tracking-wide",
            isBulk && isSelected
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-800 border-l border-b border-green-200",
          )}
        >
          {isBulk && isSelected ? "10% Off Applied" : "10% Off on 3+ Reels"}
        </div>
      )}

      <div className="flex justify-between items-center mb-0.5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[11px] font-bold uppercase",
              isSelected ? "text-black" : "text-zinc-500",
            )}
          >
            {id === "movie_pkg" ? "Full Movie Package" : label}
          </span>
          {isSelected && (
            <Badge
              variant="secondary"
              className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 h-5 gap-1 rounded-md capitalize"
            >
              Selected
            </Badge>
          )}
        </div>
      </div>
      <div className="flex justify-between items-end">
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-bold text-zinc-900 leading-tight">
            {isSelected && showInput && quantity ? (
              isBulk ? (
                <>
                  <span className="text-[10px] text-zinc-400 line-through mr-1">
                    ₹{rawTotal.toLocaleString()}
                  </span>
                  <span>₹{finalTotal.toLocaleString()}</span>
                </>
              ) : (
                `₹${rawTotal.toLocaleString()}`
              )
            ) : (
              `₹${displayPrice}`
            )}
          </span>
          <span className="text-[12px] text-zinc-500 font-bold">
            {isSelected && showInput && quantity
              ? id === "movie_pkg"
                ? "Upto 150mins or 20 days (Max)"
                : inputLabel === "Minutes"
                  ? `${quantity} Mins`
                  : "Total Amt"
              : unit}
          </span>
        </div>
        {isSelected && showInput && (
          inputLabel === "Hours" || inputLabel === "Days" ? (
            <div className="flex items-center gap-1 bg-zinc-100 rounded-lg px-2.5 py-1 text-zinc-900 border border-zinc-200 shrink-0">
              <span className="text-sm font-black leading-none">{quantity}</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase leading-none pl-0.5">
                {inputLabel === "Hours" ? "Hours" : "Days"}
              </span>
            </div>
          ) : (
            <div
              className={cn(
                "flex items-center gap-1 bg-zinc-100 rounded-md px-2 py-1",
                id === "movie_pkg" && "hidden",
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <Input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="h-5 w-8 text-center text-lg font-bold p-0 border-none bg-transparent focus-visible:ring-0 text-zinc-900 leading-none !shadow-none"
              />
              <span className="text-[9px] text-zinc-500 font-bold uppercase">
                {inputLabel}
              </span>
            </div>
          )
        )}
      </div>
    </div>
  );
}
