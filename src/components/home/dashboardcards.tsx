import React, { useState, useEffect } from "react";

type Props = {
  name?: string;
  date?: string | Date;
};

export default function DashboardCards({
  name = "Sam",
  date,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  useEffect(() => {
    setMounted(true);
    setCurrentDate(date ? (typeof date === "string" ? new Date(date) : date) : new Date());
  }, [date]);

  if (!mounted || !currentDate) {
    return (
      <div className="bg-white rounded-xl shadow p-6 text-center m-4 min-h-[100px] flex items-center justify-center">
        <div className="animate-pulse bg-gray-100 h-6 w-32 rounded"></div>
      </div>
    );
  }

  const d = currentDate;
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

  const formatted = d.toLocaleDateString("en-IN", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-xl shadow p-6 text-center m-4">
      <h2 className="text-lg font-semibold" suppressHydrationWarning>{formatted}</h2>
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
