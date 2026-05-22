'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useMemo } from 'react';
import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react';

interface SceneHeaderProps {
    currentSceneNumber: number;
    sceneLabel: string;
    totalScenes: number;
    currentPage: number;
    prevBreakdownId?: string | null;
    nextBreakdownId?: string | null;
    location?: string | null;
    castMembers?: Array<{ castName: string; characterName: string | null }>;
    onToggleSidebar?: () => void;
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
    onToggleSidebar,
}: SceneHeaderProps) {
    const [tooltip, setTooltip] = useState<{ visible: boolean; text: string; x: number; y: number }>({
        visible: false,
        text: '',
        x: 0,
        y: 0,
    });

    const parsed = useMemo(() => {
        const m = sceneLabel.match(/^(INT\.?\/EXT\.?|INT\.?|EXT\.?)\s*(.*?)\s*-\s*(.+?)\s*$/i);
        if (m) {
            return {
                typeTag: `${m[1].replace(/\./g, '').toUpperCase()} - ${m[3].toUpperCase()}`,
                description: m[2],
            };
        }
        return { typeTag: null, description: sceneLabel };
    }, [sceneLabel]);

    return (
        <div className="sticky top-0 z-50 bg-white border-b border-gray-200 px-4 shadow-sm">
            <div className="flex items-center h-12 gap-3">

                {/* Toggle Sidebar */}
                {onToggleSidebar && (
                    <button
                        onClick={onToggleSidebar}
                        className="p-1.5 hover:bg-gray-100 rounded transition-colors shrink-0"
                        title="Toggle sidebar"
                    >
                        <Image src="/script/toggle.svg" alt="Toggle sidebar" width={20} height={20} className="opacity-60" />
                    </button>
                )}

                {/* Prev button */}
                {prevBreakdownId ? (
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
                )}

                {/* Center: scene number + tag + location + cast */}
                <div className="flex-1 flex items-center justify-center gap-4">
                    <div
                        className="flex items-center shrink-0 text-gray-900 font-bold text-xl"
                        style={{ width: 60, height: 27.99, paddingLeft: 12, borderRight: '0.56px solid #E5E7EB' }}
                    >
                        {currentSceneNumber}
                    </div>
                    {parsed.typeTag && (
                        <span className="text-xs font-semibold text-gray-700 border border-gray-300 rounded px-2 py-0.5 uppercase tracking-wide whitespace-nowrap shrink-0">
                            {parsed.typeTag}
                        </span>
                    )}
                    <span className="text-sm font-bold text-gray-900 truncate max-w-[300px]">
                        {parsed.description}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                        <MapPin className="w-4 h-4 text-blue-500" />
                        <span className="text-sm text-gray-600">{location || 'No location assigned'}</span>
                    </div>
                    {castMembers && castMembers.length > 0 && (
                        <div className="flex items-center gap-1 shrink-0">
                            {castMembers.map((member, idx) => (
                                <div
                                    key={idx}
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

                {/* Right: page counter + next button */}
                <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-medium text-gray-500">
                        {currentPage + 1}/{totalScenes}
                    </span>
                    {nextBreakdownId ? (
                        <Link
                            href={`/breakdown/${nextBreakdownId}/tag`}
                            className="w-9 h-9 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors"
                            title="Next scene"
                        >
                            <ChevronRight className="w-4 h-4 text-white" />
                        </Link>
                    ) : (
                        <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center cursor-not-allowed">
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                    )}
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
