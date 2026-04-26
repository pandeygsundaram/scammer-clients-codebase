"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import RentalDetailOverlay, { type RentalItem } from "./RentalDetailOverlay";

const CATEGORIES = [
  "All",
  "Studios",
  "Equipments",
  "Production Vehicle",
  "Locations",
  "Props",
  "Costume",
];

const MOCK_RENTALS: RentalItem[] = [
  {
    id: "1",
    name: "Makuta VFX",
    category: "Studios",
    location: "Hyderabad, Telangana",
    experience: "15 Ranked",
    rating: 4.8,
    pricePerDay: 15000,
    description: "Premier VFX studio with state-of-the-art equipment and experienced team.",
  },
  {
    id: "2",
    name: "AM Studios",
    category: "Studios",
    location: "Bangalore, Karnataka",
    rating: 4.6,
    pricePerDay: 40000,
    description:
      "Full-service production studio with multiple shooting floors, post-production suites, and dubbing rooms.",
  },
  {
    id: "3",
    name: "ARRI Alexa Mini LF",
    category: "Equipments",
    location: "Mumbai, Maharashtra",
    rating: 4.9,
    pricePerDay: 45000,
    description: "Cinema-grade camera system with complete lens kit and accessories.",
  },
  {
    id: "4",
    name: "Sony FX9",
    category: "Equipments",
    location: "Chennai, Tamil Nadu",
    rating: 4.5,
    pricePerDay: 12500,
    description: "Full-frame professional cinema camera with high-speed shooting capability.",
  },
  {
    id: "5",
    name: "Hero Apartment – Lobby",
    category: "Locations",
    location: "Mumbai, Maharashtra",
    rating: 4.3,
    pricePerDay: 25000,
    description: "Premium residential complex lobby suitable for contemporary film settings.",
  },
  {
    id: "6",
    name: "Production Truck – 36ft",
    category: "Production Vehicle",
    location: "Delhi, NCR",
    rating: 4.2,
    pricePerDay: 8000,
    description: "Large production truck with all amenities for on-location shoots.",
  },
];

export default function RentalPanel() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedItem, setSelectedItem] = useState<RentalItem | null>(null);

  const filtered = MOCK_RENTALS.filter((item) => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] p-4">
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Recommended for You</h2>
          <p className="text-xs text-gray-400 mb-4">
            Discover top-rated studios, equipment, settings &amp; demand across India
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search all categories..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 px-6 py-3 border-b border-gray-100 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                activeCategory === cat
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <p className="text-xs text-gray-400">
              {filtered.length} listings available
            </p>
            <button className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50 transition cursor-pointer">
              Search all categories
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition"
              >
                <div className="h-32 bg-gradient-to-br from-gray-200 to-gray-300 relative">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-blue-200 flex items-center justify-center">
                      <span className="text-3xl font-bold text-white/40">{item.name.charAt(0)}</span>
                    </div>
                  )}
                  {item.experience && (
                    <span className="absolute top-2 left-2 text-[10px] bg-white/90 text-gray-700 px-1.5 py-0.5 rounded font-medium">
                      {item.experience}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5 truncate">
                    {item.category} · 📍 {item.location}
                  </p>
                  <p className="text-sm font-bold text-gray-900 mt-1.5">
                    ₹{item.pricePerDay.toLocaleString("en-IN")}
                    <span className="text-xs font-normal text-gray-400"> /day</span>
                  </p>
                  <div className="flex gap-2 mt-2">
                    <button className="flex-1 text-xs border border-gray-200 py-1.5 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-700">
                      Add Budget
                    </button>
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="flex-1 text-xs bg-blue-500 hover:bg-blue-600 text-white py-1.5 rounded-lg transition cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedItem && (
        <RentalDetailOverlay
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
