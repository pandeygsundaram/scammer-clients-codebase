"use client";

type Props = {
  name?: string;
  date?: string | Date;
};

export default function DashboardCards({
  name = "Sam",
  date = new Date(),
}: Props) {
  let d: Date;
  if (typeof date === "string") {
    const parsed = new Date(date);
    d = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  } else {
    d = date ?? new Date();
  }

  const hour = d.getHours();
  const emoji =
    hour >= 5 && hour < 12
      ? "☀️"
      : hour >= 12 && hour < 18
        ? "🌤️"
        : hour >= 18 && hour < 22
          ? "🌇"
          : "🌙";

  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const formatted = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-xl shadow p-6 text-center m-4">
      <h2 className="text-lg font-semibold">{formatted}</h2>
      <p className="text-gray-600 mt-1">
        <span className="mr-2" aria-hidden>
          {emoji}
        </span>
        <span className="text-gray-700 font-medium">
          {greeting}, {name}
        </span>
      </p>
    </div>
  );
}
