"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import MarketingDetailOverlay, { type MarketingItem } from "./MarketingDetailOverlay";
import { useBudgetStore } from "@/store/useBudgetStore";

const ALL = "All";

export default function MarketingPanel() {
  const { seoItems, fetchSeoItems, loading, addSeoToBudget, activeListId } = useBudgetStore();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [selectedItem, setSelectedItem] = useState<MarketingItem | null>(null);

  useEffect(() => { fetchSeoItems(); }, []);

  const categories = [ALL, ...Array.from(new Set(seoItems.map((s) => s.platform))).filter(Boolean)];

  const filtered = seoItems.filter((item) => {
    const matchCat = activeCategory === ALL || item.platform === activeCategory;
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.platform.toLowerCase().includes(search.toLowerCase()) ||
      item.basePackageName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  function toOverlayItem(s: typeof seoItems[0]): MarketingItem {
    return {
      id: s.id,
      name: s.name,
      description: s.basePackageName,
      category: s.platform,
      imageUrl: s.imageUrl,
      basePrice: s.basePackagePrice,
    };
  }

  async function handleAddToList(item: MarketingItem) {
    if (!activeListId) { alert("Please select a budget list first."); return; }
    await addSeoToBudget(item.id);
    setSelectedItem(null);
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] p-4">
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {activeCategory === ALL ? "All Marketing Channels" : `${activeCategory} Advertising`}
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Select marketing placements across major publications in India
          </p>
          <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${activeCategory.toLowerCase()} placements...`}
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

        {/* Premium callout */}
        <div className="px-6 py-3 bg-orange-50 border-b border-orange-100 flex items-center gap-2">
          <span className="text-orange-500">⭐</span>
          <p className="text-xs text-orange-700 font-medium">Premium Placements Available</p>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading && seoItems.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">Loading...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <p className="text-sm text-gray-400">No marketing items found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition"
                >
                  <div className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl font-bold text-gray-300">{item.name.charAt(0)}</span>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm text-gray-900 mb-0.5">{item.name}</p>
                    {item.platform && (
                      <p className="text-xs text-blue-500 font-medium mb-1">{item.platform}</p>
                    )}
                    <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-2">
                      {item.basePackageName}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-gray-900">
                        ₹{item.basePackagePrice.toLocaleString("en-IN")}
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setSelectedItem(toOverlayItem(item))}
                          className="text-xs border border-gray-200 px-2 py-1 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-600"
                        >
                          Add Budget
                        </button>
                        <button
                          onClick={() => setSelectedItem(toOverlayItem(item))}
                          className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded-lg transition cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {selectedItem && (
        <MarketingDetailOverlay
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onAddToList={handleAddToList}
        />
      )}
    </div>
  );
}
