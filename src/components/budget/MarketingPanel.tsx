"use client";

import { useState } from "react";
import { Search, Plus } from "lucide-react";
import MarketingDetailOverlay, { type MarketingItem } from "./MarketingDetailOverlay";

const CATEGORIES = [
  "All",
  "Newspaper",
  "OTT",
  "Social Media",
  "Outdoor",
  "Radio",
  "Cinema",
  "Digital",
  "TV",
  "Influencer",
  "PR",
];

const MOCK_ITEMS: MarketingItem[] = [
  {
    id: "1",
    name: "The Daily Tribune",
    description:
      "Leading national daily with advertising access across mega metros. Premium positioning for brand visibility with verified circulation and ABC certified ideas for corporate announcements, product launches, and mass-market campaigns.",
    category: "Newspaper",
    imageUrl: "",
    basePrice: 245000,
  },
  {
    id: "2",
    name: "Regional Times",
    description: "Reaching regional audiences across 5 states with strong local readership.",
    category: "Newspaper",
    imageUrl: "",
    basePrice: 85000,
  },
  {
    id: "3",
    name: "Metro Mirror",
    description: "Premium metro daily targeting urban professionals and decision makers.",
    category: "Newspaper",
    imageUrl: "",
    basePrice: 145000,
  },
  {
    id: "4",
    name: "Business Herald",
    description: "Top business newspaper with C-suite readership across major cities.",
    category: "Newspaper",
    imageUrl: "",
    basePrice: 180000,
  },
  {
    id: "5",
    name: "Youth Express",
    description: "Youth-focused daily with strong digital integration and campus reach.",
    category: "Newspaper",
    imageUrl: "",
    basePrice: 65000,
  },
  {
    id: "6",
    name: "Prime OTT Bundle",
    description: "Advertising bundle across major OTT platforms with 50M+ subscribers.",
    category: "OTT",
    imageUrl: "",
    basePrice: 450000,
  },
];

export default function MarketingPanel() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("Newspaper");
  const [selectedItem, setSelectedItem] = useState<MarketingItem | null>(null);
  const [filters, setFilters] = useState({ location: "", language: "", format: "" });

  const filtered = MOCK_ITEMS.filter((item) => {
    const matchCat = activeCategory === "All" || item.category === activeCategory;
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] p-4">
      <div className="bg-white rounded-xl border border-gray-100 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {activeCategory === "All" ? "All Marketing Channels" : `${activeCategory} Advertising`}
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Select marketing placements across major publications in India
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${activeCategory.toLowerCase()} placements...`}
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
            {["Location", "Language", "Format"].map((f) => (
              <button
                key={f}
                className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer"
              >
                {f}
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            ))}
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

        {/* Premium placement callout */}
        <div className="px-6 py-3 bg-orange-50 border-b border-orange-100 flex items-center gap-2">
          <span className="text-orange-500">⭐</span>
          <p className="text-xs text-orange-700 font-medium">Premium Placements Available</p>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-md transition"
              >
                <div className="h-32 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                  <span className="text-3xl font-bold text-gray-300">{item.name.charAt(0)}</span>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm text-gray-900 mb-1">{item.name}</p>
                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-2 mb-2">
                    {item.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">
                      ₹{item.basePrice.toLocaleString("en-IN")}
                    </span>
                    <div className="flex gap-1">
                      <button className="text-xs border border-gray-200 px-2 py-1 rounded-lg hover:bg-gray-50 transition cursor-pointer text-gray-600">
                        Add Budget
                      </button>
                      <button
                        onClick={() => setSelectedItem(item)}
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
        </div>
      </div>

      {selectedItem && (
        <MarketingDetailOverlay
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
