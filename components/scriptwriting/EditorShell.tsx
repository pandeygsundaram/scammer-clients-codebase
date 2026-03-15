'use client';

import React from 'react';
import Image from 'next/image';

type BlockType = 'scene' | 'action' | 'character' | 'parenthetical' | 'dialogue' | 'transition' | 'general';

type Revision = {
    id: string;
    version: number;
    note?: string;
    color?: string;
    created_at?: string;
    updated_at?: string;
};

type EditorShellProps = {
    children?: React.ReactNode;
    topBanner?: React.ReactNode;
    screenName?: string;
    onSave?: () => Promise<void> | void;
    isSaving?: boolean;
    lastSavedAt?: number | null;
    onToggleRevisions?: () => void;
    revisionsOpen?: boolean;
    revisions?: (Revision | Record<string, unknown>)[] | null;
    loadingRevisions?: boolean;
    onLoadRevision?: (rev: Revision | Record<string, unknown>) => void;
    onRequestDownload?: (opts: { includeHeader?: boolean; includeFooter?: boolean; includeWatermark?: boolean; includeTitlePage?: boolean }) => void;
    onSync?: () => void;
    onRevisionAction?: (action: 'rename' | 'duplicate' | 'remove', revisionId: string) => void;
    syncNameOpen?: boolean;
    onSyncNameClose?: () => void;
    onSyncNameConfirm?: (name: string, color: string | null) => void;
};

