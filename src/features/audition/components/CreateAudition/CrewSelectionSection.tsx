"use client";

import { Fragment, ReactNode, useMemo, useState } from "react";
import { AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Check, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectionItem = { id: string; name: string };
export type SelectionCategory = {
  id: string;
  name: string;
  items: SelectionItem[];
};

interface CrewSelectionSectionProps {
  /** Accordion item value - must be unique within the parent Accordion. */
  value: string;
  title: string;
  icon: ReactNode;
  /** Bottom accent, e.g. "border-b-blue-500" - matches the header icon. */
  borderClass: string;
  /** Tinted info banner classes, e.g. "bg-blue-50 border-l-[#2563EB]". */
  infoClass: string;
  infoIcon: ReactNode;
  infoTitle: string;
  infoText: string;
  categories: SelectionCategory[];
  /** Heading above the grid, e.g. `(name) => `${name} Software``. */
  gridHeading: (categoryName: string) => string;
  quickAddPlaceholder: string;
  otherLabel: string;
  otherPlaceholder: string;
  /** Catalog ids currently selected. */
  selectedIds: string[];
  /** Free-text entries that aren't in the catalog. */
  others: string[];
  otherAsTextField?: boolean;
onOtherTextChange?: (value: string) => void;
  onToggleItem: (id: string) => void;
  onAddOther: (name: string) => void;
  onRemoveOther: (name: string) => void;
}

/**
 * Multi-select section for the crew audition role form, rendered as an
 * AccordionItem so it is visually and behaviourally identical to the other
 * cards in the form (same card chrome, header and coloured bottom accent).
 *
 * The audition role model stores plain id arrays (no per-item proficiency
 * level, unlike the crew profile), so picking a row in the grid toggles it
 * directly and there is no level dropdown.
 */
export function CrewSelectionSection({
  value,
  title,
  icon,
  borderClass,
  infoClass,
  infoIcon,
  infoTitle,
  infoText,
  categories,
  gridHeading,
  quickAddPlaceholder,
  otherLabel,
  otherPlaceholder,
  selectedIds,
  others,
  onToggleItem,
  onAddOther,
  onRemoveOther,
   otherAsTextField = false,
  onOtherTextChange,
}: CrewSelectionSectionProps) {
  const [activeTab, setActiveTab] = useState<string>("");
  const [typed, setTyped] = useState("");
  const [pendingCatalogId, setPendingCatalogId] = useState<string | null>(null);
  const [newOther, setNewOther] = useState("");

  // Resolve a selected id to its display name across every category.
  const idToName = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) =>
      c.items.forEach((i) => {
        map[i.id] = i.name;
      }),
    );
    return map;
  }, [categories]);

  // Fall back to the first category until the user picks a tab, so the grid
  // is never blank while the master list is loading in.
  const activeCategory =
    categories.find((c) => c.id === activeTab) ?? categories[0];

  // Quick-add: a name matching the catalog selects that item, anything else
  // is kept as a free-text "other" entry.
 const addTyped = () => {
  const name = typed.trim();

  if (!name) return;

  // First prefer the item selected from the existing catalog.
  if (pendingCatalogId) {
    if (!selectedIds.includes(pendingCatalogId)) {
      onToggleItem(pendingCatalogId);
    }

    setPendingCatalogId(null);
    setTyped("");
    return;
  }

  // Handle manually typed values.
  const matchId = Object.keys(idToName).find(
    (id) => idToName[id].toLowerCase() === name.toLowerCase(),
  );

  if (matchId) {
    if (!selectedIds.includes(matchId)) {
      onToggleItem(matchId);
    }
  } else if (
    !others.some(
      (item) => item.trim().toLowerCase() === name.toLowerCase(),
    )
  ) {
    onAddOther(name);
  }

  setTyped("");
};

  const addOther = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    onAddOther(name);
    setNewOther("");
  };

  return (
    <AccordionItem
      value={value}
      className={cn(
        "border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 overflow-hidden bg-white",
        borderClass,
      )}
    >
      <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
        <div className="flex flex-1 items-center justify-between mr-4">
          <div className="flex items-center gap-2">
            {icon}
            <span className="text-base font-semibold text-slate-800 text-[20px]">
              {title}
            </span>
          </div>
        </div>
      </AccordionTrigger>

      <AccordionContent className="p-4 pt-6 space-y-6">
        <div className={cn("p-4 border-l-4 rounded", infoClass)}>
          <div className="flex gap-2">
            {infoIcon}
            <div>
              <p className="font-semibold text-sm">{infoTitle}</p>
              <p className="text-xs text-muted-foreground mt-1">{infoText}</p>
            </div>
          </div>
        </div>

        {/* Selected chips (catalog picks + free-text others) */}
{/* Selected chips */}
{(selectedIds.length > 0 ||
  (!otherAsTextField && others.length > 0)) && (
  <div className="flex flex-wrap gap-2">

    {/* Catalog selections */}
    {selectedIds.map((id) => (
      <span
        key={id}
        className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
      >
        <span className="font-medium text-zinc-900">
          {idToName[id] ?? "…"}
        </span>

        <span className="w-px h-3.5 bg-zinc-200" />

        <button
          type="button"
          onClick={() => onToggleItem(id)}
          className="p-0.5 text-zinc-400 hover:text-red-600 rounded-full transition-colors"
          aria-label={`Remove ${idToName[id] ?? "item"}`}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </span>
    ))}

    {/* 
      Free-text chips.

      Do NOT show these when otherAsTextField is true.
      For Software, "others" represents Additional Note and must
      remain independent from the selected software list.
    */}
    {!otherAsTextField &&
      others.map((name) => (
        <span
          key={name}
          className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
        >
          <span className="font-medium text-zinc-900">
            {name}
          </span>

          <span className="w-px h-3.5 bg-zinc-200" />

          <button
            type="button"
            onClick={() => onRemoveOther(name)}
            className="p-0.5 text-zinc-400 hover:text-red-600 rounded-full transition-colors"
            aria-label={`Remove ${name}`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </span>
      ))}
  </div>
)}

        {/* Quick-add row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={typed}
            onChange={(e) => {
  setTyped(e.target.value);

  // Once the user edits the value manually, it is no longer tied
  // to the option selected from the grid.
  setPendingCatalogId(null);
}}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTyped();
              }
            }}
            placeholder={quickAddPlaceholder}
            className="flex-1 min-w-0 h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 transition-all"
          />
<Button
  type="button"
  onClick={addTyped}
  disabled={!typed.trim()}
  className="h-12 shrink-0 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-5 gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
>
  <Plus className="w-4 h-4" />
  Add
</Button>
        </div>

        {/* Category tabs - stretched to fill the section width */}
        {categories.length > 0 && (
          <div className="flex items-stretch w-full border-b border-zinc-200 overflow-x-auto overflow-y-hidden">
            {categories.map((c, i) => {
              const active = c.id === activeCategory?.id;
              return (
                <Fragment key={c.id}>
                  {i > 0 && (
                    <span className="self-center w-px h-4 bg-zinc-200 shrink-0" />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab(c.id)}
                    className={cn(
                      "flex-1 px-2 py-2.5 text-sm font-bold whitespace-nowrap text-center border-b-2 -mb-px transition-colors",
                      active
                        ? "text-[#2D6BE3] border-[#2D6BE3]"
                        : "text-zinc-400 border-transparent hover:text-zinc-600",
                    )}
                  >
                    {c.name}
                  </button>
                </Fragment>
              );
            })}
          </div>
        )}

        {/* Active category - multi-select grid */}
        {activeCategory && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-bold text-zinc-900">
                {gridHeading(activeCategory.name)}
              </h4>
              <span className="text-xs font-medium text-zinc-400">
                Select all that apply
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeCategory.items.map((item) => {
  const isAdded = selectedIds.includes(item.id);
  const isPending = pendingCatalogId === item.id;

  return (
    <button
      key={item.id}
      type="button"
      disabled={isAdded}
      onClick={() => {
        if (isAdded) return;

        // Clicking the same pending option again clears it.
        if (isPending) {
          setPendingCatalogId(null);
          setTyped("");
          return;
        }

        // Only prepare the value. Do not add it to selectedIds yet.
        setPendingCatalogId(item.id);
        setTyped(item.name);
      }}
      className={cn(
        "flex items-center gap-3 pl-4 pr-3 py-3 rounded-xl border text-left text-sm font-medium transition-all",
        isAdded
          ? "bg-blue-50 border-blue-200 text-zinc-900 opacity-70 cursor-not-allowed"
          : isPending
            ? "bg-zinc-50 border-[#2D6BE3] text-zinc-900 shadow-sm"
            : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300",
      )}
    >
      <span className="truncate flex-1">{item.name}</span>

      <span className="w-px h-8 bg-zinc-200 shrink-0" />

      <span
        className={cn(
          "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          isAdded || isPending
            ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
            : "border-zinc-300",
        )}
      >
        {(isAdded || isPending) && (
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        )}
      </span>
    </button>
  );
})}
            </div>
          </div>
        )}

        {/* Free-text "other" entries */}
       {/* Additional note / other entries */}
<div>
  <label className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 block mb-2">
    {otherLabel}
  </label>

  {otherAsTextField ? (
    <input
      type="text"
      value={others[0] ?? ""}
      onChange={(e) => {
        onOtherTextChange?.(e.target.value);
      }}
      placeholder={otherPlaceholder}
      className="w-full min-w-0 h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 transition-all"
    />
  ) : (
    <div className="flex gap-2 items-stretch">
      <input
        type="text"
        value={newOther}
        onChange={(e) => setNewOther(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addOther(newOther);
          }
        }}
        placeholder={otherPlaceholder}
        className="flex-1 min-w-0 h-12 rounded-xl border border-zinc-200 bg-white px-4 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 transition-all"
      />

      <Button
        type="button"
        onClick={() => addOther(newOther)}
        className="rounded-xl h-12 w-12 p-0 bg-[#2D6BE3] hover:bg-[#245AC4] text-white shrink-0"
        aria-label={otherLabel}
      >
        <Plus className="w-5 h-5" />
      </Button>
    </div>
  )}
</div>
      </AccordionContent>
    </AccordionItem>
  );
}
