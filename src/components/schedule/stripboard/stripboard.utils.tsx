"use client";

export const COMBO_TAG_COLORS: Record<string, string> = {
  "EXT / DAY": "bg-[#FEF3C7] text-[#92400E]",
  "INT / DAY": "bg-[#F3F4F6] text-[#4B5563]",
  "EXT / NIGHT": "bg-[#DBEAFE] text-[#1E40AF]",
  "INT / NIGHT": "bg-[#D1FAE5] text-[#065F46]",
};

export const COMBO_ACCENT_COLORS: Record<string, string> = {
  "EXT / DAY": "#EAB308",
  "INT / DAY": "#9CA3AF",
  "EXT / NIGHT": "#3B82F6",
  "INT / NIGHT": "#10B981",
};

export function getComboTag(label: string): string | null {
  const isInt = /\bINT\b/i.test(label);
  const isExt = /\bEXT\b/i.test(label);
  const isNight = /\bNIGHT\b/i.test(label);
  const isDay = /\bDAY\b/i.test(label);
  const isDawn = /\bDAWN\b/i.test(label);
  const isDusk = /\bDUSK\b/i.test(label);
  const loc = isInt ? "INT" : isExt ? "EXT" : null;
  const time = isNight ? "NIGHT" : isDawn ? "DAWN" : isDusk ? "DUSK" : isDay ? "DAY" : null;
  if (loc && time) return `${loc} / ${time}`;
  return null;
}

export function parseSceneLabel(label: string): { locationLine: string; setting: string | null } {
  const match = label.match(
    /^(INT|EXT)[./\s-]+(.+?)(?:\s*[-–]\s*(DAY|NIGHT|DUSK|DAWN|CONTINUOUS|LATER|MORNING|EVENING))?$/i
  );
  if (match) {
    const intExt = match[1].toUpperCase();
    const location = match[2].trim();
    const dayNight = match[3]?.toUpperCase() ?? null;
    return {
      locationLine: `${location} - ${intExt}`,
      setting: dayNight ? `${intExt} • ${dayNight}` : null,
    };
  }
  return { locationLine: label, setting: null };
}

export const TAB_FILTERS = ["ALL", "PENDING", "SHOT"] as const;
export type TabFilter = (typeof TAB_FILTERS)[number];

export function FilmStripIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="3" width="20" height="18" rx="3" fill="#6366F1" stroke="#6366F1" strokeWidth="1.5" />
      <path d="M8 3v18M16 3v18" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="5" cy="7" r="1.2" fill="white" />
      <circle cx="5" cy="12" r="1.2" fill="white" />
      <circle cx="5" cy="17" r="1.2" fill="white" />
      <circle cx="19" cy="7" r="1.2" fill="white" />
      <circle cx="19" cy="12" r="1.2" fill="white" />
      <circle cx="19" cy="17" r="1.2" fill="white" />
    </svg>
  );
}

export function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

export function LocationTagIcon({
  className,
  leftAccentClassName = "border-l-gray-400",
}: {
  className?: string;
  leftAccentClassName?: string;
}) {
  return (
    <div
      className={`w-2.5 h-2.5 bg-white border border-gray-200 border-l-[3px] ${leftAccentClassName} ${className ?? ""}`}
      aria-hidden="true"
    />
  );
}
