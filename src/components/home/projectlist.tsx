"use client";
export default function RecentProjectList() {
  const list = [
    { name: "Byewind", status: "In Progress", color: "bg-blue-100 text-blue-600" },
    { name: "Natali Craig", status: "Complete", color: "bg-green-100 text-green-600" },
    { name: "Drew Cano", status: "Pending", color: "bg-yellow-100 text-yellow-600" },
    { name: "Orlando Diggs", status: "Approved", color: "bg-emerald-100 text-emerald-600" },
    { name: "Andi Lane", status: "In Progress", color: "bg-blue-100 text-blue-600" },
  ];

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm">
      <h3 className="text-base font-semibold mb-3">Recent Project List</h3>
      <input
        placeholder="Search projects"
        className="w-full bg-gray-100 rounded-lg px-3 py-2 mb-4 text-sm outline-none"
        suppressHydrationWarning
      />
      <ul className="space-y-2">
        {list.map((item) => (
          <li key={item.name} className="flex justify-between items-center p-2 rounded-lg hover:bg-gray-50">
            <div className="flex items-center gap-2">
              <img
                src={`https://i.pravatar.cc/24?u=${item.name}`}
                className="h-6 w-6 rounded-full"
                alt={item.name}
                suppressHydrationWarning
              />
              <span>{item.name}</span>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${item.color}`}>
              {item.status}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
