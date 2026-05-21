import { cn } from "@/lib/utils";
import { inventoryCategories } from "../../config";
import { Dispatch, SetStateAction } from "react";
import { CircleCheck, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { InventoryType } from "../../types";

type Section1Props = {
  selectedCategory: InventoryType | null;
  setSelectedCategory: (cat: InventoryType | null) => void;
  selectedItemIds: string[];
  setSelectedItemIds: Dispatch<SetStateAction<string[]>>;
  itemSearch: string;
  setItemSearch: (search: string) => void;
  filteredItems: {
    id: string;
    type: string;
    name: string;
    location: string;
    rate: string;
  }[];
  selectedItems: {
    id: string;
    type: string;
    name: string;
    location: string;
    rate: string;
  }[];
};

export const Section1 = ({
  selectedCategory,
  setSelectedCategory,
  selectedItemIds,
  setSelectedItemIds,
  itemSearch,
  setItemSearch,
  filteredItems,
  selectedItems,
}: Section1Props) => {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>
          1.
        </div>
        <span
          className="text-[14px] text-zinc-800 uppercase tracking-wider"
          style={{ fontWeight: 600 }}
        >
          Inventory
        </span>
      </div>

      {/* Category grid */}
      <p className="text-[12px] text-zinc-500 mb-2">Select category</p>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {inventoryCategories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCategory === cat.type;
          return (
            <button
              key={cat.type}
              onClick={() => {
                setSelectedCategory(cat.type);
                setSelectedItemIds([]);
                setItemSearch("");
              }}
              className={cn(
                "flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all text-left",
                isSelected
                  ? "border-[#007FFF] bg-blue-50/50 shadow-sm shadow-blue-100"
                  : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50",
              )}
            >
              <div
                className={cn(
                  "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-all",
                  isSelected
                    ? "bg-[#007FFF] text-white"
                    : `${cat.bg} ${cat.color}`,
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p
                  className={cn(
                    "truncate text-[14px]",
                    isSelected ? "text-[#007FFF]" : "text-zinc-900",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {cat.type}
                </p>
                <p className="text-[10px] text-zinc-400 truncate">
                  {cat.description.split(",")[0]}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Item selection (shows when category picked) */}
      {selectedCategory && (
        <div className="space-y-2 mt-2">
          <div className="flex items-center justify-between">
            <p className="text-[12px] text-zinc-500">
              Select {selectedCategory.toLowerCase()}s{" "}
              <span className="text-[#007FFF]" style={{ fontWeight: 500 }}>
                — pick as many as needed
              </span>
            </p>
            {selectedItemIds.length > 0 && (
              <button
                onClick={() => setSelectedItemIds([])}
                className="text-[10px] text-zinc-400 hover:text-red-500 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          {/* Selected item chips */}
          {selectedItemIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedItems.map((si) => {
                const sConf = inventoryCategories.find(
                  (c) => c.type === si.type,
                )!;
                const SIcon = sConf.icon;
                return (
                  <div
                    key={si.id}
                    className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg border border-[#007FFF]/30 bg-blue-50/60 max-w-[180px]"
                  >
                    <div
                      className={cn(
                        "h-5 w-5 rounded-md flex items-center justify-center shrink-0",
                        sConf.bg,
                        sConf.color,
                      )}
                    >
                      <SIcon className="h-3 w-3" />
                    </div>
                    <span
                      className="text-[10px] text-zinc-800 truncate"
                      style={{ fontWeight: 600 }}
                    >
                      {si.name}
                    </span>
                    <span
                      className="text-[10px] text-[#007FFF] shrink-0"
                      style={{ fontWeight: 600 }}
                    >
                      {si.rate}
                    </span>
                    <button
                      onClick={() =>
                        setSelectedItemIds((prev) =>
                          prev.filter((id) => id !== si.id),
                        )
                      }
                      className="h-4 w-4 rounded-full flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              placeholder={`Search ${selectedCategory.toLowerCase()}s...`}
              className="h-9 pl-8 text-[14px] rounded-lg border-zinc-200"
              value={itemSearch}
              onChange={(e) => setItemSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[160px] overflow-y-auto space-y-0.5 border border-zinc-200 rounded-xl p-1.5">
            {filteredItems.length === 0 ? (
              <div className="text-center py-4 text-zinc-400 text-[14px]">
                No items found
              </div>
            ) : (
              filteredItems.map((item) => {
                const isSelected = selectedItemIds.includes(item.id);
                const conf = inventoryCategories.find(
                  (c) => c.type === item.type,
                )!;
                const Icon = conf.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() =>
                      setSelectedItemIds((prev) =>
                        prev.includes(item.id)
                          ? prev.filter((id) => id !== item.id)
                          : [...prev, item.id],
                      )
                    }
                    className={cn(
                      "w-full flex items-center gap-3 p-2.5 rounded-lg transition-all text-left",
                      isSelected ? "bg-blue-50/80" : "hover:bg-zinc-50",
                    )}
                  >
                    <div
                      className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                        isSelected
                          ? "bg-[#007FFF] text-white"
                          : `${conf.bg} ${conf.color}`,
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-[12px] text-zinc-900 truncate"
                        style={{ fontWeight: 600 }}
                      >
                        {item.name}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {item.id} • {item.location}
                      </p>
                    </div>
                    <p
                      className="text-[12px] text-[#007FFF] shrink-0"
                      style={{ fontWeight: 600 }}
                    >
                      {item.rate}
                    </p>
                    {isSelected && (
                      <CircleCheck className="h-4 w-4 text-[#007FFF] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </section>
  );
};
