"use client";

export function SectionLabel({
  icon: Icon,
  label,
  number,
}: {
  icon: React.ElementType;
  label: string;
  number: number;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="text-zinc-900 text-[12px]" style={{ fontWeight: 700 }}>
        {number}.
      </div>
      <span
        className="text-[12px] text-zinc-800 uppercase tracking-wider"
        style={{ fontWeight: 600 }}
      >
        {label}
      </span>
    </div>
  );
}
