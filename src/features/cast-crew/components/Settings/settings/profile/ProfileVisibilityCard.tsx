"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Profile Visibility — three privacy/discoverability toggles shown in
 * the right column of the Cast & Crew profile settings.
 *
 * NOTE: The backend's /accounts/user-account/ does not currently expose
 * dedicated fields for these flags (closest existing fields are
 * `willing_relocate`, `willing_travel`, `availability` — none match
 * 1-to-1). For now we hold them in local state and visualise the design;
 * once BE adds the boolean columns we'll plumb them through
 * mapBackendToForm + the cast/crew transformers and remove the
 * defaultValues fallback below.
 */
interface ProfileVisibilityCardProps {
  /** Optional initial values when wired up to BE later. */
  defaultValues?: Partial<VisibilityFlags>;
  /** Optional callback so future BE integration can persist on toggle. */
  onChange?: (next: VisibilityFlags) => void;
  /** Switches the three toggle labels between cast and crew copy. The
   *  underlying flag keys are the same — only the user-facing wording
   *  changes (cast: "casting directors / auditions / representation",
   *  crew: "producers / new projects / freelance work"). */
  userType?: "cast" | "crew";
}

export interface VisibilityFlags {
  visible_to_directors: boolean;
  available_for_auditions: boolean;
  open_to_representation: boolean;
}

const DEFAULTS: VisibilityFlags = {
  visible_to_directors: true,
  available_for_auditions: true,
  open_to_representation: false,
};

const CAST_OPTIONS: { key: keyof VisibilityFlags; label: string }[] = [
  { key: "visible_to_directors", label: "Visible to casting directors" },
  { key: "available_for_auditions", label: "Available for auditions" },
  { key: "open_to_representation", label: "Open to representation" },
];

const CREW_OPTIONS: { key: keyof VisibilityFlags; label: string }[] = [
  { key: "visible_to_directors", label: "Visible to producers" },
  { key: "available_for_auditions", label: "Available for new projects" },
  { key: "open_to_representation", label: "Open to freelance work" },
];

export default function ProfileVisibilityCard({
  defaultValues,
  onChange,
  userType = "cast",
}: ProfileVisibilityCardProps) {
  const [flags, setFlags] = useState<VisibilityFlags>({
    ...DEFAULTS,
    ...defaultValues,
  });

  const OPTIONS = userType === "crew" ? CREW_OPTIONS : CAST_OPTIONS;

  const toggle = (key: keyof VisibilityFlags) => {
    const next = { ...flags, [key]: !flags[key] };
    setFlags(next);
    onChange?.(next);
  };

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-4">
        <h3 className="text-base font-bold text-zinc-900 tracking-tight">
          Profile Visibility
        </h3>

        <ul className="space-y-3">
          {OPTIONS.map((opt) => {
            const checked = flags[opt.key];
            return (
              <li key={opt.key}>
                <button
                  type="button"
                  onClick={() => toggle(opt.key)}
                  className="w-full flex items-center gap-3 text-left group"
                >
                  <span
                    className={cn(
                      "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                      checked
                        ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
                        : "bg-white border-zinc-300 group-hover:border-zinc-400",
                    )}
                  >
                    {checked && (
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    )}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      checked ? "text-zinc-900" : "text-zinc-600",
                    )}
                  >
                    {opt.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}
