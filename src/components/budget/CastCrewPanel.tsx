"use client";

import { useState, useEffect } from "react";
import { Search, Grid, List, Plus, SlidersHorizontal } from "lucide-react";
import CastCrewProfileOverlay, { type CastCrewProfile } from "./CastCrewProfileOverlay";
import { useBudgetStore } from "@/store/useBudgetStore";
import type { CastCrewMember } from "./budgetTypes";
import toast from "react-hot-toast";

const DEPARTMENTS = [
  "All",
  "Cast (Actor)",
  "Direction Department",
  "Camera Department",
  "Writer Department",
  "Stunt or Fighter Dept",
];

export default function CastCrewPanel() {
  const { castCrew, fetchCastCrew, addCastCrewToBudget, lists, activeListId } = useBudgetStore();
  const activeListName = lists.find((l) => l.id === activeListId)?.name ?? "budget";
  const [search, setSearch] = useState("");
  const [activeDept, setActiveDept] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedProfile, setSelectedProfile] = useState<CastCrewProfile | null>(null);

  function toOverlayProfile(m: CastCrewMember): CastCrewProfile {
    return {
      id: m.id,
      userId: m.userId,
      name: m.name,
      type: m.type,
      department: m.department,
      role: m.role,
      location: m.location,
      pincode: m.pincode,
      about: m.about,
      imageUrl: m.imageUrl,
      contactPerson: m.contactPerson,
      ethnicity: m.ethnicity,
      playingAgeMin: m.playingAgeMin,
      playingAgeMax: m.playingAgeMax,
      experienceLevel: m.experienceLevel,
      totalExperience: m.totalExperience,
      actingLevel: m.actingLevel,
      languageSkills: m.languageSkills,
      specialSkills: m.specialSkills,
      billRates: m.billRates,
    };
  }

  useEffect(() => {
    fetchCastCrew();
  }, []);

  const filtered = castCrew.filter((t) => {
    const matchDept = activeDept === "All" || t.department === activeDept || t.type === activeDept.split(" ")[0];
    const matchSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase()) ||
      t.role.toLowerCase().includes(search.toLowerCase()) ||
      t.location.toLowerCase().includes(search.toLowerCase());
    return matchDept && matchSearch;
  });

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] p-4">
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Talent Database</h2>
              <p className="text-xs text-gray-400 mt-0.5">Browse and manage all cast and crew profiles</p>
            </div>
            <button className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer">
              <Plus className="w-4 h-4" />
              Add New Talent
            </button>
          </div>

          {/* Search + filters row */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, city, location..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
            <button className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer">
              All Types
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <button className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer">
              Active Chats
            </button>
            <div className="flex items-center gap-1 border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 transition cursor-pointer ${
                  viewMode === "grid" ? "bg-blue-50 text-blue-500" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 transition cursor-pointer ${
                  viewMode === "list" ? "bg-blue-50 text-blue-500" : "text-gray-500 hover:bg-gray-50"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Department tabs */}
          <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept}
                onClick={() => setActiveDept(dept)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                  activeDept === dept
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-0 border-b border-gray-100">
          {[
            { label: "CURRENT RESULTS", value: filtered.length, sub: `100% of ${castCrew.length} total`, icon: "📊", color: "text-gray-700" },
            { label: "PREMIUM TALENT", value: 0, sub: "4+ Star · Highly rated", icon: "⭐", color: "text-yellow-500" },
            { label: "ACTIVE CHATS", value: 0, sub: "Click to filter view", icon: "💬", color: "text-green-500" },
            { label: "AVAILABLE", value: filtered.length, sub: "Not Contacted · Ready to reach", icon: "✅", color: "text-blue-500" },
          ].map(({ label, value, sub, icon, color }) => (
            <div key={label} className="px-6 py-4 border-r border-gray-100 last:border-0">
              <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{label}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((talent) => (
              <div
                key={talent.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition group"
              >
                {/* Image area */}
                <div className="relative h-40 bg-gradient-to-br from-gray-200 to-gray-300">
                  {talent.imageUrl ? (
                    <img
                      src={talent.imageUrl}
                      alt={talent.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                      <span className="text-4xl font-bold text-gray-300">
                        {talent.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <span
                    className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      talent.type === "Cast"
                        ? "bg-blue-500 text-white"
                        : "bg-orange-500 text-white"
                    }`}
                  >
                    {talent.type}
                  </span>
                </div>

                <div className="p-3">
                  <p className="font-semibold text-sm text-gray-900">{talent.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {talent.role || talent.department || "—"}
                  </p>
                  <p className="text-xs text-gray-400 truncate">
                    {talent.location ? `📍 ${talent.location}${talent.pincode ? `, ${talent.pincode}` : ""}` : "Location N/A"}
                  </p>
                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => setSelectedProfile(toOverlayProfile(talent))}
                      className="flex-1 border border-gray-200 text-xs font-medium py-1.5 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-700"
                    >
                      Add Budget
                    </button>
                    <button
                      onClick={() => setSelectedProfile(toOverlayProfile(talent))}
                      className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold py-1.5 rounded-lg transition cursor-pointer"
                    >
                      View Profile
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedProfile && (
        <CastCrewProfileOverlay
          profile={selectedProfile}
          onClose={() => setSelectedProfile(null)}
          onAddToBudget={async (profile, billRateId) => {
            const ok = await addCastCrewToBudget(profile.userId, billRateId);
            if (ok) {
              toast.success(`${profile.name} added to ${activeListName}`);
              setSelectedProfile(null);
            } else {
              toast.error(`Failed to add ${profile.name} to budget`);
            }
          }}
        />
      )}
    </div>
  );
}
