'use client';

// Scene-heading suggestion primitives shared by the full ScreenplayEditor and
// the lightweight "Write Scene" modal in Breakdown, so both offer the same
// INT./EXT. + time-of-day assistance while typing a scene line.

import React from 'react';

export const SCENE_HEADINGS = ['INT', 'EXT', 'INT/EXT', 'EXT/INT'];
export const TIME_OF_DAY = ['DAY', 'NIGHT', 'DAY/NIGHT', 'NIGHT/DAY', 'DAWN', 'DUSK', 'CONTINUOUS', 'LATER', 'MOMENTS LATER'];

// Matches a scene heading prefix ("INT", "EXT.", "INT/EXT " …) at the start of
// a scene line. The trailing dot is optional for backward compatibility.
export const SCENE_HEADING_RE = /^(INT\/EXT|EXT\/INT|INT|EXT)\.?\s+/i;

// Matches the partial time-of-day the user is typing after the `| ` separator
// (`- ` is accepted for legacy headings saved as `INT. - DAY`).
export const TIME_PARTIAL_RE = /[-|]\s+(\w*)$/;

// Filter time of day options by input text, with best matches first.
export function filterTimeOfDay(input: string): string[] {
  const trimmed = input.trim().toUpperCase();
  if (!trimmed || trimmed.length < 2) return [];

  const scored = TIME_OF_DAY.map(t => {
    const upper = t.toUpperCase();
    // Exact start match scores highest
    if (upper.startsWith(trimmed)) return { time: t, score: 2 };
    // Contains anywhere scores lower
    if (upper.includes(trimmed)) return { time: t, score: 1 };
    return { time: t, score: 0 };
  }).filter(item => item.score > 0);

  // Sort by score (descending), then alphabetically
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.time.localeCompare(b.time);
  });

  return scored.map(item => item.time);
}

// Reusable searchable, vertical suggestion dropdown.
// Renders a compact search box on top of a scrollable vertical list so it stays
// usable on small screens (the old horizontal layouts overflowed off-screen).
// The search box is intentionally NOT auto-focused so the user can keep typing
// in the editor; it's an opt-in filter for mouse/touch users. Keyboard nav
// (Arrow Up/Down, Enter, Escape) works while the search box is focused.
export function SearchableSuggestionDropdown({
  position,
  onSelect,
  visible,
  onClose,
  items,
  placeholder = 'Search…',
  searchable = true,
}: {
  position: { top: number; left: number } | null;
  onSelect: (value: string) => void;
  visible: boolean;
  onClose?: () => void;
  items: string[];
  placeholder?: string;
  searchable?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = React.useState('');
  const [highlighted, setHighlighted] = React.useState(0);
  const [top, setTop] = React.useState<number | null>(position ? position.top : null);

  // reset query/highlight whenever the dropdown re-opens
  React.useEffect(() => {
    if (visible) {
      setQuery('');
      setHighlighted(0);
    }
  }, [visible]);

  // filter items: start-matches first, then contains, preserving original order
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const starts: string[] = [];
    const contains: string[] = [];
    for (const it of items) {
      const lower = it.toLowerCase();
      if (lower.startsWith(q)) starts.push(it);
      else if (lower.includes(q)) contains.push(it);
    }
    return [...starts, ...contains];
  }, [items, query]);

  // keep highlight within range as the filtered list changes
  React.useEffect(() => {
    setHighlighted(h => (h >= filtered.length ? 0 : h));
  }, [filtered.length]);

  // compute vertical placement (flip above if it would overflow bottom)
  React.useEffect(() => {
    if (!visible || !position) return;
    const el = ref.current;
    const compute = () => {
      if (!el) return;
      const h = el.clientHeight || 0;
      const padding = 8;
      let desiredTop = position.top;
      if (position.top + h + padding > window.innerHeight) {
        desiredTop = Math.max(padding, position.top - h - padding);
      }
      if (desiredTop < padding) desiredTop = padding;
      setTop(desiredTop);
    };
    const raf = requestAnimationFrame(() => compute());
    window.addEventListener('resize', compute);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', compute); };
  }, [position, visible, filtered.length]);

  // outside click -> close
  React.useEffect(() => {
    if (!visible) return;
    function onDocDown(e: MouseEvent) {
      const el = ref.current;
      if (!el) return;
      if (!el.contains(e.target as Node)) {
        onClose?.();
      }
    }
    document.addEventListener('mousedown', onDocDown);
    return () => document.removeEventListener('mousedown', onDocDown);
  }, [visible, onClose]);

  // keep the highlighted item scrolled into view
  React.useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const node = list.children[highlighted] as HTMLElement | undefined;
    node?.scrollIntoView({ block: 'nearest' });
  }, [highlighted]);

  if (!visible || !position) return null;

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(i => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(i => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const value = filtered[highlighted];
      if (value) onSelect(value);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose?.();
    }
  };

  return (
    <div
      ref={ref}
      style={{ position: 'fixed', top: top ?? position.top, left: position.left, zIndex: 1000 }}
      className="bg-white border border-gray-200 rounded-lg shadow-lg p-1.5 w-52 max-w-[calc(100vw-1.5rem)] animate-fade-in"
    >
      {searchable && (
        <input
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setHighlighted(0); }}
          onKeyDown={handleSearchKeyDown}
          onMouseDown={e => e.stopPropagation()}
          placeholder={placeholder}
          className="w-full mb-1.5 px-2 py-1.5 text-xs border border-gray-200 rounded outline-none focus:border-blue-400"
        />
      )}
      <div ref={listRef} className="max-h-56 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="px-2 py-2 text-xs text-gray-400">No matches</div>
        ) : (
          filtered.map((value, idx) => (
            <button
              key={value}
              onMouseEnter={() => setHighlighted(idx)}
              onMouseDown={e => { e.preventDefault(); onSelect(value); }}
              className={`block w-full text-left px-2 py-1.5 rounded text-xs font-mono cursor-pointer ${
                highlighted === idx ? 'bg-blue-100 text-blue-900' : 'hover:bg-blue-50'
              }`}
            >
              {value}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
