"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Finding #143: cap on individual tag length. Matches typical BE
// column width; callers can override via prop if they know better.
const DEFAULT_MAX_TAG_LENGTH = 50;

interface CustomTagInputProps {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  /** Outer container className. */
  className?: string;
  /** Container-only override so callers can drop the baked bg / max-w. */
  containerClassName?: string;
  /** Per-tag character cap. Defaults to 50. */
  maxTagLength?: number;
  /** Render the built-in tag list under the input. Defaults to false
   *  so existing callers that render their own tag chip strip above
   *  the input keep working. New callers should set this to true and
   *  drop their own tag rendering. */
  showTags?: boolean;
}

/**
 * Adds items to an existing tag list. Enforces case-insensitive,
 * whitespace-trimmed uniqueness and caps individual tag length.
 * Structural width / background classes are supplied by the caller
 * via containerClassName; see finding #144 for context.
 *
 * When showTags is set, the input also renders the current values
 * with a remove control (finding #145). Existing callers still
 * render their own tag strip above the input, so this stays off by
 * default to avoid a duplicate list.
 */
export function CustomTagInput({
  values,
  onChange,
  placeholder = "Add other...",
  className = "",
  containerClassName,
  maxTagLength = DEFAULT_MAX_TAG_LENGTH,
  showTags = false,
}: CustomTagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const commitValue = () => {
    // Finding #142: normalise before comparing so "Hindi", "hindi",
    // and " Hindi " all resolve to the same tag. Give the user a
    // visible reason when nothing happens on Enter.
    const raw = inputValue.trim();
    if (!raw) return;
    if (raw.length > maxTagLength) {
      setError(`Tag must be ${maxTagLength} characters or fewer.`);
      return;
    }
    const lower = raw.toLowerCase();
    const dupe = values.some((v) => v.trim().toLowerCase() === lower);
    if (dupe) {
      setError(`"${raw}" is already added.`);
      return;
    }
    onChange([...values, raw]);
    setInputValue("");
    setError(null);
  };

  const removeAt = (index: number) => {
    const next = values.slice();
    next.splice(index, 1);
    onChange(next);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Finding #143: keep the input value bounded up-front so a paste
    // of a large blob is truncated at the tag limit instead of
    // silently rejected on commit.
    const raw = e.target.value.slice(0, maxTagLength);
    setInputValue(raw);
    if (error) setError(null);
  };

  return (
    <div className={cn("space-y-2", className)}>
      {/* Finding #144: bake only the layout shape here. bg / max-w
          are driven by containerClassName so callers can compose. */}
      <div
        className={cn(
          "flex gap-2 items-center p-4 rounded-lg w-full",
          containerClassName ?? "bg-slate-50 max-w-md",
        )}
      >
        <div className="relative flex-1">
          <Plus
            className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none"
            aria-hidden
          />
          <input
            value={inputValue}
            onChange={handleInputChange}
            placeholder={placeholder}
            maxLength={maxTagLength}
            aria-invalid={!!error}
            aria-describedby={error ? "custom-tag-input-error" : undefined}
            className="pl-8 rounded-lg h-9 w-full text-xs border border-slate-200 text-slate-700 placeholder:text-slate-400 focus:bg-white transition-colors bg-white px-3"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitValue();
              }
            }}
          />
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            commitValue();
          }}
          className="h-9 px-4 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
        >
          Add
        </button>
      </div>

      {error && (
        <p id="custom-tag-input-error" className="text-[11px] text-red-600 px-1">
          {error}
        </p>
      )}

      {/* Finding #145: render the existing tags with a remove control
          so every caller doesn't reimplement listing / removal. */}
      {showTags && values.length > 0 && (
        <ul className="flex flex-wrap gap-1.5 pt-1">
          {values.map((tag, index) => (
            <li
              key={`${tag}-${index}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-800 text-[11px] font-semibold"
            >
              <span>{tag}</span>
              <button
                type="button"
                onClick={() => removeAt(index)}
                aria-label={`Remove ${tag}`}
                className="rounded-full p-0.5 hover:bg-blue-100 transition-colors"
              >
                <X className="w-3 h-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
