import { cn } from "@/lib/utils";
import { Star } from "lucide-react";
import { useState } from "react";

export function RatingStars({
  rating,
  onRate,
}: {
  rating: number;
  onRate: (r: number) => void;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          onClick={(e) => {
            e.stopPropagation();
            onRate(i);
          }}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            className={cn(
              "h-4 w-4 transition-colors",
              (hover || rating) >= i
                ? "text-amber-400 fill-amber-400"
                : "text-gray-300",
            )}
          />
        </button>
      ))}
    </div>
  );
}
