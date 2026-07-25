'use client';

import Link from 'next/link';
import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react';

interface SceneItem {
  id: string;
  sceneNumber: number;
  sceneLabel: string | null;
}

interface SceneHeaderProps {
  currentSceneNumber: number;
  sceneLabel: string;
  totalScenes: number;
  currentPage: number;
  prevBreakdownId?: string | null;
  nextBreakdownId?: string | null;
  location?: string | null;
  castMembers?: Array<{ castName: string; characterName: string | null }>;
  allBreakdowns?: SceneItem[];
}

export default function SceneHeader({
  currentSceneNumber,
  sceneLabel,
  totalScenes,
  currentPage,
  prevBreakdownId,
  nextBreakdownId,
  location,
  castMembers,
  allBreakdowns = [],
}: SceneHeaderProps) {
  const router = useRouter();
  const [tooltip, setTooltip] = useState<{ visible: boolean; text: string; x: number; y: number }>({
    visible: false, text: '', x: 0, y: 0,
  });
  const [sceneListOpen, setSceneListOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => {
    const TOD_UNIT = 'DAY|NIGHT|DUSK|DAWN|MORNING|EVENING|CONTINUOUS|LATER';
    const TOD_PAT = `(?:${TOD_UNIT})(?:/(?:${TOD_UNIT}))*`;

    // Extract INT/EXT prefix (handles INT, EXT, INT/EXT, EXT/INT)
    const prefixMatch = sceneLabel.match(/^((?:INT|EXT)(?:\.)?(?:\/(?:INT|EXT)(?:\.)?)?)\s*(.*)$/i);
    if (!prefixMatch) return { typeTag: null, intExt: null, time: null, description: sceneLabel };

    const intExt = prefixMatch[1].replace(/\./g, '').trim().toUpperCase();
    const rest = prefixMatch[2];

    // Look for time of day — separator may be ., space, -, or |
    const timeMatch = rest.match(new RegExp(`^[.|\\s\\-]*?(${TOD_PAT})[.|\\s\\-]*(.*)?$`, 'i'));
    if (timeMatch) {
      const time = timeMatch[1].toUpperCase();
      const description = timeMatch[2]?.trim() || null;
      return { typeTag: `${intExt} - ${time}`, intExt, time, description };
    }

    // No time of day — strip leading separator and show rest as description
    const descMatch = rest.match(/^[.||\s\-]+(.+)$/);
    return { typeTag: intExt, intExt, time: null, description: descMatch ? descMatch[1].trim() : rest.trim() || null };
  }, [sceneLabel]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSceneListOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const prevBtn = prevBreakdownId ? (
    <Link
      href={`/breakdown/${prevBreakdownId}/tag`}
      className="w-9 h-9 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center transition-colors shrink-0"
      title="Previous scene"
    >
      <ChevronLeft className="w-4 h-4 text-gray-600" />
    </Link>
  ) : (
    <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center cursor-not-allowed shrink-0">
      <ChevronLeft className="w-4 h-4 text-gray-400" />
    </div>
  );

  const nextBtn = nextBreakdownId ? (
    <Link
      href={`/breakdown/${nextBreakdownId}/tag`}
      className="w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors shrink-0"
      title="Next scene"
    >
      <ChevronRight className="w-4 h-4 text-white" />
    </Link>
  ) : (
    <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center cursor-not-allowed shrink-0">
      <ChevronRight className="w-4 h-4 text-gray-400" />
    </div>
  );

  return (
    // z-40 keeps this above the scene content but below the app sidebar (z-50),
    // whose collapse toggle overhangs 12px into this strip and was being covered.
    <div className="sticky top-14 z-40 bg-white border-b border-gray-200 shadow-sm flex h-12">

      {/* ── Left section: fixed width so collapsing the sidebar never shifts
             the header. The Scene List stays reachable in both states. ── */}
      <div className="flex items-center gap-2 pl-8 pr-3 border-r border-gray-200 shrink-0 w-[280px]">
          <div className="relative flex-1" ref={dropdownRef}>
            <button
              onClick={() => setSceneListOpen(o => !o)}
              className="flex items-center gap-1 h-7 px-2.5 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-[11px] font-bold text-gray-700 uppercase tracking-wide transition-colors w-full truncate"
            >
              <span className="flex-1 text-left truncate">Scene List ({totalScenes})</span>
              <ChevronDown className={`w-3 h-3 text-gray-400 shrink-0 transition-transform ${sceneListOpen ? 'rotate-180' : ''}`} />
            </button>

            {sceneListOpen && (
              <div className="absolute left-0 top-full mt-2 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl w-[400px] overflow-hidden">
                <div className="px-5 py-3 border-b border-gray-100">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    Total Scenes ({totalScenes})
                  </span>
                </div>
                <div className="max-h-[340px] overflow-y-auto py-1">
                  {allBreakdowns.map((scene) => {
                    const isCurrent = scene.sceneNumber === currentSceneNumber;
                    // The current scene splits its heading: the INT/EXT + time of
                    // day moves into the badge on the right, leaving the location
                    // as the row label.
                    const label = isCurrent
                      ? (parsed.description || scene.sceneLabel || `Scene ${scene.sceneNumber}`)
                      : (scene.sceneLabel || `Scene ${scene.sceneNumber}`);
                    return (
                      <button
                        key={scene.id}
                        onClick={() => { setSceneListOpen(false); router.push(`/breakdown/${scene.id}/tag`); }}
                        className={`w-full flex items-center gap-2.5 px-5 py-2.5 text-left transition-colors ${isCurrent ? 'bg-blue-50/60' : 'hover:bg-gray-50'}`}
                      >
                        <span className={`text-sm font-bold shrink-0 w-5 text-left ${isCurrent ? 'text-blue-600' : 'text-gray-900'}`}>
                          {scene.sceneNumber}
                        </span>
                        <span className={`w-[3px] h-[3px] rounded-full shrink-0 ${isCurrent ? 'bg-blue-300' : 'bg-gray-300'}`} />
                        <span className={`flex-1 text-sm truncate ${isCurrent ? 'font-semibold text-blue-600' : 'text-gray-800'}`}>
                          {label}
                        </span>
                        {isCurrent && parsed.intExt && (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-gray-600 bg-gray-100 rounded px-2 py-1 uppercase tracking-wide whitespace-nowrap shrink-0">
                            {parsed.intExt}
                            {parsed.time && (
                              <>
                                <span className="w-[3px] h-[3px] rounded-full bg-gray-400" />
                                {parsed.time}
                              </>
                            )}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="border-t border-gray-100 px-5 py-3">
                  <button
                    onClick={() => setSceneListOpen(false)}
                    className="w-full text-xs font-bold text-gray-500 uppercase tracking-widest hover:text-gray-700 transition-colors text-center"
                  >
                    View All Scenes
                  </button>
                </div>
              </div>
            )}
          </div>
      </div>

      {/* ── Right section: aligns with editor ── */}
      <div className="flex-1 flex items-center px-8">
        {/* Prev — at the very start of the editor */}
        {prevBtn}

        {/* Center content */}
        <div className="flex-1 flex items-center justify-center gap-3 overflow-hidden">
          <div
            className="flex items-center shrink-0 text-gray-900 font-bold text-xl"
            style={{ width: 60, height: 27.99, paddingLeft: 12, borderRight: '0.56px solid #E5E7EB' }}
          >
            {currentSceneNumber}
          </div>
          {parsed.typeTag && (
            <span className="text-[11px] font-bold text-gray-800 border border-gray-300 rounded-md px-2.5 py-1 uppercase tracking-wide whitespace-nowrap shrink-0 bg-white">
              {parsed.typeTag}
            </span>
          )}
          {parsed.description && (
            <span className="text-sm font-bold text-gray-900 truncate max-w-[320px]">
              {parsed.description}
            </span>
          )}
          <div className="flex items-center gap-1.5 shrink-0">
            <MapPin className="w-4 h-4 text-blue-500" />
            <span className="text-sm text-gray-600">{location || 'No location assigned'}</span>
          </div>
          {castMembers && castMembers.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              {castMembers.map((member, idx) => (
                <div
                  key={member.castName}
                  className="bg-blue-50 text-blue-600 rounded px-1.5 py-0.5 text-xs cursor-pointer hover:bg-blue-100"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltip({
                      visible: true,
                      text: member.characterName ? `${member.characterName} (${member.castName})` : member.castName,
                      x: rect.left + rect.width / 2,
                      y: rect.top,
                    });
                  }}
                  onMouseLeave={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                  tabIndex={0}
                  role="button"
                >
                  {idx + 1}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Page counter + Next — at the very end of the editor */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-medium text-gray-500">
            {currentPage + 1}/{totalScenes}
          </span>
          {nextBtn}
        </div>
      </div>

      {/* Tooltip */}
      {tooltip.visible && (
        <div style={{ position: 'fixed', left: tooltip.x, top: tooltip.y, zIndex: 60, transform: 'translate(-50%, -100%)' }}>
          <div className="bg-white text-black text-xs rounded px-2 py-1 shadow border pointer-events-none">{tooltip.text}</div>
        </div>
      )}
    </div>
  );
}
