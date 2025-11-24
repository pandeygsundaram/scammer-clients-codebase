"use client";
import { IoStarOutline } from "react-icons/io5";

export default function RecentActivity() {
  const activities = Array(8).fill({
    user: "Sam",
    action: "Approved project: Movie X Overview",
    time: "2 hrs ago",
  });

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm">
      <h3 className="text-base font-semibold mb-4">Recent Activity</h3>
      <ul className="space-y-3">
        {activities.map((act, i) => (
          <li
            key={i}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <img
                src={`https://i.pravatar.cc/28?u=${i}`}
                className="h-7 w-7 rounded-full"
                alt="user"
              />
              <div>
                <p className="text-sm font-medium">{act.user}</p>
                <p className="text-xs text-gray-500">{act.action}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">{act.time}</span>
              <IoStarOutline className="text-gray-400 text-lg" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