export const EditorShell = ({
    children,
    topBanner,
    activeBlockType,
    onBlockTypeChange,
    screenName,
    onSave,
    isSaving,
    onToggleRevisions,
    revisionsOpen,
    revisions,
    loadingRevisions,
    onLoadRevision,
    onRequestDownload,
    onRevisionAction,
    onRenumber,
    onAutosaveSettings,
    onImportScreenplay,
    locked,
    onToggleLock,
    onSync,
    currentRevisionId,
    lastSavedAt,
    syncNameOpen,
    onSyncNameClose,
    onSyncNameConfirm,
}: EditorShellProps & {
    activeBlockType: BlockType;
    onBlockTypeChange: (type: BlockType) => void;
    onRenumber?: () => void;
    onAutosaveSettings?: () => void;
    onImportScreenplay?: () => void;
    locked?: boolean;
    onToggleLock?: () => void;
    currentRevisionId?: string | null;
}) => {
    // Sync name/color modal state
    const [syncName, setSyncName] = React.useState('');
    const [syncColor, setSyncColor] = React.useState<string | null>(null);
    
    // Reset sync name/color when modal opens
    React.useEffect(() => {
        if (syncNameOpen) {
            setSyncName('');
            setSyncColor(null);
        }
    }, [syncNameOpen]);
    // helper to format updated_at as relative "X ago" strings
    function formatTimeAgo(dateInput?: string | number | Date | null) {
        if (!dateInput) return '';
        const date = typeof dateInput === 'string' || typeof dateInput === 'number' ? new Date(dateInput) : dateInput;
        if (isNaN(date.getTime())) return '';

        const now = new Date();
        const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
        if (seconds < 5) return 'just now';
        if (seconds < 60) return `${seconds} ${seconds === 1 ? 'second' : 'seconds'} ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
        const weeks = Math.floor(days / 7);
        if (weeks < 5) return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ago`;
        const months = Math.floor(days / 30);
        if (months < 12) return `${months} ${months === 1 ? 'month' : 'months'} ago`;
        const years = Math.floor(days / 365);
        return `${years} ${years === 1 ? 'year' : 'years'} ago`;
    }

    function formatLastSavedTimestamp(ts?: number | null) {
        if (!ts) return 'Not saved yet';
        const date = new Date(ts);
        if (isNaN(date.getTime())) return 'Not saved yet';
        return `Last saved: ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    }

    const RevisionListItem = ({ revision, screenName, onLoadRevision, onRevisionAction, active }: { revision: Revision | Record<string, unknown>; screenName?: string; onLoadRevision?: (rev: Revision | Record<string, unknown>) => void; onRevisionAction?: (action: 'rename' | 'duplicate' | 'remove', revisionId: string) => void; active?: boolean }) => {
        // Type guard for revision
        const rev = revision as Revision;

        const [open, setOpen] = React.useState(false);
        const ref = React.useRef<HTMLDivElement | null>(null);

        React.useEffect(() => {
            function onDocClick(e: MouseEvent) {
                if (!ref.current) return;
                if (!ref.current.contains(e.target as Node)) {
                    setOpen(false);
                }
            }
            document.addEventListener('click', onDocClick);
            return () => document.removeEventListener('click', onDocClick);
        }, []);

        return (
            <li className={`p-2 rounded cursor-pointer ${active ? 'bg-blue-50 border-l-4 border-blue-400' : 'bg-white '}`}>
                <div className="flex items-center gap-3 flex-row">
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center" style={rev.color ? { background: rev.color } : {}}>
                        <span className={`${rev.color ? 'text-white' : 'text-blue-600'} font-medium text-sm`}>V{rev.version}</span>
                    </div>
                    <div className="flex-1" onClick={() => onLoadRevision?.(revision)}>
                        {/* <div className="text-sm font-medium text-gray-900">{screenName || `Revision ${rev.version}`}</div> */}
                        <div className="text-sm font-medium text-gray-900">{rev.note ? rev.note : ''}</div>
                        <div className="text-xs text-blue-500 italic">{rev.updated_at ? `${formatTimeAgo(rev.updated_at)}` : ''}</div>

                    </div>
                    <div className="relative" ref={ref}>
                        <button onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }} className="text-xs text-gray-400 ml-2 cursor-pointer hover:bg-gray-100 rounded-full p-1">
                            <img src="/3.svg" alt="Options" width={18} height={18} />
                        </button>
                        {open && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-lg border z-10">
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('rename', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/write.svg" alt="write" className="w-4 h-4" /> Rename</button>
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('duplicate', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/duplicate.svg" alt="dup" className="w-4 h-4" /> Duplicate</button>
                                <button onClick={(e) => { e.stopPropagation(); onRevisionAction?.('remove', rev.id); setOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2"> <img src="/script/delete.svg" alt="del" className="w-4 h-4" /> Remove</button>
                            </div>
                        )}
                    </div>
                </div>
            </li>
        );
    };
    const [dotsOpen, setDotsOpen] = React.useState(false);
    const dotsRef = React.useRef<HTMLDivElement | null>(null);
    React.useEffect(() => {
        function onDocDown(e: MouseEvent) {
            const el = dotsRef.current;
            if (!el) return;
            if (!el.contains(e.target as Node)) {
                setDotsOpen(false);
            }
        }
        if (dotsOpen) document.addEventListener('mousedown', onDocDown);
        return () => document.removeEventListener('mousedown', onDocDown);
    }, [dotsOpen]);
    const [downloadOpen, setDownloadOpen] = React.useState(false);
    const [includeHeader, setIncludeHeader] = React.useState(true);
    const [includeFooter, setIncludeFooter] = React.useState(true);
    const [includeWatermark, setIncludeWatermark] = React.useState(false);
    const [includeTitlePage, setIncludeTitlePage] = React.useState(false);
    return (
        <div className="flex flex-1 h-full bg-[#f6f7fb]">
            {/* Main Editor Area */}
            <div className="flex-1 flex flex-col">
                {/* Top Bar */}
                <div className="sticky top-0 z-30 h-16 bg-white border-t border-gray-200 flex items-center justify-between px-6">
                    {/* Left: screenplay name and save icon */}

                    <div className="flex items-center space-x-3">

                        {/* revision sidebar toggle button */}
                        <button className='cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-gray-100' onClick={() => onToggleRevisions?.()} aria-pressed={revisionsOpen}>
                            <Image src="/script/toggle.svg" alt="Character" width={20} height={20} />
                        </button>
                        {/* show the current revision's name being edited */}
                        <span className="font-medium text-lg text-gray-900">
                            {(() => {
                                if (currentRevisionId && revisions) {
                                    const currentRev = revisions.find((r: any) => r.id === currentRevisionId) as Revision | undefined;
                                    if (currentRev?.note) return currentRev.note;
                                }
                                return screenName;
                            })()}
                        </span>
                        <div className="flex items-center gap-2">
                            {/* save button here - always enabled so user can click anytime */}
                            <button
                                className="flex items-center gap-2 cursor-pointer p-1 rounded-md transition-all duration-200 hover:bg-gray-100"
                                onClick={async () => { if (typeof onSave === 'function') await onSave(); }}
                            >
                                {isSaving ? (
                                    <svg className="animate-spin h-5 w-5 text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                                    </svg>
                                ) : (
                                    <Image src="/script/save.svg" alt="Character" width={24} height={24} />
                                )}
                            </button>
                            <span className="text-xs text-gray-500 whitespace-nowrap">{formatLastSavedTimestamp(lastSavedAt)}</span>
                        </div>


                    </div>
                    <div>   <br /><br /><br /></div>
                    {/* Center: block type icons */}
                    <div className="flex items-center space-x-6">
                        {['scene', 'action', 'character', 'dialogue', 'parenthetical', 'transition', 'general'].map((type) => (
                            <button
                                key={type}
                                onClick={() => onBlockTypeChange(type as BlockType)}
                                className={`relative flex items-center justify-center p-1.5 cursor-pointer rounded-lg transition-colors duration-150 ${activeBlockType === type ? 'bg-blue-50' : 'hover:bg-gray-100'}`}
                                onMouseEnter={(e) => {
                                    const tooltip = document.createElement('div');
                                    tooltip.className = 'absolute top-full mt-2 px-2 py-1 bg-white border rounded shadow-lg text-xs text-gray-800';
                                    tooltip.innerHTML = `${type.charAt(0).toUpperCase() + type.slice(1)} <br> ⌥+${type.charAt(0).toUpperCase()}`;
                                    e.currentTarget.appendChild(tooltip);
                                }}
                                onMouseLeave={(e) => {
                                    const tooltip = e.currentTarget.querySelector('div');
                                    if (tooltip) e.currentTarget.removeChild(tooltip);
                                }}
                            >
                                <Image
                                    src={`/script/${type.charAt(0)}.svg`}
                                    alt={type.charAt(0).toUpperCase() + type.slice(1)}
                                    width={28}
                                    height={28}
                                    className={activeBlockType === type ? 'opacity-100' : 'opacity-60'}
                                />
                            </button>
                        ))}

                        <button onClick={() => onToggleLock?.()} aria-pressed={locked} className="cursor-pointer flex flex-col items-center space-y-1 hover:opacity-80 p-1 rounded">
                            <Image src={locked ? '/script/l.svg' : '/script/unlock.svg'} alt={locked ? 'Lock' : 'Unlock'} width={28} height={28} />
                        </button>
                    </div>

                    {/* Right: sync and other controls */}
                    <div className="flex items-center space-x-4">


                        <button onClick={() => onSync?.()}

                            className="bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer trainsition-all duration-200"
                        >
                            <span className="font-semibold text-sm">Sync Project</span>
                            <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                                <span className="-mt-0.5 text-white ">
                                    <Image src="/script/sync.svg" alt="Sync" width={22} height={22} />
                                </span>
                            </div>

                        </button>
                        {/* <button className="bg-blue-50 rounded-lg p-2"><Image src="/script/sy.svg" alt="Sync" width={22} height={22} /></button> */}
                        <div className="relative" ref={dotsRef}>
                            <button onClick={() => setDotsOpen(v => !v)} className="cursor-pointer bg-blue-50 rounded-lg p-2 flex items-center justify-center h-10"><Image src="/script/vc.svg" alt="Menu" width={22} height={22} /></button>
                            {dotsOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded shadow-lg border">
                                    <button onClick={() => { setDotsOpen(false); setDownloadOpen(true); }} className="cursor-pointer w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2">
                                        <img src="/icons/download.svg" alt="download" className="w-4 h-4" />
                                        <span>Download PDF</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onRenumber === 'function' && onRenumber(); }} className="cursor-pointer w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2">
                                        <img src="/icons/renumber.svg" alt="renumber" className="w-4 h-4" />
                                        <span>Renumber</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onAutosaveSettings === 'function' && onAutosaveSettings(); }} className="cursor-pointer w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2">
                                        <img src="/icons/save.svg" alt="autosave" className="w-4 h-4" />
                                        <span>Autosave Settings</span>
                                    </button>
                                    <button onClick={() => { setDotsOpen(false); typeof onImportScreenplay === 'function' && onImportScreenplay(); }} className="cursor-pointer w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2">
                                        <img src="/icons/import.svg" alt="import" className="w-4 h-4" />
                                        <span>Import Screenplay</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        <button className="bg-blue-50 rounded-lg p-2"><Image src="/script/gr.svg" alt="Chat" width={22} height={22} /></button>
                    </div>
                </div>

                {/* Top banner area (renders under the top bar, outside the white editor canvas).
                    Reserve vertical space to avoid layout shift when banner appears. */}
                <div className="px-6 pt-10 min-h-[65px] relative">
                    {/* absolute-position banner so it doesn't push content when it appears/disappears */}
                    <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
                        <div className="w-full flex justify-center pointer-events-auto">
                            {topBanner ? topBanner : null}
                        </div>
                    </div>
                </div>

                {/* Editor Content */}
                <div className="flex-1 overflow-auto py-8 px-4 flex justify-center">
                    <div className={`max-w-[1200px] min-h-[1100px] rounded-sm p-4 flex items-start gap-6 ${revisionsOpen ? 'w-full' : 'w-[calc(100%-288px)]'}`}>
                        {revisionsOpen ? (
                            <aside className="min-h-[1100px] w-72 border-r border-gray-300 p-4 overflow-auto">
                                <div className="text-md font-bold mb-3">Screenplay Revisions</div>
                                {loadingRevisions ? (
                                    <div className="text-xs text-gray-500">Loading…</div>
                                ) : (
                                    <ul className="space-y-3 my-2">
                                        {revisions && revisions.length ? (
                                            revisions.map((r) => {
                                                const rev = r as Revision;
                                                return (
                                                    <RevisionListItem key={rev.id}
                                                        revision={r}
                                                        screenName={screenName}
                                                        onLoadRevision={onLoadRevision}
                                                        onRevisionAction={onRevisionAction}
                                                        active={currentRevisionId === rev.id}
                                                    />
                                                );
                                            })
                                        ) : (
                                            <li className="text-xs text-gray-500">No revisions</li>
                                        )}
                                    </ul>
                                )}
                            </aside>
                        ) : null}
                        <div className="flex-1 min-h-[1100px] px-8 py-20 bg-white ">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
            {/* Download Sidebar Modal */}
            {downloadOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setDownloadOpen(false)} />
                    <div className="relative bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-semibold mb-4 ">Download PDF</h3>
                        <div className="space-y-3 mb-6">
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeHeader} onChange={(e) => setIncludeHeader(e.target.checked)} /> <span>Include header</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeFooter} onChange={(e) => setIncludeFooter(e.target.checked)} /> <span>Include footer</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeWatermark} onChange={(e) => setIncludeWatermark(e.target.checked)} /> <span>Include watermark</span></label>
                            <label className="flex items-center gap-3"><input type="checkbox" checked={includeTitlePage} onChange={(e) => setIncludeTitlePage(e.target.checked)} /> <span>Include Title page</span></label>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={() => setDownloadOpen(false)} className="cursor-pointer px-4 py-2 border rounded">Cancel</button>
                            <button onClick={() => {
                                // call parent handler
                                onRequestDownload?.({ includeHeader, includeFooter, includeWatermark, includeTitlePage });
                                setDownloadOpen(false);
                            }} className="cursor-pointer px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">Download PDF</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Sync Name/Color Modal */}
            {syncNameOpen && (
                <div className="fixed inset-0 z-[1100] flex items-center justify-center">
                    <div className="absolute inset-0 bg-black/40" onClick={() => onSyncNameClose?.()} />
                    <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl">
                        <h2 className="text-lg font-semibold flex items-center gap-3">
                            <Image src="/s1.svg" alt="illustration" width={18} height={18} className="my-4 text-blue-500" />
                            Name & Color
                        </h2>
                        <label className="block text-sm text-gray-700 mt-4">Revision name</label>
                        <input value={syncName} onChange={(e) => setSyncName(e.target.value)} placeholder="Enter revision name" className="mt-2 w-full px-4 py-3 rounded-xl border border-gray-200 placeholder:text-gray-300 outline-none" />
                        <label className="block text-sm text-gray-700 mt-4">Color</label>
                        <div className="mt-2 flex items-center gap-3">
                            {[
                                '#3B82F6', // blue
                                '#34D399', // green
                                '#F97316', // orange
                                '#F43F5E', // red/pink
                                '#A78BFA', // purple
                                '#FBBF24', // yellow
                                '#9CA3AF', // gray
                            ].map(c => (
                                <button key={c} onClick={() => setSyncColor(c)} className={`cursor-pointer w-8 h-8 rounded-full border ${syncColor === c ? 'ring-2 ring-offset-1 ring-blue-400' : ''}`} style={{ background: c }} aria-label={`Pick color ${c}`} />
                            ))}
                            <button onClick={() => setSyncColor(null)} className={`cursor-pointer ml-2 px-3 py-1 rounded border ${syncColor === null ? 'bg-gray-100' : ''}`}>Clear</button>
                        </div>
                        <div className="mt-6 flex justify-end gap-3">
                            <button onClick={() => onSyncNameClose?.()} className="px-4 py-2 border rounded cursor-pointer">Cancel</button>
                            <button onClick={() => onSyncNameConfirm?.(syncName, syncColor)} className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">Continue</button>
                        </div>
                    </div>
                </div>
            )}
            {/* Autosave Settings Modal (managed by parent via onAutosaveSettings) */}
            {/* This component leaves the implementation to parent; if parent provides a UI, it will control state. */}
        </div>
    );
};