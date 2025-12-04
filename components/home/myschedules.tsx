"use client";

export default function MySchedules() {
  const schedules = [
    { time: "09:00 AM", title: "Casting Call - Project Aurora", location: "Studio 5A" },
    { time: "11:30 AM", title: "Script Reading - Urban Nights", location: "Conference Room" },
    { time: "02:00 PM", title: "Audition Review - Rising Stars", location: "Hall B" },
    { time: "04:30 PM", title: "Team Meeting - Post Production", location: "Room 203" },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <span role="img" aria-label="schedule">📅</span> My Schedules
        </h2>
        <button className="text-sm text-blue-600 hover:underline">
          View All
        </button>
      </div>

      <div className="space-y-3 overflow-y-auto">
        {schedules.map((item, idx) => (
          <div
            key={idx}
            className="p-3 border border-gray-100 rounded-lg hover:bg-blue-50 transition"
          >
            <div className="text-sm text-gray-600 font-medium">{item.time}</div>
            <div className="text-gray-800 font-semibold text-sm">{item.title}</div>
            <div className="text-xs text-gray-500">{item.location}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
