'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

interface SceneHeaderProps {
    currentSceneNumber: number;
    sceneLabel: string;
    totalScenes: number;
    currentPage: number;
    totalPages: number;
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
    totalPages,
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
        y: 0
    });
    return (
        <div className="sticky top-0 z-50 bg-white border-t border-b border-gray-200 px-6 py-2 shadow-sm">
            <div className="max-w-[1400px] mx-auto flex items-center justify-between">
                {/* Toggle Sidebar Button */}
                {onToggleSidebar && (
                    <button
                        onClick={onToggleSidebar}
                        className="mr-4 p-2 hover:bg-gray-100 rounded transition-colors"
                        title="Toggle sidebar"
                    >
                        <Image
                            src="/script/toggle.svg"
                            alt="Toggle sidebar"
                            width={20}
                            height={20}
                            className="opacity-60 hover:opacity-100"
                        />
                    </button>
                )}

                {/* Left: Previous button */}
                <div className="w-12">
                    {prevBreakdownId ? (
                        <Link
                            href={`/breakdown/${prevBreakdownId}/tag`}
                            className="w-10 h-10 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors"
                            title="Previous scene"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </Link>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center cursor-not-allowed" title="No previous scene">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </div>
                    )}


                </div>

                <div className='flex flex-row items-center ml-8 gap-4'>
                    {/* Scene number badge */}
                    <div className=" border rounded-lg p-2 min-w-[40px] flex items-center justify-center">
                        <span className="font-bold text-sm text-gray-800">{currentSceneNumber} / {totalScenes}</span>
                    </div>



                </div>
                {/* Center: Scene info */}

                <div className="flex-1 flex items-center justify-center gap-8">
                    {/* Scene label */}
                    <div className="text-center">
                        <h2 className="font-semibold text-blue-600">{sceneLabel}</h2>
                    </div>

                    {/* Scene counter */}
                    {/* <div className="flex items-center gap-2">
            <button className="w-8 h-8 rounded-full border-2 border-gray-400 flex items-center justify-center text-gray-400 font-semibold text-sm">
              {currentPage}
            </button>
            <button className="w-8 h-8 rounded-full border-2 border-gray-800 bg-gray-800 flex items-center justify-center text-white font-semibold text-sm">
              {currentPage + 1}
            </button>
          </div> */}

                    {/* Location display */}
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-sm text-gray-600">{location || 'No location assigned'}</span>
                    </div>

                    {/* Cast members display */}
                    {castMembers && castMembers.length > 0 && (
                        <div className="flex items-center gap-2">
                            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            <div className="flex gap-1">
                                {castMembers.map((member, idx) => (
                                    <div
                                        key={idx}
                                        className="bg-blue-50 text-blue-600 rounded px-1 text-xs cursor-pointer"
                                        onMouseEnter={(e) => {
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            const displayText = member.characterName
                                                ? `${member.characterName} (${member.castName})`
                                                : member.castName;
                                            setTooltip({
                                                visible: true,
                                                text: displayText,
                                                x: rect.left + rect.width / 2,
                                                y: rect.top
                                            });
                                        }}
                                        onMouseLeave={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                                        onFocus={(e) => {
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            const displayText = member.characterName
                                                ? `${member.characterName} (${member.castName})`
                                                : member.castName;
                                            setTooltip({
                                                visible: true,
                                                text: displayText,
                                                x: rect.left + rect.width / 2,
                                                y: rect.top
                                            });
                                        }}
                                        onBlur={() => setTooltip({ visible: false, text: '', x: 0, y: 0 })}
                                        tabIndex={0}
                                        role="button"
                                    >
                                        {idx + 1}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Page counter */}
                    <div className="text-sm text-gray-600 font-medium">

                    </div>
                </div>

                {/* Right: Next button */}
                <div className="w-12 flex justify-end">
                    {nextBreakdownId ? (
                        <Link
                            href={`/breakdown/${nextBreakdownId}/tag`}
                            className="w-10 h-10 rounded-full bg-blue-500 hover:bg-blue-600 flex items-center justify-center transition-colors"
                            title="Next scene"
                        >
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center cursor-not-allowed" title="No next scene">
                            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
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
