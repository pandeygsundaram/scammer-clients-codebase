import { useMemo } from "react";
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
  discounts,
  isMultiDay,
  bookingDayCount = 0,
  rateUnit,
  maxDuration,
  maxDays,
  duration,
}: any) {
  const numericPrice =
    typeof price === "number" ? price : parseFloat(String(price ?? "0"));
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) return null;

  const isSelected = selected === id;
  const displayPrice = numericPrice.toLocaleString();

  const hoursPerDay = useMemo(() => {
    if (!isMultiDay || !quantity || !bookingDayCount) return 0;
    return quantity / bookingDayCount;
  }, [isMultiDay, quantity, bookingDayCount]);

  const formattedHoursPerDay =
    hoursPerDay % 1 === 0 ? hoursPerDay : hoursPerDay.toFixed(1);

  // Discount Logic
  const isReel = rateUnit === "reel" || id?.includes("reel");
  const isDaily = rateUnit === "day" || id === "daily" || unit?.includes("day");

  // Determine active discount tiers
  let activeTiers: any[] = [];
  if (discounts && discounts.length > 0) {
    activeTiers = [...discounts].sort((a, b) => b.value - a.value);
  }

  // Find the applied discount
  const effectiveQuantity = isSelected ? quantity : 1;
  const appliedTier = activeTiers.find((t) => effectiveQuantity >= t.value);
  const nextTier = [...activeTiers].reverse().find((t) => effectiveQuantity < t.value); // The closest tier not yet reached

  const isBulk = !!appliedTier;
  const isMoviePackage =
    id === "movie_pkg" ||
    id === "movie_package" ||
    id === "complete_movie_package" ||
    id === "movie_package_with_diesel" ||
    id === "movie_package_without_diesel" ||
    id === "full-schedule" ||
    String(id || "").includes("movie");
  const rawTotal = isMoviePackage ? numericPrice : numericPrice * (effectiveQuantity || 0);
  const discountPercent = appliedTier ? appliedTier.discount_percent : 0;
  const finalTotal = isBulk ? rawTotal * (1 - discountPercent / 100) : rawTotal;

  // For the badge text
  let badgeText = "";
  let badgeIsApplied = false;
  if (isBulk && isSelected) {
    badgeText = `${discountPercent}% Off Applied`;
    badgeIsApplied = true;
  } else if (nextTier) {
    badgeText = `${nextTier.discount_percent}% Off on ${nextTier.value}+ ${inputLabel || (isDaily ? 'Days' : 'Reels')}`;
  } else if (activeTiers.length > 0) {
     const firstTier = activeTiers[activeTiers.length - 1]; // smallest tier
     badgeText = `${firstTier.discount_percent}% Off on ${firstTier.value}+ ${inputLabel || (isDaily ? 'Days' : 'Reels')}`;
  }

  const showDiscountBadge = activeTiers.length > 0 && badgeText;

  const packageLabel = useMemo(() => {
    const isMoviePackage =
      id === "movie_pkg" ||
      id === "movie_package" ||
      id === "complete_movie_package" ||
      id === "movie_package_with_diesel" ||
      id === "movie_package_without_diesel" ||
      id === "full-schedule" ||
      String(id || "").includes("movie");

    const isEquipmentMoviePackage =
      isMoviePackage &&
      String(unit || "").includes("fixed") &&
      String(unit || "").includes("days");

    if (isMoviePackage && !isEquipmentMoviePackage) {
      const parts: string[] = [];
      if (maxDays && String(maxDays).trim() !== "") {
        const daysStr = /day/i.test(String(maxDays))
          ? maxDays
          : `${maxDays} Days`;
        parts.push(`Upto ${daysStr}`);
      }
      if (maxDuration && String(maxDuration).trim() !== "") {
        let durationStr = String(maxDuration);
        if (!/hr|hour|min/i.test(durationStr)) {
          durationStr =
            inputLabel === "Minutes" || inputLabel === "Mins" || rateUnit === "minute" || rateUnit === "min"
              ? `${maxDuration} Mins`
              : `${maxDuration} Hrs`;
        }
        parts.push(`${maxDays ? "" : "Upto "}${durationStr}`);
      }
      if (parts.length > 0) return `${parts.join(" or ")} (Max)`;
      return unit || "fixed";
    }

    if (isSelected && showInput && quantity) {
      if (inputLabel === "Minutes" || inputLabel === "Mins") {
        return `${quantity} Mins`;
      }
      return "Total Amt";
    }

    return unit;
  }, [id, unit, maxDuration, maxDays, rateUnit, isSelected, showInput, quantity, inputLabel]);

  const displayLabel = useMemo(() => {
    const rawLabel = label || (id === "movie_pkg" ? "Full Movie Package" : "Daily Rate");

    if (
      id === "movie_pkg" ||
      id === "movie_package" ||
      id === "full-schedule" ||
      id === "full_schedule" ||
      id === "complete_movie_package" ||
      /movie|schedule|package/i.test(id || "")
    ) {
      return rawLabel.toUpperCase();
    }

    if (
      rateUnit === "reel" ||
      id?.includes("reel") ||
      /per reel/i.test(rawLabel)
    ) {
      return "Per Reel (MAX. 20 MIN)";
    }

    if (
      rateUnit === "day" ||
      id === "day_shift" ||
      id === "daily" ||
      id === "daily_rental" ||
      id === "daily_rate" ||
      /day shift|daily/i.test(rawLabel)
    ) {
      const existingMatch = rawLabel.match(/\(\s*(\d+)\s*(?:hrs?|hours?)\s*\)/i);
      if (existingMatch) {
        const hrs = existingMatch[1];
        const baseName = rawLabel.replace(/\(\s*\d+\s*(?:hrs?|hours?)\s*\)/i, "").trim();
        return `${baseName.toUpperCase()} (${hrs}HRS)`;
      }
      const shiftHrs =
        duration !== undefined && duration !== null && String(duration).trim() !== ""
          ? duration
          : 12;
      const baseName = rawLabel.toUpperCase();
      return baseName.includes("HRS") ? baseName : `${baseName} (${shiftHrs}HRS)`;
    }

    return rawLabel;
  }, [id, label, rateUnit, duration]);

  return (
    <div
      onClick={() => onSelect(id)}
      className={cn(
        "group relative flex flex-col justify-between p-3.5 rounded-xl border transition-all cursor-pointer",
        isSelected && isMultiDay && inputLabel === "Hours"
          ? "overflow-visible"
          : "overflow-hidden",
        isSelected
          ? "border-zinc-900 bg-white shadow-sm ring-1 ring-zinc-900"
          : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm",
      )}
    >
      {/* Upfront Discount Badge */}
      {showDiscountBadge && (
        <div
          className={cn(
            "absolute top-0 right-0 text-[8px] font-bold px-2 py-0.5 rounded-bl-lg rounded-tr-[10px] z-10 uppercase tracking-wide",
            badgeIsApplied
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-800 border-l border-b border-green-200",
          )}
        >
          {badgeText}
        </div>
      )}

      <div className="flex justify-between items-start mb-1">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-xs font-bold uppercase tracking-wider transition-colors",
              isSelected
                ? "text-zinc-900"
                : "text-zinc-400 group-hover:text-zinc-500",
            )}
          >
            {displayLabel}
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
          <span className="text-[12px] text-zinc-500 font-semibold">
            {packageLabel}
          </span>
        </div>
        {isSelected && showInput && (
          inputLabel === "Hours" ? (
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <div className="flex items-center gap-1 bg-zinc-100 rounded-lg px-2.5 py-1 text-zinc-900 border border-zinc-200">
                <span className="text-sm font-black leading-none">{quantity}</span>
                <span className="text-[10px] text-zinc-500 font-bold uppercase leading-none pl-0.5">
                  {isMultiDay ? "Total Hours" : "Hours"}
                </span>
              </div>
              {isMultiDay && hoursPerDay > 0 && (
                <div className="text-[9px] font-black text-black uppercase tracking-wider border border-black rounded-full px-2 py-0.5 bg-white whitespace-nowrap">
                  {formattedHoursPerDay} Hrs Per Day
                </div>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "flex items-center gap-1 bg-zinc-100 rounded-md px-2 py-1",
                (id === "movie_pkg" ||
                  id === "movie_package" ||
                  id === "complete_movie_package" ||
                  id === "movie_package_with_diesel" ||
                  id === "movie_package_without_diesel" ||
                  id === "full-schedule") &&
                  "hidden",
              )}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
            >
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => {
                  const parsed = parseInt(e.target.value, 10);
                  setQuantity(Number.isNaN(parsed) || parsed < 1 ? 1 : parsed);
                }}
                onClick={(e) => e.stopPropagation()}
                onFocus={(e) => e.stopPropagation()}
                className="h-5 w-10 text-center text-lg font-bold p-0 border-none bg-transparent focus-visible:ring-0 text-zinc-900 leading-none !shadow-none"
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
