"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import RentalDetailOverlay, { type RentalItem } from "./RentalDetailOverlay";
import { useBudgetStore } from "@/store/useBudgetStore";

const ALL_CATEGORIES = "All";

export default function RentalPanel() {
  const { rentals, fetchRentals, loading, addRentalToBudget, activeListId } = useBudgetStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORIES);
  const [selectedItem, setSelectedItem] = useState<RentalItem | null>(null);

  useEffect(() => { fetchRentals(); }, []);

  const categories = [ALL_CATEGORIES, ...Array.from(new Set(rentals.map((r) => r.category))).filter(Boolean)];

  const filtered = rentals.filter((item) => {
    const matchCat = activeCategory === ALL_CATEGORIES || item.category === activeCategory;
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.city.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  function toOverlayItem(r: typeof rentals[0]): RentalItem {
    return {
      id: r.id,
      name: r.name,
      category: r.category,
      location: r.city,
      pricePerDay: r.minRate ?? 0,
      imageUrl: r.imageUrl,
      description: r.description,
    };
  }

  async function handleAddToList(item: RentalItem) {
    if (!activeListId) { alert("Please select a budget list first."); return; }
    await addRentalToBudget(item.id);
    setSelectedItem(null);
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] p-4">
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-1">Recommended for You</h2>
          <p className="text-xs text-gray-400 mb-4">
            Discover top-rated studios, equipment, settings &amp; demand across India
          </p>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search all categories..."
              className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-1 px-6 py-3 border-b border-gray-100 overflow-x-auto">
          {categories.map((cat) => (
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
          <p className="text-xs text-gray-400 mb-4">{filtered.length} listings available</p>

          {loading && rentals.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">Loading...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition"
                >
                  <div className="h-32 relative">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-100 to-blue-200 flex items-center justify-center">
                        <span className="text-3xl font-bold text-white/40">{item.name.charAt(0)}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">
                      {item.category}{item.city ? ` · 📍 ${item.city}` : ""}
                    </p>
                    {item.minRate != null && (
                      <p className="text-sm font-bold text-gray-900 mt-1.5">
                        ₹{item.minRate.toLocaleString("en-IN")}
                        <span className="text-xs font-normal text-gray-400"> /day</span>
                      </p>
                    )}
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => setSelectedItem(toOverlayItem(item))}
                        className="flex-1 text-xs border border-gray-200 py-1.5 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-700"
                      >
                        Add Budget
                      </button>
                      <button
                        onClick={() => setSelectedItem(toOverlayItem(item))}
                        className="flex-1 text-xs bg-blue-500 hover:bg-blue-600 text-white py-1.5 rounded-lg transition cursor-pointer"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedItem && (
        <RentalDetailOverlay
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToList={handleAddToList}
        />
      )}
    </div>
  );
}
